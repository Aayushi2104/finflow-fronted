import { useState, useEffect, useId } from 'react';

/**
 * TenureInput — specialized input for loan tenure with unit conversion (months ↔ years).
 *
 * This component allows users to enter tenure in either months or years, with a toggle
 * button to switch between units. Internally, the value is always stored and passed to
 * the parent as months, ensuring consistency in calculations.
 *
 * Props:
 *   value      {number}   Required. Tenure value in months (internal representation).
 *   onChange   {function} Required. Callback with value in months: (months: number) => void.
 *   error      {string}   Optional. Validation error message displayed below the input.
 *   label      {string}   Optional. Label text. Defaults to "Loan Tenure".
 *   id         {string}   Optional. Auto-generated via useId if not provided.
 *   disabled   {boolean}  Optional. Disables the input and toggle button.
 *
 * Behavior:
 *   - When unit is 'months', displayValue = value (in months)
 *   - When unit is 'years', displayValue = value / 12 (converted to years)
 *   - When user switches units, displayValue is converted to maintain the same duration
 *   - onChange always passes the value in months to the parent
 *
 * Accessibility:
 *   - Input has associated label via htmlFor
 *   - Error messages announced via role="alert"
 *   - Unit toggle button has descriptive aria-label
 *   - Minimum 44px touch targets on mobile devices
 *
 * Requirements: 8.1, 8.2, 8.3, 8.4, 8.5
 */
export default function TenureInput({
  value,
  onChange,
  error,
  label = 'Loan Tenure',
  id: idProp,
  disabled = false,
}) {
  const generatedId = useId();
  const id = idProp ?? generatedId;
  const errorId = `${id}-error`;

  // Internal state for display unit ('months' | 'years')
  const [unit, setUnit] = useState('months');

  // Calculate display value based on current unit
  const getDisplayValue = (valueInMonths, currentUnit) => {
    if (currentUnit === 'years') {
      // Convert months to years for display
      return valueInMonths / 12;
    }
    return valueInMonths;
  };

  // Display value in the current unit
  const displayValue = getDisplayValue(value, unit);

  // Handle input change
  const handleInputChange = (e) => {
    const inputValue = e.target.value;
    
    // Allow empty input
    if (inputValue === '') {
      onChange(0);
      return;
    }

    const numericValue = parseFloat(inputValue);
    
    // Validate numeric input
    if (isNaN(numericValue)) {
      return;
    }

    // Convert to months before passing to parent
    const valueInMonths = unit === 'years' ? numericValue * 12 : numericValue;
    onChange(valueInMonths);
  };

  // Handle unit toggle
  const handleUnitToggle = () => {
    setUnit((prevUnit) => (prevUnit === 'months' ? 'years' : 'months'));
    // Note: The display value will automatically update via getDisplayValue
    // The internal value (in months) remains unchanged
  };

  return (
    <div className="flex flex-col gap-1">
      {/* Label */}
      <label htmlFor={id} className="text-sm font-medium text-gray-700">
        {label}
      </label>

      {/* Input with unit toggle button */}
      <div className="flex gap-2">
        {/* Tenure input */}
        <input
          id={id}
          type="number"
          value={displayValue || ''}
          onChange={handleInputChange}
          disabled={disabled}
          aria-describedby={error ? errorId : undefined}
          aria-invalid={error ? true : undefined}
          placeholder={`Enter tenure in ${unit}`}
          min="0"
          step={unit === 'years' ? '0.5' : '1'}
          className={[
            // Base styles
            'block w-full rounded-md border px-3 py-2 text-sm text-gray-900',
            'placeholder:text-gray-400',
            // Minimum touch target on mobile
            'min-h-[44px] sm:min-h-0',
            // Focus ring
            'focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1',
            // Hide number spinner
            'hide-spinner',
            // Normal vs error border/ring
            error
              ? 'border-red-500 focus-visible:ring-red-500'
              : 'border-gray-300 focus-visible:ring-blue-500',
            // Disabled state
            'disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-gray-50',
          ]
            .filter(Boolean)
            .join(' ')}
        />

        {/* Unit select dropdown */}
        <select
          value={unit}
          onChange={(e) => setUnit(e.target.value)}
          disabled={disabled}
          aria-label={`Select tenure unit`}
          className={[
            // Layout
            'inline-flex items-center justify-center rounded-md pl-3 pr-8 py-2',
            'text-sm font-medium appearance-none bg-no-repeat bg-[right_0.5rem_center] bg-[length:1em_1em]',
            'bg-[url("data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%27http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%27%20fill%3D%27none%27%20viewBox%3D%270%200%2020%2020%27%3E%3Cpath%20stroke%3D%27%236B7280%27%20stroke-linecap%3D%27round%27%20stroke-linejoin%3D%27round%27%20stroke-width%3D%271.5%27%20d%3D%27m6%208%204%204%204-4%27%2F%3E%3C%2Fsvg%3E")]',
            'min-w-[100px] flex-shrink-0',
            // Minimum touch target on mobile
            'min-h-[44px] sm:min-h-0',
            // Colors
            'bg-white hover:bg-gray-50 active:bg-gray-100',
            'text-gray-700 border border-gray-300',
            // Focus ring
            'focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-blue-500',
            // Transitions
            'transition-colors duration-150',
            // Disabled state
            'disabled:opacity-50 disabled:cursor-not-allowed',
          ]
            .filter(Boolean)
            .join(' ')}
        >
          <option value="months">Months</option>
          <option value="years">Years</option>
        </select>
      </div>

      {/* Error message */}
      {error && (
        <p id={errorId} role="alert" className="text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
