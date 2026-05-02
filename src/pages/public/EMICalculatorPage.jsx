import { useState } from 'react';
import { calculateFullResults, aggregateToYearly } from '../../utils/emiCalculations';
import EMICalculatorForm from '../../components/features/emi/EMICalculatorForm';
import EMISummary from '../../components/features/emi/EMISummary';
import AmortizationSchedule from '../../components/features/emi/AmortizationSchedule';
import ScenarioComparison from '../../components/features/emi/ScenarioComparison';

/**
 * EMICalculatorPage — main page component for the EMI calculator feature.
 *
 * This page orchestrates the entire EMI calculator functionality, including:
 * - Input form for loan parameters
 * - Calculation results display with summary cards and charts
 * - Amortization schedule with monthly/yearly views
 * - Scenario comparison for up to 3 saved scenarios
 *
 * State Management:
 *   - loanParams: Current loan parameters from the form
 *   - calculationResults: Calculated EMI, totals, and amortization schedule
 *   - scheduleView: Current view mode ('monthly' | 'yearly')
 *   - savedScenarios: Array of saved loan scenarios (max 3)
 *
 * Features:
 *   - Real-time EMI calculation
 *   - Toggle between monthly and yearly amortization views
 *   - Save and compare up to 3 loan scenarios
 *   - Responsive layout for all screen sizes
 *   - Accessible with keyboard navigation and screen reader support
 *
 * Requirements: 1.3, 1.6, 3.6, 3.7, 3.8, 4.6, 6.1, 6.2, 6.3, 6.4, 6.5, 9.6, 10.1, 10.2, 10.6
 */
export default function EMICalculatorPage() {
  const [calculationResults, setCalculationResults] = useState(null);
  const [scheduleView, setScheduleView] = useState('monthly');
  const [savedScenarios, setSavedScenarios] = useState([]);

  /**
   * Handles form submission and calculates EMI with full results
   */
  const handleCalculate = (params) => {
    const results = calculateFullResults(params);
    setCalculationResults(results);
    // Reset to monthly view on new calculation
    setScheduleView('monthly');
  };

  /**
   * Handles saving the current calculation as a scenario
   */
  const handleSaveScenario = () => {
    if (!calculationResults || savedScenarios.length >= 3) {
      return;
    }

    const scenario = {
      id: `scenario-${Date.now()}`,
      principal: calculationResults.principal,
      annualRate: calculationResults.annualRate,
      tenureMonths: calculationResults.tenureMonths,
      emi: calculationResults.emi,
      totalPayable: calculationResults.totalPayable,
      totalInterest: calculationResults.totalInterest,
      savedAt: new Date(),
    };

    setSavedScenarios([...savedScenarios, scenario]);
  };

  /**
   * Handles removing a saved scenario by index
   */
  const handleRemoveScenario = (index) => {
    setSavedScenarios(savedScenarios.filter((_, i) => i !== index));
  };

  /**
   * Handles toggling between monthly and yearly views
   */
  const handleViewToggle = (view) => {
    setScheduleView(view);
  };

  // Prepare schedule data based on current view
  const scheduleData =
    calculationResults && scheduleView === 'yearly'
      ? aggregateToYearly(calculationResults.schedule)
      : calculationResults?.schedule || [];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-3xl font-bold text-gray-900">EMI Calculator</h1>
          <p className="mt-2 text-gray-600">
            Calculate your Equated Monthly Installment and view detailed amortization schedules
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Input Form */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg border border-gray-200 p-6 sticky top-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">
                Loan Details
              </h2>
              <EMICalculatorForm onCalculate={handleCalculate} />
            </div>
          </div>

          {/* Right Column: Results */}
          <div className="lg:col-span-2 space-y-8">
            {/* Results Display */}
            {calculationResults ? (
              <>
                {/* Summary Cards and Chart */}
                <section aria-labelledby="summary-heading">
                  <h2 id="summary-heading" className="sr-only">
                    Calculation Summary
                  </h2>
                  <EMISummary
                    emi={calculationResults.emi}
                    totalPayable={calculationResults.totalPayable}
                    totalInterest={calculationResults.totalInterest}
                    principal={calculationResults.principal}
                  />
                </section>

                {/* Amortization Schedule */}
                <section aria-labelledby="schedule-heading">
                  <h2 id="schedule-heading" className="sr-only">
                    Amortization Schedule
                  </h2>
                  <AmortizationSchedule
                    schedule={scheduleData}
                    view={scheduleView}
                    onViewChange={handleViewToggle}
                  />
                </section>

                {/* Scenario Comparison */}
                <section aria-labelledby="comparison-heading">
                  <h2 id="comparison-heading" className="sr-only">
                    Scenario Comparison
                  </h2>
                  <ScenarioComparison
                    scenarios={savedScenarios}
                    currentScenario={calculationResults}
                    onSave={handleSaveScenario}
                    onRemove={handleRemoveScenario}
                  />
                </section>
              </>
            ) : (
              /* Empty State */
              <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
                <div className="max-w-md mx-auto">
                  <svg
                    className="mx-auto h-12 w-12 text-gray-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"
                    />
                  </svg>
                  <h3 className="mt-4 text-lg font-medium text-gray-900">
                    No calculation yet
                  </h3>
                  <p className="mt-2 text-sm text-gray-500">
                    Enter your loan details and click "Calculate EMI" to see your results
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
