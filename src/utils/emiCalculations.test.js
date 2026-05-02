import { describe, it, expect } from 'vitest';
import {
  calculateEMI,
  generateAmortizationSchedule,
  aggregateToYearly,
  calculateFullResults
} from './emiCalculations';

describe('EMI Calculations', () => {
  describe('calculateEMI', () => {
    it('should calculate EMI correctly for standard loan parameters', () => {
      const emi = calculateEMI(100000, 10, 12);
      expect(emi).toBe(8791.59);
    });

    it('should calculate EMI correctly for different loan amounts', () => {
      const emi = calculateEMI(500000, 12, 24);
      expect(emi).toBe(23536.74);
    });

    it('should round EMI to 2 decimal places', () => {
      const emi = calculateEMI(100000, 10.5, 12);
      expect(emi.toString()).toMatch(/^\d+\.\d{2}$/);
    });
  });

  describe('generateAmortizationSchedule', () => {
    it('should generate schedule with correct number of periods', () => {
      const emi = calculateEMI(100000, 10, 12);
      const schedule = generateAmortizationSchedule(100000, 10, 12, emi);
      expect(schedule).toHaveLength(12);
    });

    it('should have correct structure for each period', () => {
      const emi = calculateEMI(100000, 10, 12);
      const schedule = generateAmortizationSchedule(100000, 10, 12, emi);
      const firstPeriod = schedule[0];
      
      expect(firstPeriod).toHaveProperty('periodNumber');
      expect(firstPeriod).toHaveProperty('emi');
      expect(firstPeriod).toHaveProperty('principalComponent');
      expect(firstPeriod).toHaveProperty('interestComponent');
      expect(firstPeriod).toHaveProperty('outstandingPrincipal');
    });

    it('should have zero outstanding principal at the end', () => {
      const emi = calculateEMI(100000, 10, 12);
      const schedule = generateAmortizationSchedule(100000, 10, 12, emi);
      const lastPeriod = schedule[schedule.length - 1];
      
      expect(lastPeriod.outstandingPrincipal).toBe(0);
    });

    it('should have principal + interest = EMI for each period', () => {
      const emi = calculateEMI(100000, 10, 12);
      const schedule = generateAmortizationSchedule(100000, 10, 12, emi);
      
      schedule.forEach(period => {
        const sum = period.principalComponent + period.interestComponent;
        // Allow small rounding difference
        expect(Math.abs(sum - emi)).toBeLessThan(0.01);
      });
    });

    it('should have sum of principal components equal to original principal', () => {
      const principal = 100000;
      const emi = calculateEMI(principal, 10, 12);
      const schedule = generateAmortizationSchedule(principal, 10, 12, emi);
      
      const totalPrincipal = schedule.reduce((sum, p) => sum + p.principalComponent, 0);
      // Allow rounding tolerance of 1.00
      expect(Math.abs(totalPrincipal - principal)).toBeLessThan(1.0);
    });
  });

  describe('aggregateToYearly', () => {
    it('should aggregate 12-month schedule to 1 year', () => {
      const emi = calculateEMI(100000, 10, 12);
      const monthlySchedule = generateAmortizationSchedule(100000, 10, 12, emi);
      const yearlySchedule = aggregateToYearly(monthlySchedule);
      
      expect(yearlySchedule).toHaveLength(1);
    });

    it('should aggregate 24-month schedule to 2 years', () => {
      const emi = calculateEMI(200000, 12, 24);
      const monthlySchedule = generateAmortizationSchedule(200000, 12, 24, emi);
      const yearlySchedule = aggregateToYearly(monthlySchedule);
      
      expect(yearlySchedule).toHaveLength(2);
    });

    it('should preserve total principal across aggregation', () => {
      const emi = calculateEMI(200000, 12, 24);
      const monthlySchedule = generateAmortizationSchedule(200000, 12, 24, emi);
      const yearlySchedule = aggregateToYearly(monthlySchedule);
      
      const monthlyTotal = monthlySchedule.reduce((sum, p) => sum + p.principalComponent, 0);
      const yearlyTotal = yearlySchedule.reduce((sum, y) => sum + y.totalPrincipal, 0);
      
      // Allow small rounding difference
      expect(Math.abs(monthlyTotal - yearlyTotal)).toBeLessThan(0.01);
    });

    it('should preserve total interest across aggregation', () => {
      const emi = calculateEMI(200000, 12, 24);
      const monthlySchedule = generateAmortizationSchedule(200000, 12, 24, emi);
      const yearlySchedule = aggregateToYearly(monthlySchedule);
      
      const monthlyTotal = monthlySchedule.reduce((sum, p) => sum + p.interestComponent, 0);
      const yearlyTotal = yearlySchedule.reduce((sum, y) => sum + y.totalInterest, 0);
      
      // Allow small rounding difference
      expect(Math.abs(monthlyTotal - yearlyTotal)).toBeLessThan(0.01);
    });

    it('should have correct structure for yearly periods', () => {
      const emi = calculateEMI(200000, 12, 24);
      const monthlySchedule = generateAmortizationSchedule(200000, 12, 24, emi);
      const yearlySchedule = aggregateToYearly(monthlySchedule);
      const firstYear = yearlySchedule[0];
      
      expect(firstYear).toHaveProperty('year');
      expect(firstYear).toHaveProperty('totalPrincipal');
      expect(firstYear).toHaveProperty('totalInterest');
      expect(firstYear).toHaveProperty('totalPayment');
      expect(firstYear).toHaveProperty('outstandingPrincipal');
    });
  });

  describe('calculateFullResults', () => {
    it('should return complete calculation results', () => {
      const results = calculateFullResults({
        principal: 100000,
        annualRate: 10,
        tenureMonths: 12
      });
      
      expect(results).toHaveProperty('emi');
      expect(results).toHaveProperty('totalPayable');
      expect(results).toHaveProperty('totalInterest');
      expect(results).toHaveProperty('principal');
      expect(results).toHaveProperty('annualRate');
      expect(results).toHaveProperty('tenureMonths');
      expect(results).toHaveProperty('schedule');
    });

    it('should calculate totalPayable as EMI × tenure', () => {
      const results = calculateFullResults({
        principal: 100000,
        annualRate: 10,
        tenureMonths: 12
      });
      
      const expectedTotal = results.emi * 12;
      // Allow small rounding difference
      expect(Math.abs(results.totalPayable - expectedTotal)).toBeLessThan(0.01);
    });

    it('should calculate totalInterest as totalPayable - principal', () => {
      const results = calculateFullResults({
        principal: 100000,
        annualRate: 10,
        tenureMonths: 12
      });
      
      const expectedInterest = results.totalPayable - results.principal;
      // Allow small rounding difference
      expect(Math.abs(results.totalInterest - expectedInterest)).toBeLessThan(0.01);
    });

    it('should preserve original loan parameters', () => {
      const params = {
        principal: 100000,
        annualRate: 10,
        tenureMonths: 12
      };
      const results = calculateFullResults(params);
      
      expect(results.principal).toBe(params.principal);
      expect(results.annualRate).toBe(params.annualRate);
      expect(results.tenureMonths).toBe(params.tenureMonths);
    });

    it('should generate schedule with correct length', () => {
      const results = calculateFullResults({
        principal: 100000,
        annualRate: 10,
        tenureMonths: 12
      });
      
      expect(results.schedule).toHaveLength(12);
    });
  });
});
