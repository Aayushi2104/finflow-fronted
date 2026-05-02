import { formatCurrency } from '../../../utils/formatters';
import PaymentBreakdownChart from './PaymentBreakdownChart';

/**
 * EMISummary — displays calculated results and payment breakdown chart.
 *
 * This component shows four summary cards with key loan metrics and integrates
 * the PaymentBreakdownChart to visualize the payment composition.
 *
 * Props:
 *   emi            {number} Required. Monthly EMI amount
 *   totalPayable   {number} Required. Total amount payable
 *   totalInterest  {number} Required. Total interest payable
 *   principal      {number} Required. Original loan amount
 *
 * Features:
 *   - Four summary cards with formatted currency values
 *   - Recharts pie chart showing principal vs interest breakdown
 *   - Percentage calculations for each component
 *   - Responsive grid layout (stacks on mobile, grid on desktop)
 *   - Thousand separators and two decimal places for all currency values
 *
 * Accessibility:
 *   - Proper labels and ARIA attributes
 *   - Semantic HTML structure
 *   - Color contrast compliance
 *
 * Requirements: 1.2, 1.4, 1.5, 5.1, 5.2, 5.3, 5.4, 9.1, 9.2, 9.3, 9.4, 9.5, 10.1
 */

function SummaryCard({ label, value, highlight = false }) {
  return (
    <div
      className={[
        'rounded-lg border p-4 sm:p-6 min-w-0 overflow-hidden',
        highlight
          ? 'border-primary-500 bg-primary-50'
          : 'border-gray-200 bg-white',
      ].join(' ')}
    >
      <p className="text-sm font-medium text-gray-600 mb-2 truncate">{label}</p>
      <p
        className={[
          'text-lg sm:text-xl lg:text-2xl font-bold break-all leading-tight',
          highlight ? 'text-primary-700' : 'text-gray-900',
        ].join(' ')}
      >
        {value}
      </p>
    </div>
  );
}

export default function EMISummary({ emi, totalPayable, totalInterest, principal }) {
  return (
    <div className="space-y-6">
      {/* Summary Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <SummaryCard
          label="Monthly EMI"
          value={formatCurrency(emi)}
          highlight={true}
        />
        <SummaryCard
          label="Total Amount Payable"
          value={formatCurrency(totalPayable)}
        />
        <SummaryCard
          label="Total Interest Payable"
          value={formatCurrency(totalInterest)}
        />
        <SummaryCard
          label="Loan Amount"
          value={formatCurrency(principal)}
        />
      </div>

      {/* Payment Breakdown Chart */}
      <div className="bg-white rounded-lg border border-gray-200 p-4 sm:p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Payment Breakdown
        </h3>
        <PaymentBreakdownChart
          principal={principal}
          totalInterest={totalInterest}
        />
      </div>
    </div>
  );
}
