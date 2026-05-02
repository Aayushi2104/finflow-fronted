/**
 * ErrorMessage — displays an error message with an optional retry button.
 *
 * Props:
 *   message   {string}    Required. The error message to display.
 *   onRetry   {function}  Optional. When provided, renders a "Try again" button.
 *   className {string}    Optional. Extra classes applied to the container.
 */

import Button from './Button.jsx';

export default function ErrorMessage({ message, onRetry, className = '' }) {
  return (
    <div
      role="alert"
      className={['flex flex-col items-center gap-3 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-red-700', className]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="flex items-center gap-2">
        {/* Warning icon */}
        <span aria-hidden="true" className="text-lg leading-none">⚠️</span>
        {/* Render as text content — never innerHTML */}
        <p className="text-sm font-medium">{message}</p>
      </div>

      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
