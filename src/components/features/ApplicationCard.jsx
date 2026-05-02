import StatusBadge from '../shared/StatusBadge.jsx';
import { formatCurrency, formatDate, formatTenure } from '../../utils/formatters.js';

/**
 * ApplicationCard — summary card for a loan application.
 *
 * Props:
 *   application  {object}      Required. Shape: { id, loanAmount, tenureMonths, loanPurpose, status, submittedAt, createdAt }
 *   onClick      {() => void}  Optional. Called when the card is clicked.
 *
 * Requirements: 6.3, 6.4
 */
export default function ApplicationCard({ application, onClick }) {
  const {
    loanAmount,
    tenureMonths,
    loanPurpose,
    status,
    submittedAt,
    createdAt,
  } = application;

  const displayDate = submittedAt || createdAt;

  return (
    <article
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      aria-label={`Loan application for ${loanPurpose}, ${formatCurrency(loanAmount)}`}
      className={[
        'rounded-lg border border-gray-200 bg-white p-4 shadow-sm',
        'flex flex-col gap-3',
        onClick
          ? 'cursor-pointer transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2'
          : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {/* Top row: amount + status badge */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
            Loan Amount
          </p>
          <p className="text-xl font-bold text-gray-900">
            {formatCurrency(loanAmount)}
          </p>
        </div>
        <StatusBadge status={status} />
      </div>

      {/* Details row */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
        <div>
          <span className="text-gray-500">Purpose: </span>
          <span className="font-medium text-gray-800">{loanPurpose || '—'}</span>
        </div>
        <div>
          <span className="text-gray-500">Tenure: </span>
          <span className="font-medium text-gray-800">{formatTenure(tenureMonths)}</span>
        </div>
      </div>

      {/* Footer: submission date */}
      <div className="border-t border-gray-100 pt-2 text-xs text-gray-400">
        {submittedAt
          ? `Submitted on ${formatDate(submittedAt)}`
          : `Created on ${formatDate(createdAt)}`}
      </div>
    </article>
  );
}
