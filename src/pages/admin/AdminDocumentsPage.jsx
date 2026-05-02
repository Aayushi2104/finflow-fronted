import { useState, useEffect } from 'react';
import { usePendingDocuments, useVerifyDocument } from '../../hooks/useDocuments.js';
import { formatDate } from '../../utils/formatters.js';
import Spinner from '../../components/shared/Spinner.jsx';
import ErrorMessage from '../../components/shared/ErrorMessage.jsx';

/**
 * Individual pending document row with inline verify/reject controls.
 */
function PendingDocumentRow({ doc }) {
  const [remarks, setRemarks] = useState('');
  const [remarksError, setRemarksError] = useState('');
  const [actionError, setActionError] = useState('');
  // Local optimistic status to immediately reflect verification/rejection in UI
  const [localStatus, setLocalStatus] = useState(doc.status ?? null);


  const verifyDocument = useVerifyDocument({
    onError: (err) => {
      setActionError(err?.message ?? 'Failed to update document status. Please try again.');
    },
  });

  // React Query mutation uses `isLoading`; some places reference `isPending` in this
  // codebase — support both (prefer `isLoading`).
  const isPending = Boolean(verifyDocument?.isLoading || verifyDocument?.isPending);

  // Keep local optimistic status in sync if the incoming `doc.status` changes
  // (for example when the list is refetched). We only set when doc.status is
  // defined to avoid clobbering the optimistic update while a mutation is in-flight.
  useEffect(() => {
    if (doc?.status != null) {
      setLocalStatus(doc.status);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doc?.status]);

  function handleAction(status) {
    if (status === 'REJECTED' && !remarks.trim()) {
      setRemarksError('Required for rejection');
      return;
    }
    setRemarksError('');
    setActionError('');
    // Log action for debugging (helps when console initially appears empty)
    try {
      console.log('[PendingDocumentRow] handleAction start', { id: doc.id, status, remarks: remarks?.trim() });
    } catch (e) {}

    // Optimistically update UI immediately
    const previousLocal = localStatus;
    setLocalStatus(status);

    // include applicationId so mutation hook can update application-level caches
    const mutateVars = { id: doc.id, applicationId: doc.applicationId, body: { status, remarks: remarks.trim() } };
    try {
      console.log('[PendingDocumentRow] calling mutate', mutateVars);
    } catch (e) {}

    verifyDocument.mutate(mutateVars, {
      onSuccess: () => {
        // already optimistic; nothing else required
        try { console.log('[PendingDocumentRow] mutate success', { id: doc.id, status }); } catch (e) {}
      },
      onError: (err) => {
        // revert optimistic update and show error
        setLocalStatus(previousLocal);
        setActionError(err?.message ?? 'Failed to update document status. Please try again.');
        try { console.error('[PendingDocumentRow] mutate error', err); } catch (e) {}
      },
    });
  }

  return (
    <div className="p-5 hover:bg-gray-50 transition-colors">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex-1 min-w-[200px]">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold uppercase tracking-wide text-primary-700 bg-primary-50 px-2 py-0.5 rounded">
              {doc.documentType?.replace(/_/g, ' ')}
            </span>
            <span className="text-[10px] text-gray-400">Uploaded {formatDate(doc.uploadedAt)}</span>
          </div>
          <p className="text-sm font-medium text-gray-800 truncate" title={doc.fileName}>{doc.fileName}</p>
          
          {doc.cloudinaryUrl && (
            <a
              href={doc.cloudinaryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center text-xs font-semibold text-blue-600 hover:text-blue-800"
            >
              View Document →
            </a>
          )}
        </div>

        <div className="flex flex-col gap-2 w-full sm:w-auto sm:min-w-[300px]">
          <div className="flex gap-2">
            <input
              type="text"
              value={remarks}
              onChange={(e) => {
                setRemarks(e.target.value);
                if (remarksError) setRemarksError('');
              }}
              disabled={isPending}
              placeholder="Add remarks..."
              className={[
                'flex-1 rounded-md border px-3 py-1.5 text-xs text-gray-900 shadow-sm',
                'focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500',
                remarksError ? 'border-red-400' : 'border-gray-300',
              ].join(' ')}
            />
            <div className="flex gap-1">
              {/* Show status immediately if we've updated it locally; otherwise show action buttons */}
              {localStatus === 'VERIFIED' ? (
                <span className="inline-flex items-center justify-center rounded bg-green-600 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-white">
                  Verified
                </span>
              ) : localStatus === 'REJECTED' ? (
                <span className="inline-flex items-center justify-center rounded bg-red-600 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-white">
                  Rejected
                </span>
              ) : (
                <>
                  <button
                    onClick={() => handleAction('VERIFIED')}
                    disabled={isPending}
                    className="inline-flex items-center justify-center rounded bg-green-600 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-white hover:bg-green-700 disabled:opacity-50 transition-colors"
                  >
                    {isPending ? '...' : 'Verify'}
                  </button>
                  <button
                    onClick={() => handleAction('REJECTED')}
                    disabled={isPending}
                    className="inline-flex items-center justify-center rounded bg-red-600 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-white hover:bg-red-700 disabled:opacity-50 transition-colors"
                  >
                    {isPending ? '...' : 'Reject'}
                  </button>
                </>
              )}
            </div>
          </div>
          {remarksError && <p className="text-[10px] text-red-600 font-medium">{remarksError}</p>}
          {actionError && <p className="text-[10px] text-red-600 font-medium">{actionError}</p>}
        </div>
      </div>
    </div>
  );
}

function ApplicationGroup({ applicationId, applicantEmail, documents }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden mb-6 last:mb-0">
      <div className="bg-gray-50 border-b border-gray-200 px-5 py-3 flex flex-wrap justify-between items-center gap-2">
        <div className="flex items-center gap-4">
          <div>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">Application ID</span>
            <h3 className="text-sm font-bold text-gray-900">#{applicationId}</h3>
          </div>
          <div className="h-8 w-[1px] bg-gray-200" />
          <div>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">Applicant</span>
            <p className="text-sm font-medium text-gray-700">{applicantEmail}</p>
          </div>
        </div>
        <span className="text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200 px-2.5 py-1 rounded-full uppercase tracking-wider">
          {documents.length} Pending
        </span>
      </div>
      <div className="divide-y divide-gray-100">
        {documents.map(doc => <PendingDocumentRow key={doc.id} doc={doc} />)}
      </div>
    </div>
  );
}

export default function AdminDocumentsPage() {
  const { data: documents, isLoading, isError, error, refetch } = usePendingDocuments();

  // Group documents by applicationId
  const groupedDocuments = documents?.reduce((acc, doc) => {
    const appId = doc.applicationId;
    if (!acc[appId]) {
      acc[appId] = {
        applicationId: appId,
        applicantEmail: doc.applicantEmail,
        docs: []
      };
    }
    acc[appId].docs.push(doc);
    return acc;
  }, {}) ?? {};

  const groups = Object.values(groupedDocuments);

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
          message={error?.message ?? 'Failed to load pending documents.'}
          onRetry={refetch}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      {/* Page header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Document Verification</h1>
        <p className="mt-1 text-sm text-gray-500">
          Reviewing {documents?.length ?? 0} pending document{documents?.length !== 1 ? 's' : ''} across {groups.length} application{groups.length !== 1 ? 's' : ''}
        </p>
      </div>

      {/* Document list grouped by application */}
      {groups.length === 0 ? (
        <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 py-12 text-center">
          <p className="text-sm text-gray-500">No documents pending verification.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {groups.map((group) => (
            <ApplicationGroup
              key={group.applicationId}
              applicationId={group.applicationId}
              applicantEmail={group.applicantEmail}
              documents={group.docs}
            />
          ))}
        </div>
      )}
    </div>
  );
}
