import { useNavigate } from 'react-router-dom';
import { Link } from 'react-router-dom';
import { useMyApplications } from '../../hooks/useApplications.js';
import ApplicationCard from '../../components/features/ApplicationCard.jsx';
import Button from '../../components/shared/Button.jsx';
import Spinner from '../../components/shared/Spinner.jsx';
import ErrorMessage from '../../components/shared/ErrorMessage.jsx';

/**
 * DashboardPage — shows the authenticated applicant's loan applications with summary stats.
 *
 * Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 6.7
 */

function StatCard({ label, value, color }) {
  const colorMap = {
    blue:   'bg-blue-50 border-blue-200 text-blue-700',
    yellow: 'bg-yellow-50 border-yellow-200 text-yellow-700',
    green:  'bg-green-50 border-green-200 text-green-700',
    red:    'bg-red-50 border-red-200 text-red-700',
    gray:   'bg-gray-50 border-gray-200 text-gray-700',
  };
  return (
    <div className={`rounded-xl border p-4 shadow-sm ${colorMap[color] ?? colorMap.gray}`}>
      <p className="text-xs font-medium uppercase tracking-wide opacity-70">{label}</p>
      <p className="text-2xl font-bold mt-1">{value}</p>
    </div>
  );
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const { data: applications, isLoading, isError, error, refetch } = useMyApplications();

  // Compute stats
  const stats = applications
    ? {
        total:      applications.length,
        pending:    applications.filter(a => ['SUBMITTED', 'DOCS_PENDING', 'DOCS_VERIFIED', 'UNDER_REVIEW'].includes(a.status)).length,
        approved:   applications.filter(a => a.status === 'APPROVED').length,
        rejected:   applications.filter(a => a.status === 'REJECTED').length,
      }
    : null;

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      {/* Header row */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">My Applications</h1>
        <div className="flex items-center gap-2">
          <Button
            onClick={() => navigate('/emi-calculator')}
            className="border-indigo-100 bg-indigo-50/50 text-indigo-700 hover:bg-indigo-50 hover:border-indigo-200 transition-all shadow-sm"
          >
            EMI Calculator
          </Button>
          <Button variant="accent" onClick={() => navigate('/apply')}>
            + New Application
          </Button>
        </div>
      </div>

      {/* Stats cards */}
      {stats && (
        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatCard label="Total"    value={stats.total}    color="blue"   />
          <StatCard label="Pending"  value={stats.pending}  color="yellow" />
          <StatCard label="Approved" value={stats.approved} color="green"  />
          <StatCard label="Rejected" value={stats.rejected} color="red"    />
        </div>
      )}

      {/* Loading state */}
      {isLoading && (
        <div className="flex items-center justify-center py-16">
          <Spinner size="lg" />
        </div>
      )}

      {/* Error state */}
      {isError && !isLoading && (
        <ErrorMessage
          message={error?.message ?? 'Failed to load applications.'}
          onRetry={refetch}
        />
      )}

      {/* Empty state */}
      {!isLoading && !isError && (!applications || applications.length === 0) && (
        <div className="flex flex-col items-center gap-4 rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 py-16 text-center">
          <p className="text-gray-500 font-medium">No loan applications yet.</p>
          <p className="text-sm text-gray-400">Start your loan journey today!</p>
          <Link
            to="/apply"
            className="mt-1 inline-flex items-center gap-1 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
          >
            + Apply for a Loan
          </Link>
        </div>
      )}

      {/* Application list */}
      {!isLoading && !isError && applications && applications.length > 0 && (
        <ul className="flex flex-col gap-4" aria-label="Your loan applications">
          {applications.map((application) => (
            <li key={application.id}>
              <ApplicationCard
                application={application}
                onClick={() => navigate(`/applications/${application.id}`)}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
