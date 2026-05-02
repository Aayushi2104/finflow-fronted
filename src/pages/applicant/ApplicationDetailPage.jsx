import { Link, useParams, useNavigate } from 'react-router-dom';
import { useApplication, useApplicationStatus } from '../../hooks/useApplications.js';
import { formatCurrency, formatDate, formatTenure } from '../../utils/formatters.js';
import DocumentList from '../../components/features/DocumentList.jsx';
import StatusBadge from '../../components/shared/StatusBadge.jsx';
import Button from '../../components/shared/Button.jsx';
import Spinner from '../../components/shared/Spinner.jsx';
import ErrorMessage from '../../components/shared/ErrorMessage.jsx';

/**
 * ApplicationDetailPage — full detail view for a single loan application.
 *
 * Requirements: 10.1–10.7, 11.1
 */

function DetailField({ label, value }) {
  return (
    <div className="flex flex-col gap-0.5 min-w-0">
      <span className="text-xs font-medium uppercase tracking-wide text-gray-500 truncate">{label}</span>
      <span className="text-sm text-gray-900 break-words">{value ?? '—'}</span>
    </div>
  );
}

export default function ApplicationDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const {
    data: application,
    isLoading: appLoading,
    isError: appError,
    error: appFetchError,
  } = useApplication(id);

  const {
    data: statusData,
    isLoading: statusLoading,
  } = useApplicationStatus(id);

  const isLoading = appLoading || statusLoading;

  // Loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Spinner size="lg" />
      </div>
    );
  }

  // Error state
  if (appError) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8">
        <ErrorMessage
          message={appFetchError?.message ?? 'Failed to load application.'}
        />
        <div className="mt-4">
          <Link
            to="/dashboard"
            className="text-sm font-medium text-blue-600 hover:text-blue-700 underline"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  if (!application) return null;

  // Resolve current status — prefer live status query, fall back to application.status
  const currentStatus = statusData?.currentStatus ?? application.status;

  const rawAddress = application.address || '';
  const displayAddress = rawAddress.split(' [DOB:')[0] || rawAddress;
  
  // Helper to extract bundled fields
  const extract = (key, fallback) => {
    const match = rawAddress.match(new RegExp(`\\[${key}:([^\\]]*)\\]`));
    return match ? match[1] : fallback;
  };

  const displayDOB = extract('DOB', application.dateOfBirth);
  const displayEmpType = extract('EMP', application.employmentType);
  const displayEmpName = extract('NAME', application.employerName);
  const displayIncome = extract('INC', application.monthlyIncome);

  const showUploadSection =
    currentStatus === 'DOCS_PENDING' || currentStatus === 'SUBMITTED';

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      {/* Back link */}
      <div className="mb-4">
        <Link
          to="/dashboard"
          className="text-sm font-medium text-blue-600 hover:text-blue-700 underline"
        >
          Back to Dashboard
        </Link>
      </div>

      {/* Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-gray-900">Application Detail</h1>
        <StatusBadge status={currentStatus} size="md" />
      </div>

      {/* DRAFT action banner */}
      {currentStatus === 'DRAFT' && (
        <div className="mb-6 rounded-md border border-blue-300 bg-blue-50 px-4 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-blue-800">This application is a draft.</p>
            <p className="text-sm text-blue-700 mt-0.5">
              Review your details and submit when ready.
            </p>
          </div>
          <Button
            variant="primary"
            onClick={() => navigate(`/apply/${id}`)}
            className="shrink-0"
          >
            Edit &amp; Submit
          </Button>
        </div>
      )}

      {/* DOCS_PENDING banner */}
      {currentStatus === 'DOCS_PENDING' && (
        <div className="mb-6 rounded-md border border-amber-300 bg-amber-50 px-4 py-4">
          <p className="text-sm font-semibold text-amber-800">
            Action Required: Please upload the required documents below to proceed with your application.
          </p>
        </div>
      )}

      {/* APPROVED highlight box */}
      {currentStatus === 'APPROVED' && (
        <div className="mb-6 rounded-md border border-green-300 bg-green-50 px-4 py-4">
          <p className="mb-2 text-sm font-semibold text-green-800">Your loan has been approved!</p>
          <div className="flex flex-wrap gap-6">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-green-600">
                Approved Loan Amount
              </p>
              <p className="text-xl font-bold text-green-800">
                {formatCurrency(application.loanAmount)}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-green-600">
                Monthly EMI
              </p>
              <p className="text-xl font-bold text-green-800">
                {formatCurrency(application.emiAmount)}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Application fields — two-column grid on desktop */}
      <div className="mb-6 rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-base font-semibold text-gray-800">Application Information</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <DetailField label="Full Name" value={application.fullName} />
          <DetailField label="Phone" value={application.phone} />
          <DetailField label="Address" value={displayAddress} />
          <DetailField label="Date of Birth" value={formatDate(displayDOB)} />
          <DetailField label="Employment Type" value={displayEmpType} />
          <DetailField label="Employer Name" value={displayEmpName} />
          <DetailField label="Monthly Income" value={formatCurrency(displayIncome)} />
          <DetailField label="Loan Amount" value={formatCurrency(application.loanAmount)} />
          <DetailField label="Tenure" value={formatTenure(application.tenureMonths)} />
          <DetailField label="Loan Purpose" value={application.loanPurpose} />
          <DetailField
            label="Interest Rate"
            value={application.interestRate ? `${application.interestRate}% p.a.` : '—'}
          />
          <DetailField label="EMI Amount" value={formatCurrency(application.emiAmount)} />
          <DetailField label="Submitted On" value={formatDate(application.submittedAt)} />
          <DetailField label="Last Updated" value={formatDate(application.updatedAt || application.submittedAt)} />
        </div>
      </div>

      {/* Documents section */}
      <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <DocumentList applicationId={id} showUploadSection={showUploadSection} />
      </div>
    </div>
  );
}
