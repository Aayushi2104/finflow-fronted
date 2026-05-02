import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAdminApplication, useMoveToReview, useMakeDecision } from '../../hooks/useAdmin.js';
import { useDocumentsAdmin, useVerifyDocument } from '../../hooks/useDocuments.js';
import { formatCurrency, formatDate, formatTenure } from '../../utils/formatters.js';
import StatusBadge from '../../components/shared/StatusBadge.jsx';
import Spinner from '../../components/shared/Spinner.jsx';
import ErrorMessage from '../../components/shared/ErrorMessage.jsx';

function DetailField({ label, value }) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5">
      <span className="truncate text-xs font-medium uppercase tracking-wide text-gray-500">{label}</span>
      <span className="break-words text-sm text-gray-900">{value ?? '-'}</span>
    </div>
  );
}

function AdminDocumentRow({ applicationId, document }) {
  const [remarks, setRemarks] = useState(document.remarks ?? '');
  const [remarksError, setRemarksError] = useState('');
  const [actionError, setActionError] = useState('');
  const [localStatus, setLocalStatus] = useState(document.status ?? 'PENDING');

  const verifyDocument = useVerifyDocument({
    applicationId,
    onError: (error) => {
      setActionError(error?.message ?? 'Failed to update document status.');
    },
  });

  const isUpdating = verifyDocument.isPending;
  const canReview = localStatus === 'PENDING';

  function handleAction(nextStatus) {
    if (nextStatus === 'REJECTED' && !remarks.trim()) {
      setRemarksError('Remarks are required for rejection.');
      return;
    }

    setRemarksError('');
    setActionError('');

    const previousStatus = localStatus;
    setLocalStatus(nextStatus);

    verifyDocument.mutate(
      {
        id: document.id,
        applicationId,
        body: {
          status: nextStatus,
          remarks: remarks.trim(),
        },
      },
      {
        onError: (error) => {
          setLocalStatus(previousStatus);
          setActionError(error?.message ?? 'Failed to update document status.');
        },
      }
    );
  }

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-gray-900">
              {document.documentType?.replace(/_/g, ' ')}
            </span>
            <StatusBadge status={localStatus} size="sm" />
          </div>
          <p className="break-all text-sm text-gray-600">{document.fileName}</p>
          <p className="mt-1 text-xs text-gray-400">
            Uploaded {formatDate(document.uploadedAt)}
          </p>
          {document.verifiedAt && (
            <p className="mt-1 text-xs text-gray-400">
              Reviewed {formatDate(document.verifiedAt)}
            </p>
          )}
          {document.cloudinaryUrl && (
            <a
              href={document.cloudinaryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex text-sm font-medium text-blue-600 hover:text-blue-700"
            >
              View Document
            </a>
          )}
        </div>

        {canReview ? (
          <div className="w-full sm:w-[420px]">
            <input
              type="text"
              value={remarks}
              onChange={(event) => {
                setRemarks(event.target.value);
                if (remarksError) {
                  setRemarksError('');
                }
              }}
              disabled={isUpdating}
              placeholder="Add remarks (required for rejection)..."
              className={[
                'w-full rounded-md border px-3 py-2 text-sm text-gray-900 shadow-sm',
                'focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500',
                remarksError ? 'border-red-400' : 'border-gray-300',
              ].join(' ')}
            />

            <div className="mt-3 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleAction('VERIFIED')}
                disabled={isUpdating}
                className="rounded-md bg-green-600 px-4 py-2 text-sm font-semibold uppercase tracking-wide text-white transition-colors hover:bg-green-700 disabled:opacity-50"
              >
                {isUpdating ? 'Saving...' : 'Verify'}
              </button>
              <button
                type="button"
                onClick={() => handleAction('REJECTED')}
                disabled={isUpdating}
                className="rounded-md bg-red-600 px-4 py-2 text-sm font-semibold uppercase tracking-wide text-white transition-colors hover:bg-red-700 disabled:opacity-50"
              >
                {isUpdating ? 'Saving...' : 'Reject'}
              </button>
            </div>

            {remarksError && <p className="mt-2 text-xs font-medium text-red-600">{remarksError}</p>}
            {actionError && <p className="mt-2 text-xs font-medium text-red-600">{actionError}</p>}
          </div>
        ) : (
          <div className="w-full sm:w-[220px]">
            {localStatus === 'REJECTED' && remarks.trim() && (
              <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2">
                <p className="text-xs font-medium text-red-700">Remarks</p>
                <p className="mt-1 text-xs text-red-600">{remarks}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function AdminDocumentsSection({ applicationId }) {
  const { data: documents, isLoading, isError, error, refetch } = useDocumentsAdmin(applicationId);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Spinner />
      </div>
    );
  }

  if (isError) {
    return (
      <ErrorMessage
        message={error?.message ?? 'Failed to load documents.'}
        onRetry={refetch}
      />
    );
  }

  const latestDocuments = Object.values(
    (documents ?? []).reduce((acc, doc) => {
      if (!doc?.documentType) {
        return acc;
      }

      const current = acc[doc.documentType];
      const currentTime = current?.uploadedAt ? new Date(current.uploadedAt).getTime() : 0;
      const nextTime = doc?.uploadedAt ? new Date(doc.uploadedAt).getTime() : 0;

      if (!current || nextTime >= currentTime) {
        acc[doc.documentType] = doc;
      }

      return acc;
    }, {})
  ).sort((left, right) => {
    const leftTime = left?.uploadedAt ? new Date(left.uploadedAt).getTime() : 0;
    const rightTime = right?.uploadedAt ? new Date(right.uploadedAt).getTime() : 0;
    return rightTime - leftTime;
  });

  if (latestDocuments.length === 0) {
    return (
      <p className="rounded-md border border-dashed border-gray-300 bg-gray-50 py-6 text-center text-sm text-gray-500">
        No documents uploaded for this application.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {latestDocuments.map((document) => (
        <AdminDocumentRow
          key={document.id}
          applicationId={applicationId}
          document={document}
        />
      ))}
    </div>
  );
}

export default function AdminApplicationDetailPage() {
  const { id } = useParams();
  const { data: application, isLoading, isError, error, refetch } = useAdminApplication(id);
  const moveToReview = useMoveToReview();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Spinner size="lg" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8">
        <ErrorMessage
          message={error?.message ?? 'Failed to load application.'}
          onRetry={refetch}
        />
        <div className="mt-4">
          <Link
            to="/admin/dashboard"
            className="text-sm font-medium text-blue-600 hover:text-blue-700 underline"
          >
            Back to Admin Dashboard
          </Link>
        </div>
      </div>
    );
  }

  if (!application) {
    return null;
  }

  const rawAddress = application.address || '';
  const displayAddress = rawAddress.split(' [DOB:')[0] || rawAddress;
  const extract = (key, fallback) => {
    const match = rawAddress.match(new RegExp(`\\[${key}:([^\\]]*)\\]`));
    return match ? match[1] : fallback;
  };

  const displayDob = extract('DOB', application.dateOfBirth);
  const displayEmploymentType = extract('EMP', application.employmentType);
  const displayEmployerName = extract('NAME', application.employerName);
  const displayMonthlyIncome = extract('INC', application.monthlyIncome);
  const canMoveToReview = application.status === 'DOCS_VERIFIED';

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="mb-4">
        <Link
          to="/admin/dashboard"
          className="text-sm font-medium text-blue-600 hover:text-blue-700 underline"
        >
          Back to Admin Dashboard
        </Link>
      </div>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Application Review</h1>
          <p className="mt-1 text-sm text-gray-500">
            Applicant: {application.applicantEmail}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge status={application.status} size="md" />
          {canMoveToReview && (
            <button
              type="button"
              onClick={() => moveToReview.mutate(application.id)}
              disabled={moveToReview.isPending}
              className="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
            >
              {moveToReview.isPending ? 'Updating...' : 'Move to Under Review'}
            </button>
          )}
        </div>
      </div>

      <div className="mb-6 rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-base font-semibold text-gray-800">Application Information</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <DetailField label="Application ID" value={application.id} />
          <DetailField label="Full Name" value={application.fullName} />
          <DetailField label="Phone" value={application.phone} />
          <DetailField label="Applicant Email" value={application.applicantEmail} />
          <DetailField label="Address" value={displayAddress} />
          <DetailField label="Date of Birth" value={formatDate(displayDob)} />
          <DetailField label="Employment Type" value={displayEmploymentType} />
          <DetailField label="Employer Name" value={displayEmployerName} />
          <DetailField label="Monthly Income" value={formatCurrency(displayMonthlyIncome)} />
          <DetailField label="Loan Amount" value={formatCurrency(application.loanAmount)} />
          <DetailField label="Tenure" value={formatTenure(application.tenureMonths)} />
          <DetailField label="Loan Purpose" value={application.loanPurpose} />
          <DetailField
            label="Interest Rate"
            value={application.interestRate ? `${application.interestRate}% p.a.` : '-'}
          />
          <DetailField label="EMI Amount" value={formatCurrency(application.emiAmount)} />
          <DetailField label="Submitted On" value={formatDate(application.submittedAt)} />
          <DetailField label="Last Updated" value={formatDate(application.updatedAt || application.submittedAt)} />
        </div>
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm mb-6">
        <h2 className="mb-4 text-base font-semibold text-gray-800">Uploaded Documents</h2>
        <AdminDocumentsSection applicationId={id} />
      </div>
      {application.status === 'UNDER_REVIEW' && (
        <AdminDecisionSection applicationId={id} />
      )}
    </div>
  );
}

function AdminDecisionSection({ applicationId }) {
  const [remarks, setRemarks] = useState('');
  const makeDecision = useMakeDecision();

  const handleDecision = (decision) => {
    makeDecision.mutate({
      id: applicationId,
      body: { decision, remarks },
    });
  };

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
      <h2 className="mb-4 text-base font-semibold text-gray-800">Final Decision</h2>
      <div className="space-y-4">
        <div>
          <label htmlFor="remarks" className="block text-sm font-medium text-gray-700 mb-1">
            Remarks (Optional)
          </label>
          <textarea
            id="remarks"
            rows="3"
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-3 border"
            placeholder="Add any comments or reasoning for the decision..."
            disabled={makeDecision.isPending}
          />
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => handleDecision('APPROVED')}
            disabled={makeDecision.isPending}
            className="rounded-md bg-green-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-green-700 disabled:opacity-50"
          >
            {makeDecision.isPending && makeDecision.variables?.body?.decision === 'APPROVED' ? 'Approving...' : 'Approve Loan'}
          </button>
          <button
            type="button"
            onClick={() => handleDecision('REJECTED')}
            disabled={makeDecision.isPending}
            className="rounded-md bg-red-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-50"
          >
            {makeDecision.isPending && makeDecision.variables?.body?.decision === 'REJECTED' ? 'Rejecting...' : 'Reject Loan'}
          </button>
        </div>
      </div>
    </div>
  );
}

