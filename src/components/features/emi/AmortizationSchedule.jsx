import { formatCurrency } from '../../../utils/formatters';
import Button from '../../shared/Button';

/**
 * AmortizationSchedule — displays period-by-period payment breakdown.
 *
 * This component shows a detailed table of the amortization schedule with
 * toggleable monthly/yearly views. The table is responsive with horizontal
 * scroll on mobile devices.
 *
 * Props:
 *   schedule       {Array}    Required. Array of payment periods (monthly or yearly)
 *   view           {string}   Required. Current view mode ('monthly' | 'yearly')
 *   onViewChange   {function} Required. Callback when view toggle is clicked
 *
 * Features:
 *   - View toggle button (Monthly/Yearly) at the top
 *   - Responsive table with horizontal scroll on mobile
 *   - Formatted currency values with thousand separators
 *   - Sticky header for better UX on long schedules
 *   - Proper table semantics for accessibility
 *
 * Accessibility:
 *   - Proper table structure: thead, tbody, th with scope="col"
 *   - Keyboard navigation support
 *   - ARIA labels for view toggle
 *
 * Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 4.1, 4.2, 4.6, 7.4, 9.5, 10.1, 10.2
 */
export default function AmortizationSchedule({ schedule, view, onViewChange }) {
  const isMonthly = view === 'monthly';

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4 sm:p-6">
      {/* Header with View Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h3 className="text-lg font-semibold text-gray-900">
          Amortization Schedule
        </h3>
        <div className="flex gap-2">
          <Button
            variant={isMonthly ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => onViewChange('monthly')}
            aria-pressed={isMonthly}
          >
            Monthly
          </Button>
          <Button
            variant={!isMonthly ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => onViewChange('yearly')}
            aria-pressed={!isMonthly}
          >
            Yearly
          </Button>
        </div>
      </div>

      {/* Responsive Table Container */}
      <div className="overflow-x-auto -mx-4 sm:mx-0">
        <div className="inline-block min-w-full align-middle">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50 sticky top-0">
              <tr>
                <th
                  scope="col"
                  className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  {isMonthly ? 'Month' : 'Year'}
                </th>
                {isMonthly ? (
                  <>
                    <th
                      scope="col"
                      className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      EMI
                    </th>
                    <th
                      scope="col"
                      className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Principal
                    </th>
                    <th
                      scope="col"
                      className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Interest
                    </th>
                    <th
                      scope="col"
                      className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Outstanding
                    </th>
                  </>
                ) : (
                  <>
                    <th
                      scope="col"
                      className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Total Payment
                    </th>
                    <th
                      scope="col"
                      className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Principal
                    </th>
                    <th
                      scope="col"
                      className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Interest
                    </th>
                    <th
                      scope="col"
                      className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Outstanding
                    </th>
                  </>
                )}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {isMonthly
                ? schedule.map((period) => (
                    <tr key={period.periodNumber} className="hover:bg-gray-50">
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                        {period.periodNumber}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 text-right">
                        {formatCurrency(period.emi)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 text-right">
                        {formatCurrency(period.principalComponent)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 text-right">
                        {formatCurrency(period.interestComponent)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 text-right">
                        {formatCurrency(period.outstandingPrincipal)}
                      </td>
                    </tr>
                  ))
                : schedule.map((period) => (
                    <tr key={period.year} className="hover:bg-gray-50">
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                        {period.year}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 text-right">
                        {formatCurrency(period.totalPayment)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 text-right">
                        {formatCurrency(period.totalPrincipal)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 text-right">
                        {formatCurrency(period.totalInterest)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 text-right">
                        {formatCurrency(period.outstandingPrincipal)}
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Schedule Summary */}
      <div className="mt-4 text-sm text-gray-500">
        Showing {schedule.length} {isMonthly ? 'months' : 'years'}
      </div>
    </div>
  );
}
