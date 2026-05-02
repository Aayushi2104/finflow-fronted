import { describe, it, expect } from 'vitest';
import { calculateEmi } from './emi.js';

describe('calculateEmi', () => {
  describe('basic correctness', () => {
    it('returns a positive number for valid inputs', () => {
      const result = calculateEmi(100000, 12, 12);
      expect(result).toBeGreaterThan(0);
    });

    it('computes the correct EMI for known values', () => {
      // P=100000, annualRate=12%, n=12 months
      // r = 12/12/100 = 0.01
      // EMI = 100000 * 0.01 * (1.01^12) / (1.01^12 - 1)
      const r = 12 / 12 / 100;
      const n = 12;
      const P = 100000;
      const onePlusRtoN = Math.pow(1 + r, n);
      const expected = Math.round((P * r * onePlusRtoN) / (onePlusRtoN - 1) * 100) / 100;
      expect(calculateEmi(P, 12, n)).toBe(expected);
    });

    it('rounds result to 2 decimal places', () => {
      const result = calculateEmi(100000, 10, 24);
      expect(result).not.toBeNull();
      const str = result.toString();
      const decimalPart = str.includes('.') ? str.split('.')[1] : '';
      expect(decimalPart.length).toBeLessThanOrEqual(2);
    });
  });

  describe('invalid inputs return null', () => {
    it('returns null when principal is zero', () => {
      expect(calculateEmi(0, 12, 12)).toBeNull();
    });

    it('returns null when principal is negative', () => {
      expect(calculateEmi(-1000, 12, 12)).toBeNull();
    });

    it('returns null when annualRate is zero', () => {
      expect(calculateEmi(100000, 0, 12)).toBeNull();
    });

    it('returns null when annualRate is negative', () => {
      expect(calculateEmi(100000, -5, 12)).toBeNull();
    });

    it('returns null when tenure is zero', () => {
      expect(calculateEmi(100000, 12, 0)).toBeNull();
    });

    it('returns null when tenure is negative', () => {
      expect(calculateEmi(100000, 12, -6)).toBeNull();
    });
  });

  describe('monotonicity', () => {
    it('longer tenure produces lower or equal EMI', () => {
      const emi12 = calculateEmi(100000, 12, 12);
      const emi24 = calculateEmi(100000, 12, 24);
      expect(emi24).toBeLessThanOrEqual(emi12);
    });

    it('higher principal produces higher EMI', () => {
      const emi1 = calculateEmi(100000, 12, 12);
      const emi2 = calculateEmi(200000, 12, 12);
      expect(emi2).toBeGreaterThan(emi1);
    });
  });

  describe('linear scaling with principal', () => {
    it('EMI for 2P equals 2 * EMI(P) within floating-point tolerance', () => {
      const emi1 = calculateEmi(100000, 10, 24);
      const emi2 = calculateEmi(200000, 10, 24);
      expect(Math.abs(emi2 - 2 * emi1)).toBeLessThan(0.02); // allow for rounding
    });
  });
});
