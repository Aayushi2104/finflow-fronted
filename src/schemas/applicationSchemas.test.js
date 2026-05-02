import { describe, it, expect } from 'vitest';
import { applicationSchema } from './applicationSchemas.js';

// A date that is exactly 20 years ago (well over 18)
function dobOver18() {
  const d = new Date();
  d.setFullYear(d.getFullYear() - 20);
  return d.toISOString().split('T')[0];
}

// A date that is exactly 17 years ago (under 18)
function dobUnder18() {
  const d = new Date();
  d.setFullYear(d.getFullYear() - 17);
  return d.toISOString().split('T')[0];
}

const validData = {
  fullName: 'Jane Doe',
  phone: '9876543210',
  address: '123 Main St',
  dateOfBirth: dobOver18(),
  employmentType: 'SALARIED',
  employerName: 'Acme Corp',
  monthlyIncome: 50000,
  loanAmount: 200000,
  tenureMonths: 24,
  loanPurpose: 'Home renovation',
  interestRate: 10.5,
  emiAmount: 9250.5,
};

describe('applicationSchema', () => {
  it('accepts valid application data', () => {
    const result = applicationSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  describe('required fields', () => {
    it('rejects empty fullName', () => {
      const result = applicationSchema.safeParse({ ...validData, fullName: '' });
      expect(result.success).toBe(false);
    });

    it('rejects empty address', () => {
      const result = applicationSchema.safeParse({ ...validData, address: '' });
      expect(result.success).toBe(false);
    });

    it('rejects empty employmentType', () => {
      const result = applicationSchema.safeParse({ ...validData, employmentType: '' });
      expect(result.success).toBe(false);
    });

    it('rejects empty employerName', () => {
      const result = applicationSchema.safeParse({ ...validData, employerName: '' });
      expect(result.success).toBe(false);
    });

    it('rejects empty loanPurpose', () => {
      const result = applicationSchema.safeParse({ ...validData, loanPurpose: '' });
      expect(result.success).toBe(false);
    });
  });

  describe('phone validation', () => {
    it('accepts exactly 10 digits', () => {
      const result = applicationSchema.safeParse({ ...validData, phone: '1234567890' });
      expect(result.success).toBe(true);
    });

    it('rejects phone with 9 digits', () => {
      const result = applicationSchema.safeParse({ ...validData, phone: '123456789' });
      expect(result.success).toBe(false);
    });

    it('rejects phone with 11 digits', () => {
      const result = applicationSchema.safeParse({ ...validData, phone: '12345678901' });
      expect(result.success).toBe(false);
    });

    it('rejects phone with letters', () => {
      const result = applicationSchema.safeParse({ ...validData, phone: '123456789a' });
      expect(result.success).toBe(false);
    });

    it('rejects phone with spaces', () => {
      const result = applicationSchema.safeParse({ ...validData, phone: '1234 56789' });
      expect(result.success).toBe(false);
    });
  });

  describe('monthly income validation', () => {
    it('accepts positive income', () => {
      const result = applicationSchema.safeParse({ ...validData, monthlyIncome: 1 });
      expect(result.success).toBe(true);
    });

    it('rejects zero income', () => {
      const result = applicationSchema.safeParse({ ...validData, monthlyIncome: 0 });
      expect(result.success).toBe(false);
    });

    it('rejects negative income', () => {
      const result = applicationSchema.safeParse({ ...validData, monthlyIncome: -1000 });
      expect(result.success).toBe(false);
    });
  });

  describe('date of birth validation', () => {
    it('accepts DOB for someone over 18', () => {
      const result = applicationSchema.safeParse({ ...validData, dateOfBirth: dobOver18() });
      expect(result.success).toBe(true);
    });

    it('rejects DOB for someone under 18', () => {
      const result = applicationSchema.safeParse({ ...validData, dateOfBirth: dobUnder18() });
      expect(result.success).toBe(false);
    });
  });

  describe('loan amount and tenure', () => {
    it('rejects zero loan amount', () => {
      const result = applicationSchema.safeParse({ ...validData, loanAmount: 0 });
      expect(result.success).toBe(false);
    });

    it('rejects negative loan amount', () => {
      const result = applicationSchema.safeParse({ ...validData, loanAmount: -1000 });
      expect(result.success).toBe(false);
    });

    it('rejects zero tenure', () => {
      const result = applicationSchema.safeParse({ ...validData, tenureMonths: 0 });
      expect(result.success).toBe(false);
    });

    it('rejects negative tenure', () => {
      const result = applicationSchema.safeParse({ ...validData, tenureMonths: -12 });
      expect(result.success).toBe(false);
    });

    it('rejects non-integer tenure', () => {
      const result = applicationSchema.safeParse({ ...validData, tenureMonths: 12.5 });
      expect(result.success).toBe(false);
    });
  });
});
