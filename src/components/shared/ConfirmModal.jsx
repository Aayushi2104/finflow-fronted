/**
 * ConfirmModal — accessible confirmation dialog.
 *
 * Props:
 *   isOpen    {boolean}   Whether the modal is visible
 *   title     {string}    Modal heading
 *   message   {string}    Body text
 *   confirmLabel {string} Text for the confirm button (default: "Confirm")
 *   cancelLabel  {string} Text for the cancel button (default: "Cancel")
 *   variant   {'danger'|'success'|'primary'} Button colour (default: 'primary')
 *   onConfirm {function} Called when user confirms
 *   onCancel  {function} Called when user cancels or closes
 */
export default function ConfirmModal({
  isOpen,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'primary',
  onConfirm,
  onCancel,
}) {
  if (!isOpen) return null;

  const confirmColors = {
    danger:  'bg-red-600 hover:bg-red-700 focus-visible:ring-red-500',
    success: 'bg-green-600 hover:bg-green-700 focus-visible:ring-green-500',
    primary: 'bg-blue-600 hover:bg-blue-700 focus-visible:ring-blue-500',
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onCancel}
        aria-hidden="true"
      />

      {/* Modal panel */}
      <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        {/* Close button */}
        <button
          type="button"
          onClick={onCancel}
          className="absolute right-4 top-4 text-gray-400 hover:text-gray-600 transition-colors"
          aria-label="Close"
        >
          ✕
        </button>

        {/* Icon */}
        <div className="mb-4 flex justify-center">
          <span className="text-4xl">
            {variant === 'danger' ? '⚠️' : variant === 'success' ? '✅' : '❓'}
          </span>
        </div>

        {/* Title */}
        <h2
          id="modal-title"
          className="mb-2 text-center text-lg font-bold text-gray-900"
        >
          {title}
        </h2>

        {/* Message */}
        <p className="mb-6 text-center text-sm text-gray-600">{message}</p>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-400"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`flex-1 rounded-lg px-4 py-2.5 text-sm font-medium text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${confirmColors[variant] ?? confirmColors.primary}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
