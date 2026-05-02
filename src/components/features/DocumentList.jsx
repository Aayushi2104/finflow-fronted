import { useDocuments } from '../../hooks/useDocuments.js';
import StatusBadge from '../shared/StatusBadge.jsx';
import Spinner from '../shared/Spinner.jsx';
import ErrorMessage from '../shared/ErrorMessage.jsx';
import { formatDate } from '../../utils/formatters.js';
import DocumentUpload from './DocumentUpload.jsx';

const REQUIRED_DOCUMENTS = [
  { value: 'AADHAR', label: 'Aadhar Card' },
  { value: 'PAN_CARD', label: 'PAN Card' },
  { value: 'SALARY_SLIP', label: 'Salary Slip' },
  { value: 'BANK_STATEMENT', label: 'Bank Statement' },
  { value: 'ITR', label: 'Income Tax Return (ITR)' },
];

/**
 * DocumentList — displays all documents uploaded for a given application.
 *
 * Props:
 *   applicationId    {string}   Required. The application whose documents to fetch.
 *   showUploadSection {boolean} Optional. When true, renders the DocumentUpload form below the list.
 *
 * Requirements: 12.1, 12.2, 12.3, 12.4, 12.5
 */
export default function DocumentList({ applicationId, showUploadSection = false }) {
  const { data: documents, isLoading, isError, error, refetch } = useDocuments(applicationId);

  const filteredDocuments = (documents ?? []).filter(
    (doc) =>
      doc &&
      String(doc.applicationId) === String(applicationId) &&
      doc.documentType &&
      doc.documentType !== 'OTHER'
  );

  const latestDocumentsByType = filteredDocuments.reduce((acc, doc) => {
    const current = acc[doc.documentType];
    const currentTime = current?.uploadedAt ? new Date(current.uploadedAt).getTime() : 0;
    const nextTime = doc?.uploadedAt ? new Date(doc.uploadedAt).getTime() : 0;

    if (!current || nextTime >= currentTime) {
      acc[doc.documentType] = doc;
    }

    return acc;
  }, {});

  const latestDocuments = Object.values(latestDocumentsByType).sort((left, right) => {
    const leftTime = left?.uploadedAt ? new Date(left.uploadedAt).getTime() : 0;
    const rightTime = right?.uploadedAt ? new Date(right.uploadedAt).getTime() : 0;
    return rightTime - leftTime;
  });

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

  return (
    <div className="flex flex-col gap-4">
      <h3 className="text-base font-semibold text-gray-800">Uploaded Documents</h3>

      <div className="rounded-md border border-blue-100 bg-blue-50 p-4">
        <p className="text-sm font-semibold text-blue-900">Required documents</p>
        <p className="mt-1 text-xs text-blue-700">
          You can upload one document now and upload the remaining documents later. The application will move ahead after the latest uploaded required documents are verified.
        </p>
        <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {REQUIRED_DOCUMENTS.map((document) => {
            const uploadedDocument = latestDocumentsByType[document.value];
            return (
              <li
                key={document.value}
                className="flex items-center justify-between rounded border border-blue-100 bg-white px-3 py-2"
              >
                <span className="text-sm text-gray-800">{document.label}</span>
                {uploadedDocument ? (
                  <StatusBadge status={uploadedDocument.status} size="sm" />
                ) : (
                  <span className="text-xs font-medium text-amber-700">Missing</span>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      {/* Document list */}
      {latestDocuments.length === 0 ? (
        <p className="rounded-md border border-dashed border-gray-300 bg-gray-50 py-6 text-center text-sm text-gray-500">
          No documents have been uploaded yet.
        </p>
      ) : (
        <ul className="flex flex-col gap-3" aria-label="Document list">
          {latestDocuments.map((doc) => (
            <li
              key={doc.id}
              className="rounded-md border border-gray-200 bg-white p-4 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                {/* Left: type + file name */}
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm font-semibold text-gray-800">
                    {doc.documentType?.replace(/_/g, ' ')}
                  </span>
                  <span className="text-xs text-gray-500 break-all">
                    {doc.fileName}
                  </span>
                  <span className="text-xs text-gray-400">
                    Uploaded {formatDate(doc.uploadedAt)}
                  </span>
                </div>

                {/* Right: status badge */}
                <StatusBadge status={doc.status} size="sm" />
              </div>

              {/* Rejection remarks — shown only for REJECTED documents */}
              {doc.status === 'REJECTED' && doc.remarks && (
                <div className="mt-2 rounded bg-red-50 border border-red-200 px-3 py-2">
                  <p className="text-xs font-medium text-red-700">Rejection reason:</p>
                  <p className="text-xs text-red-600 mt-0.5">{doc.remarks}</p>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      {/* Upload section — conditionally rendered */}
      {showUploadSection && (
        <div className="mt-2">
          <DocumentUpload
            applicationId={applicationId}
            onUploadSuccess={() => {
              // Force immediate refetch of the document list
              refetch();
            }}
          />
        </div>
      )}
    </div>
  );
}
