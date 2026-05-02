/**
 * EMI Calculation Utilities
 * 
 * This module provides pure functions for calculating EMI (Equated Monthly Installment)
 * and generating amortization schedules for loan calculations.
 * 
 * All calculations use the reducing-balance formula:
 * EMI = [P × R × (1+R)^N] / [(1+R)^N-1]
 * where P = Principal, R = Monthly Interest Rate, N = Tenure in months
 */

/**
 * Calculates EMI using the reducing-balance formula
 * EMI = [P × R × (1+R)^N] / [(1+R)^N-1]
 * 
 * @param {number} principal - Principal amount (P) - must be greater than 0
 * @param {number} annualRate - Annual interest rate in percentage (e.g., 10.5 for 10.5%)
 * @param {number} tenureMonths - Loan tenure in months (N) - must be greater than 0
 * @returns {number} EMI rounded to 2 decimal places
 * 
 * @example
 * // Calculate EMI for a loan of 100,000 at 10% annual rate for 12 months
 * const emi = calculateEMI(100000, 10, 12);
 * // Returns: 8791.59
 */
export function calculateEMI(principal, annualRate, tenureMonths) {
  const monthlyRate = annualRate / 12 / 100; // R
  const onePlusR = 1 + monthlyRate;
  const onePlusRtoN = Math.pow(onePlusR, tenureMonths);
  
  const emi = (principal * monthlyRate * onePlusRtoN) / (onePlusRtoN - 1);
  
  return Math.round(emi * 100) / 100;
}

/**
 * Generates monthly amortization schedule showing period-by-period breakdown
 * of principal and interest components
 * 
 * @param {number} principal - Principal amount
 * @param {number} annualRate - Annual interest rate in percentage
 * @param {number} tenureMonths - Loan tenure in months
 * @param {number} emi - Pre-calculated EMI amount
 * @returns {Array<AmortizationPeriod>} Array of payment periods
 * 
 * @typedef {Object} AmortizationPeriod
 * @property {number} periodNumber - 1-indexed period number
 * @property {number} emi - EMI amount for this period
 * @property {number} principalComponent - Principal portion of payment (rounded to 2 decimals)
 * @property {number} interestComponent - Interest portion of payment (rounded to 2 decimals)
 * @property {number} outstandingPrincipal - Remaining balance after payment (rounded to 2 decimals)
 * 
 * @example
 * const emi = calculateEMI(100000, 10, 12);
 * const schedule = generateAmortizationSchedule(100000, 10, 12, emi);
 * // Returns array of 12 periods with detailed breakdown
 */
export function generateAmortizationSchedule(principal, annualRate, tenureMonths, emi) {
  const monthlyRate = annualRate / 12 / 100;
  let outstandingPrincipal = principal;
  const schedule = [];
  
  for (let period = 1; period <= tenureMonths; period++) {
    const interestComponent = outstandingPrincipal * monthlyRate;
    const principalComponent = emi - interestComponent;
    outstandingPrincipal = outstandingPrincipal - principalComponent;
    
    // Handle final period rounding - ensure outstanding principal is exactly zero
    if (period === tenureMonths) {
      outstandingPrincipal = 0;
    }
    
    schedule.push({
      periodNumber: period,
      emi: emi,
      principalComponent: Math.round(principalComponent * 100) / 100,
      interestComponent: Math.round(interestComponent * 100) / 100,
      outstandingPrincipal: Math.round(outstandingPrincipal * 100) / 100
    });
  }
  
  return schedule;
}

/**
 * Aggregates monthly amortization schedule to yearly view by summing
 * principal and interest components for each year
 * 
 * @param {Array<AmortizationPeriod>} monthlySchedule - Monthly amortization schedule
 * @returns {Array<YearlyAmortizationPeriod>} Yearly aggregated schedule
 * 
 * @typedef {Object} YearlyAmortizationPeriod
 * @property {number} year - Year number (1-indexed)
 * @property {number} totalPrincipal - Sum of principal components for all months in year (rounded to 2 decimals)
 * @property {number} totalInterest - Sum of interest components for all months in year (rounded to 2 decimals)
 * @property {number} totalPayment - Sum of EMI payments for all months in year (rounded to 2 decimals)
 * @property {number} outstandingPrincipal - Outstanding balance at end of year (rounded to 2 decimals)
 * 
 * @example
 * const monthlySchedule = generateAmortizationSchedule(100000, 10, 24, emi);
 * const yearlySchedule = aggregateToYearly(monthlySchedule);
 * // Returns array of 2 years with aggregated data
 */
export function aggregateToYearly(monthlySchedule) {
  const yearlySchedule = [];
  const totalMonths = monthlySchedule.length;
  const totalYears = Math.ceil(totalMonths / 12);
  
  for (let year = 1; year <= totalYears; year++) {
    const startMonth = (year - 1) * 12;
    const endMonth = Math.min(year * 12, totalMonths);
    const monthsInYear = monthlySchedule.slice(startMonth, endMonth);
    
    const totalPrincipal = monthsInYear.reduce((sum, m) => sum + m.principalComponent, 0);
    const totalInterest = monthsInYear.reduce((sum, m) => sum + m.interestComponent, 0);
    const totalPayment = monthsInYear.reduce((sum, m) => sum + m.emi, 0);
    const outstandingPrincipal = monthsInYear[monthsInYear.length - 1].outstandingPrincipal;
    
    yearlySchedule.push({
      year,
      totalPrincipal: Math.round(totalPrincipal * 100) / 100,
      totalInterest: Math.round(totalInterest * 100) / 100,
      totalPayment: Math.round(totalPayment * 100) / 100,
      outstandingPrincipal: Math.round(outstandingPrincipal * 100) / 100
    });
  }
  
  return yearlySchedule;
}

/**
 * Performs complete loan calculation including EMI, totals, and amortization schedule
 * This is the main orchestration function that combines all calculation utilities
 * 
 * @param {LoanParams} params - Loan parameters
 * @returns {CalculationResults} Complete calculation results
 * 
 * @typedef {Object} LoanParams
 * @property {number} principal - Principal amount (must be > 0)
 * @property {number} annualRate - Annual interest rate in percentage (must be 0.01-100)
 * @property {number} tenureMonths - Loan tenure in months (must be > 0)
 * 
 * @typedef {Object} CalculationResults
 * @property {number} emi - Monthly EMI amount (rounded to 2 decimals)
 * @property {number} totalPayable - Total amount payable over loan tenure (rounded to 2 decimals)
 * @property {number} totalInterest - Total interest payable (rounded to 2 decimals)
 * @property {number} principal - Original principal amount
 * @property {number} annualRate - Original annual interest rate
 * @property {number} tenureMonths - Original tenure in months
 * @property {Array<AmortizationPeriod>} schedule - Monthly amortization schedule
 * 
 * @example
 * const results = calculateFullResults({
 *   principal: 100000,
 *   annualRate: 10,
 *   tenureMonths: 12
 * });
 * // Returns: { emi: 8791.59, totalPayable: 105499.08, totalInterest: 5499.08, ... }
 */
export function calculateFullResults(params) {
  const { principal, annualRate, tenureMonths } = params;
  
  const emi = calculateEMI(principal, annualRate, tenureMonths);
  const totalPayable = Math.round(emi * tenureMonths * 100) / 100;
  const totalInterest = Math.round((totalPayable - principal) * 100) / 100;
  const schedule = generateAmortizationSchedule(principal, annualRate, tenureMonths, emi);
  
  return {
    emi,
    totalPayable,
    totalInterest,
    principal,
    annualRate,
    tenureMonths,
    schedule
  };
}
