import { useRef, useState } from 'react';
import { useUploadDocument } from '../../hooks/useDocuments.js';
import Button from '../shared/Button.jsx';

/**
 * DocumentUpload — file upload form for loan application documents.
 *
 * Props:
 *   applicationId    {string}    Required. The application to attach the document to.
 *   onUploadSuccess  {() => void} Optional. Called after a successful upload.
 *
 * Requirements: 11.1, 11.2, 11.3, 11.4, 11.5, 11.6, 11.7, 11.8
 */

const DOCUMENT_TYPES = [
  { value: 'AADHAR',          label: 'Aadhar Card' },
  { value: 'PAN_CARD',        label: 'PAN Card' },
  { value: 'SALARY_SLIP',     label: 'Salary Slip' },
  { value: 'BANK_STATEMENT',  label: 'Bank Statement' },
  { value: 'ITR',             label: 'Income Tax Return (ITR)' },
  { value: 'OTHER',           label: 'Other' },
];

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const ACCEPTED_MIME_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];

export default function DocumentUpload({ applicationId, onUploadSuccess }) {
  const fileInputRef = useRef(null);
  const [documentType, setDocumentType] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [validationError, setValidationError] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);

  const uploadMutation = useUploadDocument({
    onSuccess: () => {
      // Reset form
      setDocumentType('');
      setSelectedFile(null);
      setValidationError('');
      setUploadProgress(0);
      if (fileInputRef.current) fileInputRef.current.value = '';
      onUploadSuccess?.();
    },
  });

  function handleFileChange(e) {
    const file = e.target.files?.[0] ?? null;
    setValidationError('');
    setSelectedFile(null);

    if (!file) return;

    // Client-side MIME type validation (Requirement 11.4)
    if (!ACCEPTED_MIME_TYPES.includes(file.type)) {
      setValidationError('Only PDF, JPEG, and PNG files are allowed.');
      e.target.value = '';
      return;
    }

    // Client-side size validation (Requirement 11.5)
    if (file.size > MAX_FILE_SIZE_BYTES) {
      setValidationError('File size must not exceed 5 MB.');
      e.target.value = '';
      return;
    }

    setSelectedFile(file);
  }

  function handleSubmit(e) {
    e.preventDefault();
    setValidationError('');

    if (!documentType) {
      setValidationError('Please select a document type.');
      return;
    }
    if (!selectedFile) {
      setValidationError('Please select a file to upload.');
      return;
    }

    const formData = new FormData();
    formData.append('file', selectedFile);
    formData.append('applicationId', applicationId);
    formData.append('documentType', documentType);

    setUploadProgress(0);
    uploadMutation.mutate({
      formData,
      onProgress: (percent) => setUploadProgress(percent),
    });
  }

  const isUploading = uploadMutation.isPending;
  const uploadError = uploadMutation.error?.message ?? '';
  const displayError = validationError || uploadError;

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-md border border-gray-200 bg-gray-50 p-4"
      aria-label="Upload document"
      noValidate
    >
      <h4 className="mb-3 text-sm font-semibold text-gray-800">Upload Document</h4>

      <div className="flex flex-col gap-3">
        {/* Document type dropdown */}
        <div className="flex flex-col gap-1">
          <label
            htmlFor="doc-type-select"
            className="text-sm font-medium text-gray-700"
          >
            Document Type
          </label>
          <select
            id="doc-type-select"
            value={documentType}
            onChange={(e) => setDocumentType(e.target.value)}
            disabled={isUploading}
            aria-required="true"
            className={[
              'block w-full rounded-md border px-3 py-2 text-sm text-gray-900',
              'min-h-[44px] sm:min-h-0',
              'focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-blue-500',
              'disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-gray-100',
              !documentType && 'text-gray-400',
              'border-gray-300',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            <option value="" disabled>
              Select document type…
            </option>
            {DOCUMENT_TYPES.map((dt) => (
              <option key={dt.value} value={dt.value}>
                {dt.label}
              </option>
            ))}
          </select>
        </div>

        {/* File input */}
        <div className="flex flex-col gap-1">
          <label
            htmlFor="doc-file-input"
            className="text-sm font-medium text-gray-700"
          >
            File{' '}
            <span className="font-normal text-gray-400">(PDF, JPEG, or PNG — max 5 MB)</span>
          </label>
          <input
            ref={fileInputRef}
            id="doc-file-input"
            type="file"
            accept="application/pdf,image/jpeg,image/png"
            onChange={handleFileChange}
            disabled={isUploading}
            aria-required="true"
            className={[
              'block w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900',
              'min-h-[44px] sm:min-h-0',
              'file:mr-3 file:rounded file:border-0 file:bg-blue-50 file:px-3 file:py-1 file:text-xs file:font-medium file:text-blue-700',
              'focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-blue-500',
              'disabled:opacity-50 disabled:cursor-not-allowed',
            ]
              .filter(Boolean)
              .join(' ')}
          />
          {selectedFile && (
            <p className="text-xs text-gray-500">
              Selected: {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)
            </p>
          )}
        </div>

        {/* Upload progress bar (Requirement 11.8) */}
        {isUploading && (
          <div className="flex flex-col gap-1" aria-live="polite" aria-label="Upload progress">
            <div className="flex justify-between text-xs text-gray-500">
              <span>Uploading…</span>
              <span>{uploadProgress}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
              <div
                className="h-full rounded-full bg-blue-500 transition-all duration-200"
                style={{ width: `${uploadProgress}%` }}
                role="progressbar"
                aria-valuenow={uploadProgress}
                aria-valuemin={0}
                aria-valuemax={100}
              />
            </div>
          </div>
        )}

        {/* Error message */}
        {displayError && (
          <p role="alert" className="text-xs text-red-600">
            {displayError}
          </p>
        )}

        {/* Submit button */}
        <Button
          type="submit"
          variant="primary"
          size="md"
          loading={isUploading}
          disabled={isUploading}
          className="self-start"
        >
          Upload
        </Button>
      </div>
    </form>
  );
}
