/**
 * StatusBadge — renders an ApplicationStatus or DocumentStatus value
 * as a colour-coded pill/badge.
 *
 * Props:
 *   status  {string}          One of ApplicationStatus | DocumentStatus values
 *   size    {'sm'|'md'}       Optional. Defaults to 'md'.
 */

const STATUS_CLASSES = {
  DRAFT:        'bg-gray-100 text-gray-700',
  SUBMITTED:    'bg-blue-100 text-blue-700',
  DOCS_PENDING: 'bg-amber-100 text-amber-700',
  DOCS_VERIFIED:'bg-cyan-100 text-cyan-700',
  UNDER_REVIEW: 'bg-purple-100 text-purple-700',
  APPROVED:     'bg-green-100 text-green-700',
  VERIFIED:     'bg-green-100 text-green-700',
  REJECTED:     'bg-red-100 text-red-700',
  CLOSED:       'bg-slate-100 text-slate-700',
  PENDING:      'bg-yellow-100 text-yellow-700',
};

const SIZE_CLASSES = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-3 py-1 text-sm',
};

export default function StatusBadge({ status, size = 'md' }) {
  const colourClasses = STATUS_CLASSES[status] ?? 'bg-gray-100 text-gray-700';
  const sizeClasses   = SIZE_CLASSES[size] ?? SIZE_CLASSES.md;

  return (
    <span
      className={`inline-flex items-center rounded-full font-medium ${colourClasses} ${sizeClasses}`}
    >
      {status}
    </span>
  );
}
