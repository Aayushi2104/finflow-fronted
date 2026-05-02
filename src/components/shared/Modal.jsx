/**
 * Modal — accessible modal dialog with backdrop.
 *
 * Props:
 *   isOpen    {boolean}        Required. Controls visibility.
 *   onClose   {function}       Required. Called on backdrop click or Escape key.
 *   title     {string}         Optional. Displayed in the modal header.
 *   children  {React.ReactNode} Modal body content.
 *   className {string}         Optional. Extra classes applied to the modal panel.
 */

import { useEffect, useRef } from 'react';

const TITLE_ID = 'modal-title';

export default function Modal({ isOpen, onClose, title, children, className = '' }) {
  const panelRef = useRef(null);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        onClose();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Focus the modal panel when it opens (basic focus trap)
  useEffect(() => {
    if (isOpen && panelRef.current) {
      panelRef.current.focus();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    /* Fixed full-screen backdrop */
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
      aria-hidden="true"
    >
      {/* Modal panel — stop propagation so clicks inside don't close the modal */}
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? TITLE_ID : undefined}
        tabIndex={-1}
        className={[
          'relative w-full max-w-lg rounded-lg bg-white shadow-xl focus:outline-none',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        onClick={(e) => e.stopPropagation()}
        aria-hidden={undefined}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          {title ? (
            <h2 id={TITLE_ID} className="text-lg font-semibold text-gray-900">
              {title}
            </h2>
          ) : (
            <span />
          )}

          {/* Close button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-md p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <span aria-hidden="true" className="block text-xl leading-none">
              ×
            </span>
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-4">{children}</div>
      </div>
    </div>
  );
}
