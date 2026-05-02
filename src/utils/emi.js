/**
 * Calculates the Equated Monthly Instalment (EMI) using the standard
 * reducing-balance formula:
 *
 *   EMI = P × r × (1 + r)^n / ((1 + r)^n − 1)
 *
 * where r = annualRate / 12 / 100 (monthly interest rate as a decimal).
 *
 * @param {number} P          - Principal loan amount
 * @param {number} annualRate - Annual interest rate in percent (e.g. 12 for 12%)
 * @param {number} n          - Tenure in months (positive integer)
 * @returns {number|null}     - EMI rounded to 2 decimal places, or null for invalid inputs
 *
 * Requirements: 7.3, 20.1, 20.2, 20.3, 20.4, 20.5, 20.6
 */
export function calculateEmi(P, annualRate, n) {
  // Return null for any zero or negative input (Requirement 20.6)
  if (P <= 0 || annualRate <= 0 || n <= 0) {
    return null;
  }

  const r = annualRate / 12 / 100;
  const onePlusRtoN = Math.pow(1 + r, n);
  const emi = (P * r * onePlusRtoN) / (onePlusRtoN - 1);

  // Round to 2 decimal places (Requirement 20.5)
  return Math.round(emi * 100) / 100;
}
