import { useEffect } from 'react';
import { calculateEmi } from '../../utils/emi.js';
import { formatCurrency } from '../../utils/formatters.js';

/**
 * EmiCalculator — computes and displays the monthly EMI for given loan parameters.
 *
 * Props:
 *   principal     {number}            Loan principal amount
 *   annualRate    {number}            Annual interest rate in percent (e.g. 12 for 12%)
 *   tenureMonths  {number}            Tenure in months
 *   onChange      {(emi) => void}     Optional. Called with computed EMI (number) or null on invalid inputs.
 *
 * Requirements: 7.3, 7.4, 20.1, 20.2, 20.5, 20.6
 */
export default function EmiCalculator({ principal, annualRate, tenureMonths, onChange }) {
  const emi = calculateEmi(principal, annualRate, tenureMonths);

  // Notify parent whenever the computed EMI changes
  useEffect(() => {
    onChange?.(emi);
  }, [emi, onChange]);

  const hasValidInputs =
    principal > 0 && annualRate > 0 && tenureMonths > 0;

  return (
    <div className="rounded-md border border-blue-100 bg-blue-50 px-4 py-3">
      <p className="text-xs font-medium uppercase tracking-wide text-blue-600 mb-1">
        Estimated Monthly EMI
      </p>

      {hasValidInputs && emi !== null ? (
        <>
          <p className="text-2xl font-bold text-blue-800">
            {formatCurrency(emi)}
          </p>
          <p className="mt-1 text-xs text-blue-500">
            per month for {tenureMonths} {tenureMonths === 1 ? 'month' : 'months'} at {annualRate}% p.a.
          </p>
        </>
      ) : (
        <p className="text-2xl font-bold text-gray-400">
          ₹0.00
        </p>
      )}
    </div>
  );

}
