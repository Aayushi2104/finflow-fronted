import { describe, it, expect } from 'vitest';
import { loanParamsSchema } from './emiSchemas';

describe('loanParamsSchema', () => {
  describe('valid inputs', () => {
    it('should accept valid loan parameters', () => {
      const validParams = {
        principal: 100000,
        annualRate: 10.5,
        tenureMonths: 60,
      };

      const result = loanParamsSchema.safeParse(validParams);
      expect(result.success).toBe(true);
    });

    it('should accept minimum valid values', () => {
      const minParams = {
        principal: 0.01,
        annualRate: 0.01,
        tenureMonths: 1,
      };

      const result = loanParamsSchema.safeParse(minParams);
      expect(result.success).toBe(true);
    });

    it('should accept maximum valid interest rate', () => {
      const maxRateParams = {
        principal: 50000,
        annualRate: 100,
        tenureMonths: 12,
      };

      const result = loanParamsSchema.safeParse(maxRateParams);
      expect(result.success).toBe(true);
    });
  });

  describe('principal validation', () => {
    it('should reject zero principal', () => {
      const params = {
        principal: 0,
        annualRate: 10,
        tenureMonths: 12,
      };

      const result = loanParamsSchema.safeParse(params);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Principal amount must be greater than zero');
      }
    });

    it('should reject negative principal', () => {
      const params = {
        principal: -1000,
        annualRate: 10,
        tenureMonths: 12,
      };

      const result = loanParamsSchema.safeParse(params);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Principal amount must be greater than zero');
      }
    });
  });

  describe('annualRate validation', () => {
    it('should reject zero interest rate', () => {
      const params = {
        principal: 100000,
        annualRate: 0,
        tenureMonths: 12,
      };

      const result = loanParamsSchema.safeParse(params);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Interest rate must be between 0.01% and 100%');
      }
    });

    it('should reject negative interest rate', () => {
      const params = {
        principal: 100000,
        annualRate: -5,
        tenureMonths: 12,
      };

      const result = loanParamsSchema.safeParse(params);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Interest rate must be between 0.01% and 100%');
      }
    });

    it('should reject interest rate above 100', () => {
      const params = {
        principal: 100000,
        annualRate: 101,
        tenureMonths: 12,
      };

      const result = loanParamsSchema.safeParse(params);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Interest rate must be between 0.01% and 100%');
      }
    });
  });

  describe('tenureMonths validation', () => {
    it('should reject zero tenure', () => {
      const params = {
        principal: 100000,
        annualRate: 10,
        tenureMonths: 0,
      };

      const result = loanParamsSchema.safeParse(params);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Loan tenure must be greater than zero');
      }
    });

    it('should reject negative tenure', () => {
      const params = {
        principal: 100000,
        annualRate: 10,
        tenureMonths: -12,
      };

      const result = loanParamsSchema.safeParse(params);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Loan tenure must be greater than zero');
      }
    });

    it('should reject non-integer tenure', () => {
      const params = {
        principal: 100000,
        annualRate: 10,
        tenureMonths: 12.5,
      };

      const result = loanParamsSchema.safeParse(params);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Loan tenure must be a whole number');
      }
    });
  });

  describe('type validation', () => {
    it('should reject string principal', () => {
      const params = {
        principal: '100000',
        annualRate: 10,
        tenureMonths: 12,
      };

      const result = loanParamsSchema.safeParse(params);
      expect(result.success).toBe(false);
      if (!result.success) {
        // Zod returns a default message for type mismatches
        expect(result.error.issues[0].message).toContain('expected number');
      }
    });

    it('should reject string annualRate', () => {
      const params = {
        principal: 100000,
        annualRate: '10',
        tenureMonths: 12,
      };

      const result = loanParamsSchema.safeParse(params);
      expect(result.success).toBe(false);
      if (!result.success) {
        // Zod returns a default message for type mismatches
        expect(result.error.issues[0].message).toContain('expected number');
      }
    });

    it('should reject string tenureMonths', () => {
      const params = {
        principal: 100000,
        annualRate: 10,
        tenureMonths: '12',
      };

      const result = loanParamsSchema.safeParse(params);
      expect(result.success).toBe(false);
      if (!result.success) {
        // Zod returns a default message for type mismatches
        expect(result.error.issues[0].message).toContain('expected number');
      }
    });
  });
});
