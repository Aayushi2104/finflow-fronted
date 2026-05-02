import { useId, forwardRef } from 'react';

/**
 * Input — reusable input component with label, hint, and error support.
 *
 * Props:
 *   label    {string}   Required. Displayed above the input.
 *   error    {string}   Optional. Displayed below the input in red; marks input as invalid.
 *   hint     {string}   Optional. Displayed below the label in gray.
 *   id       {string}   Optional. Auto-generated via useId if not provided.
 *   ...rest  All standard HTML input attributes.
 *
 * Security: all user-supplied values are rendered as text content — never via
 * innerHTML or dangerouslySetInnerHTML.
 */
const Input = forwardRef(({
  label,
  error,
  hint,
  id: idProp,
  className = '',
  ...rest
}, ref) => {
  const generatedId = useId();
  const id = idProp ?? generatedId;
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;

  // Build aria-describedby from whichever helper texts are present
  const describedBy = [hint ? hintId : null, error ? errorId : null]
    .filter(Boolean)
    .join(' ') || undefined;

  return (
    <div className="flex flex-col gap-1">
      {/* Label — associated with input via htmlFor */}
      <label
        htmlFor={id}
        className="text-sm font-medium text-gray-700"
      >
        {label}
      </label>

      {/* Hint text */}
      {hint && (
        <p id={hintId} className="text-xs text-gray-500">
          {hint}
        </p>
      )}

      {/* Native input */}
      <input
        id={id}
        aria-describedby={describedBy}
        aria-invalid={error ? true : undefined}
        className={[
          // Base styles
          'block w-full rounded-md border px-3 py-2 text-sm text-gray-900',
          'placeholder:text-gray-400',
          // Minimum touch target on mobile; relax on sm+ screens
          'min-h-[44px] sm:min-h-0',
          // Focus ring
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1',
          // Normal vs error border/ring
          error
            ? 'border-red-500 focus-visible:ring-red-500'
            : 'border-gray-300 focus-visible:ring-blue-500',
          // Disabled state
          'disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-gray-50',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        {...rest}
        ref={ref}
      />

      {/* Error message */}
      {error && (
        <p id={errorId} role="alert" className="text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
});

Input.displayName = 'Input';

export default Input;
