import { z } from 'zod';

/**
 * Zod schema for document upload validation.
 * Validates document type (enum) and file (size and MIME type constraints).
 *
 * Requirements: 11.4, 11.5
 */
export const documentUploadSchema = z.object({
  // All valid Document_Type values (Requirement 11.3)
  documentType: z.enum([
    'AADHAR',
    'PAN_CARD',
    'SALARY_SLIP',
    'BANK_STATEMENT',
    'ITR',
    'OTHER',
  ]),

  // File must be a File instance, ≤ 5 MB, and one of the allowed MIME types
  file: z
    .instanceof(File)
    .refine(
      (f) => f.size <= 5 * 1024 * 1024,
      'File must be 5 MB or less'
    )
    .refine(
      (f) => ['application/pdf', 'image/jpeg', 'image/png'].includes(f.type),
      'Only PDF, JPEG, and PNG files are allowed'
    ),
});
