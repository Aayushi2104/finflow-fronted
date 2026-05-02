import { describe, it, expect } from 'vitest';
import { documentUploadSchema } from './documentSchemas.js';

// Helper to create a mock File object
function makeFile(name, type, sizeBytes) {
  // Create a Uint8Array of the given size to simulate file content
  const content = new Uint8Array(sizeBytes);
  return new File([content], name, { type });
}

const FIVE_MB = 5 * 1024 * 1024;

describe('documentUploadSchema', () => {
  describe('documentType validation', () => {
    const validTypes = ['AADHAR', 'PAN_CARD', 'SALARY_SLIP', 'BANK_STATEMENT', 'ITR', 'OTHER'];

    validTypes.forEach((docType) => {
      it(`accepts documentType: ${docType}`, () => {
        const file = makeFile('test.pdf', 'application/pdf', 1024);
        const result = documentUploadSchema.safeParse({ documentType: docType, file });
        expect(result.success).toBe(true);
      });
    });

    it('rejects an invalid documentType', () => {
      const file = makeFile('test.pdf', 'application/pdf', 1024);
      const result = documentUploadSchema.safeParse({ documentType: 'INVALID_TYPE', file });
      expect(result.success).toBe(false);
    });

    it('rejects empty documentType', () => {
      const file = makeFile('test.pdf', 'application/pdf', 1024);
      const result = documentUploadSchema.safeParse({ documentType: '', file });
      expect(result.success).toBe(false);
    });
  });

  describe('file type validation', () => {
    it('accepts application/pdf', () => {
      const file = makeFile('doc.pdf', 'application/pdf', 1024);
      const result = documentUploadSchema.safeParse({ documentType: 'AADHAR', file });
      expect(result.success).toBe(true);
    });

    it('accepts image/jpeg', () => {
      const file = makeFile('photo.jpg', 'image/jpeg', 1024);
      const result = documentUploadSchema.safeParse({ documentType: 'AADHAR', file });
      expect(result.success).toBe(true);
    });

    it('accepts image/png', () => {
      const file = makeFile('photo.png', 'image/png', 1024);
      const result = documentUploadSchema.safeParse({ documentType: 'AADHAR', file });
      expect(result.success).toBe(true);
    });

    it('rejects image/gif', () => {
      const file = makeFile('anim.gif', 'image/gif', 1024);
      const result = documentUploadSchema.safeParse({ documentType: 'AADHAR', file });
      expect(result.success).toBe(false);
    });

    it('rejects text/plain', () => {
      const file = makeFile('notes.txt', 'text/plain', 1024);
      const result = documentUploadSchema.safeParse({ documentType: 'AADHAR', file });
      expect(result.success).toBe(false);
    });

    it('rejects application/zip', () => {
      const file = makeFile('archive.zip', 'application/zip', 1024);
      const result = documentUploadSchema.safeParse({ documentType: 'AADHAR', file });
      expect(result.success).toBe(false);
    });
  });

  describe('file size validation', () => {
    it('accepts file exactly at 5 MB', () => {
      const file = makeFile('doc.pdf', 'application/pdf', FIVE_MB);
      const result = documentUploadSchema.safeParse({ documentType: 'AADHAR', file });
      expect(result.success).toBe(true);
    });

    it('accepts file smaller than 5 MB', () => {
      const file = makeFile('doc.pdf', 'application/pdf', FIVE_MB - 1);
      const result = documentUploadSchema.safeParse({ documentType: 'AADHAR', file });
      expect(result.success).toBe(true);
    });

    it('rejects file larger than 5 MB', () => {
      const file = makeFile('doc.pdf', 'application/pdf', FIVE_MB + 1);
      const result = documentUploadSchema.safeParse({ documentType: 'AADHAR', file });
      expect(result.success).toBe(false);
    });

    it('rejects file significantly larger than 5 MB', () => {
      const file = makeFile('big.pdf', 'application/pdf', FIVE_MB * 2);
      const result = documentUploadSchema.safeParse({ documentType: 'AADHAR', file });
      expect(result.success).toBe(false);
    });
  });
});
