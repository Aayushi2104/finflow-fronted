import { formatCurrency, formatTenure } from '../../../utils/formatters';
import Button from '../../shared/Button';

/**
 * ScenarioComparison — compare multiple loan scenarios side-by-side.
 *
 * This component displays a comparison table for up to 3 saved loan scenarios,
 * allowing users to save the current scenario and remove saved ones. It highlights
 * the scenario with the lowest total interest.
 *
 * Props:
 *   scenarios        {Array}    Required. Array of saved scenarios (max 3)
 *   currentScenario  {Object}   Optional. Current calculation results
 *   onSave           {function} Required. Callback to save current scenario
 *   onRemove         {function} Required. Callback to remove a scenario by index
 *
 * Features:
 *   - Comparison table with all key metrics
 *   - Save button (disabled when 3 scenarios saved)
 *   - Remove button for each scenario
 *   - Highlight scenario with lowest total interest
 *   - Responsive layout (stacks on mobile, table on desktop)
 *
 * Accessibility:
 *   - Proper ARIA labels
 *   - Keyboard accessible buttons
 *   - Clear visual indicators
 *
 * Requirements: 6.1, 6.2, 6.3, 6.4, 6.6, 10.1, 10.2
 */
export default function ScenarioComparison({
  scenarios,
  currentScenario,
  onSave,
  onRemove,
}) {
  // Find the scenario with the lowest total interest
  const lowestInterestIndex =
    scenarios.length > 0
      ? scenarios.reduce(
          (minIdx, scenario, idx, arr) =>
            scenario.totalInterest < arr[minIdx].totalInterest ? idx : minIdx,
          0
        )
      : -1;

  const canSave = scenarios.length < 3 && currentScenario;

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4 sm:p-6">
      {/* Header with Save Button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h3 className="text-lg font-semibold text-gray-900">
          Scenario Comparison
        </h3>
        <Button
          variant="primary"
          size="md"
          onClick={onSave}
          disabled={!canSave}
          aria-label="Save current scenario for comparison"
        >
          Save Scenario
        </Button>
      </div>

      {/* Empty State */}
      {scenarios.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <p className="text-sm">No saved scenarios yet.</p>
          <p className="text-sm mt-2">
            Calculate a loan and click "Save Scenario" to compare different options.
          </p>
        </div>
      )}

      {/* Comparison Table */}
      {scenarios.length > 0 && (
        <div className="overflow-x-auto -mx-4 sm:mx-0">
          <div className="inline-block min-w-full align-middle">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th
                    scope="col"
                    className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Metric
                  </th>
                  {scenarios.map((scenario, index) => (
                    <th
                      key={scenario.id}
                      scope="col"
                      className={[
                        'px-4 py-3 text-right text-xs font-medium uppercase tracking-wider',
                        index === lowestInterestIndex
                          ? 'bg-green-50 text-green-700'
                          : 'text-gray-500',
                      ].join(' ')}
                    >
                      Scenario {index + 1}
                      {index === lowestInterestIndex && (
                        <span className="ml-1" aria-label="Best option">
                          ⭐
                        </span>
                      )}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {/* Principal Amount */}
                <tr>
                  <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                    Principal Amount
                  </td>
                  {scenarios.map((scenario, index) => (
                    <td
                      key={scenario.id}
                      className={[
                        'px-4 py-3 whitespace-nowrap text-sm text-gray-900 text-right',
                        index === lowestInterestIndex ? 'bg-green-50' : '',
                      ].join(' ')}
                    >
                      {formatCurrency(scenario.principal)}
                    </td>
                  ))}
                </tr>

                {/* Interest Rate */}
                <tr>
                  <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                    Interest Rate
                  </td>
                  {scenarios.map((scenario, index) => (
                    <td
                      key={scenario.id}
                      className={[
                        'px-4 py-3 whitespace-nowrap text-sm text-gray-900 text-right',
                        index === lowestInterestIndex ? 'bg-green-50' : '',
                      ].join(' ')}
                    >
                      {scenario.annualRate}%
                    </td>
                  ))}
                </tr>

                {/* Tenure */}
                <tr>
                  <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                    Tenure
                  </td>
                  {scenarios.map((scenario, index) => (
                    <td
                      key={scenario.id}
                      className={[
                        'px-4 py-3 whitespace-nowrap text-sm text-gray-900 text-right',
                        index === lowestInterestIndex ? 'bg-green-50' : '',
                      ].join(' ')}
                    >
                      {formatTenure(scenario.tenureMonths)}
                    </td>
                  ))}
                </tr>

                {/* Monthly EMI */}
                <tr>
                  <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                    Monthly EMI
                  </td>
                  {scenarios.map((scenario, index) => (
                    <td
                      key={scenario.id}
                      className={[
                        'px-4 py-3 whitespace-nowrap text-sm text-gray-900 text-right',
                        index === lowestInterestIndex ? 'bg-green-50' : '',
                      ].join(' ')}
                    >
                      {formatCurrency(scenario.emi)}
                    </td>
                  ))}
                </tr>

                {/* Total Payable */}
                <tr>
                  <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                    Total Payable
                  </td>
                  {scenarios.map((scenario, index) => (
                    <td
                      key={scenario.id}
                      className={[
                        'px-4 py-3 whitespace-nowrap text-sm text-gray-900 text-right',
                        index === lowestInterestIndex ? 'bg-green-50' : '',
                      ].join(' ')}
                    >
                      {formatCurrency(scenario.totalPayable)}
                    </td>
                  ))}
                </tr>

                {/* Total Interest */}
                <tr>
                  <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                    Total Interest
                  </td>
                  {scenarios.map((scenario, index) => (
                    <td
                      key={scenario.id}
                      className={[
                        'px-4 py-3 whitespace-nowrap text-sm text-gray-900 text-right font-semibold',
                        index === lowestInterestIndex
                          ? 'bg-green-50 text-green-700'
                          : '',
                      ].join(' ')}
                    >
                      {formatCurrency(scenario.totalInterest)}
                    </td>
                  ))}
                </tr>

                {/* Remove Buttons */}
                <tr>
                  <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                    Actions
                  </td>
                  {scenarios.map((scenario, index) => (
                    <td
                      key={scenario.id}
                      className={[
                        'px-4 py-3 whitespace-nowrap text-sm text-right',
                        index === lowestInterestIndex ? 'bg-green-50' : '',
                      ].join(' ')}
                    >
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => onRemove(index)}
                        aria-label={`Remove scenario ${index + 1}`}
                      >
                        Remove
                      </Button>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Info Text */}
      {scenarios.length > 0 && (
        <div className="mt-4 text-sm text-gray-500">
          {scenarios.length === 3 ? (
            <p>Maximum 3 scenarios saved. Remove one to save another.</p>
          ) : (
            <p>
              You can save up to {3 - scenarios.length} more scenario
              {3 - scenarios.length !== 1 ? 's' : ''}.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
