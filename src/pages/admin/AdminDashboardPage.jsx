import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdminApplications } from '../../hooks/useAdmin.js';
import { formatCurrency, formatDate } from '../../utils/formatters.js';
import StatusBadge from '../../components/shared/StatusBadge.jsx';
import Table from '../../components/shared/Table.jsx';
import Spinner from '../../components/shared/Spinner.jsx';
import ErrorMessage from '../../components/shared/ErrorMessage.jsx';

/**
 * AdminDashboardPage — lists all loan applications with status filter, sort, search and pagination.
 *
 * Requirements: 13.1–13.7
 */

const PAGE_SIZE = 5;

const APPLICATION_STATUSES = [
  'ALL',
  'DRAFT',
  'SUBMITTED',
  'DOCS_PENDING',
  'DOCS_VERIFIED',
  'UNDER_REVIEW',
  'APPROVED',
  'REJECTED',
  'CLOSED',
];

const COLUMNS = [
  {
    key: 'fullName',
    header: 'Applicant Name',
  },
  {
    key: 'loanAmount',
    header: 'Loan Amount',
    sortable: true,
    render: (value) => formatCurrency(value),
  },
  {
    key: 'loanPurpose',
    header: 'Loan Purpose',
  },
  {
    key: 'status',
    header: 'Status',
    render: (value) => <StatusBadge status={value} size="sm" />,
  },
  {
    key: 'submittedAt',
    header: 'Submitted On',
    sortable: true,
    render: (value) => formatDate(value),
  },
];

export default function AdminDashboardPage() {
  const navigate = useNavigate();

  const [statusFilter, setStatusFilter] = useState('ALL');
  const [sortKey, setSortKey] = useState('submittedAt');
  const [sortDir, setSortDir] = useState('desc');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const { data: applications, isLoading, isError, error, refetch } = useAdminApplications();

  // Compute admin stats
  const stats = useMemo(() => {
    if (!applications) return null;
    return {
      total: applications.length,
      pending: applications.filter((a) =>
        ['SUBMITTED', 'DOCS_PENDING', 'DOCS_VERIFIED', 'UNDER_REVIEW'].includes(a.status)
      ).length,
      approved: applications.filter((a) => a.status === 'APPROVED').length,
      rejected: applications.filter((a) => a.status === 'REJECTED').length,
    };
  }, [applications]);

  // Filter then sort (full list, before pagination)
  const filteredSorted = useMemo(() => {
    if (!applications) return [];

    let filtered =
      statusFilter === 'ALL'
        ? applications
        : applications.filter((app) => app.status === statusFilter);

    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (app) =>
          app.fullName?.toLowerCase().includes(q) ||
          app.applicantEmail?.toLowerCase().includes(q) ||
          app.loanPurpose?.toLowerCase().includes(q)
      );
    }

    const sorted = [...filtered].sort((a, b) => {
      let aVal = a[sortKey];
      let bVal = b[sortKey];

      if (sortKey === 'submittedAt') {
        aVal = aVal ? new Date(aVal).getTime() : 0;
        bVal = bVal ? new Date(bVal).getTime() : 0;
      } else if (sortKey === 'loanAmount') {
        aVal = aVal != null ? Number(aVal) : 0;
        bVal = bVal != null ? Number(bVal) : 0;
      } else {
        aVal = String(aVal ?? '');
        bVal = String(bVal ?? '');
        return sortDir === 'asc'
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal);
      }

      return sortDir === 'asc' ? aVal - bVal : bVal - aVal;
    });

    return sorted;
  }, [applications, statusFilter, sortKey, sortDir, searchQuery]);

  // Pagination
  const totalPages = Math.max(1, Math.ceil(filteredSorted.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const pageData = filteredSorted.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  // Reset page when filters/search/sort change
  function resetPage() { setCurrentPage(1); }

  function handleSort(key) {
    if (key === sortKey) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir(key === 'submittedAt' ? 'desc' : 'asc');
    }
    resetPage();
  }

  function handleRowClick(row) {
    navigate(`/admin/applications/${row.id}`);
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Spinner size="lg" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-8">
        <ErrorMessage
          message={error?.message ?? 'Failed to load applications.'}
          onRetry={refetch}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      {/* Page header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">
          {applications?.length ?? 0} total application{applications?.length !== 1 ? 's' : ''}
        </p>
      </div>

      {/* Stats cards */}
      {stats && (
        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: 'Total',     value: stats.total,    color: 'blue'   },
            { label: 'Pending',   value: stats.pending,  color: 'yellow' },
            { label: 'Approved',  value: stats.approved, color: 'green'  },
            { label: 'Rejected',  value: stats.rejected, color: 'red'    },
          ].map(({ label, value, color }) => {
            const colorMap = {
              blue:   'bg-blue-50 border-blue-200 text-blue-700',
              yellow: 'bg-yellow-50 border-yellow-200 text-yellow-700',
              green:  'bg-green-50 border-green-200 text-green-700',
              red:    'bg-red-50 border-red-200 text-red-700',
            };
            return (
              <div key={label} className={`rounded-xl border p-4 shadow-sm ${colorMap[color]}`}>
                <p className="text-xs font-medium uppercase tracking-wide opacity-70">{label}</p>
                <p className="text-2xl font-bold mt-1">{value}</p>
              </div>
            );
          })}
        </div>
      )}

      {/* Search + Filter + Sort controls */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px]">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M17 11A6 6 0 115 11a6 6 0 0112 0z" />
            </svg>
          </span>
          <input
            type="text"
            placeholder="Search by name, email or purpose..."
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); resetPage(); }}
            className="w-full rounded-md border border-gray-300 bg-white pl-9 pr-3 py-2 text-sm text-gray-700 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 min-h-[44px] sm:min-h-0"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => { setSearchQuery(''); resetPage(); }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs"
            >
              ✕
            </button>
          )}
        </div>

        {/* Status filter */}
        <div className="flex items-center gap-2">
          <label htmlFor="status-filter" className="text-sm font-medium text-gray-700">
            Filter by status:
          </label>
          <select
            id="status-filter"
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); resetPage(); }}
            className="min-h-[44px] rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 sm:min-h-0"
          >
            {APPLICATION_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s === 'ALL' ? 'All Statuses' : s}
              </option>
            ))}
          </select>
        </div>

        {/* Sort controls */}
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-700">Sort by:</span>
          <div className="flex gap-1">
            {[
              { key: 'submittedAt', label: 'Date' },
              { key: 'loanAmount', label: 'Amount' },
            ].map(({ key, label }) => (
              <button
                key={key}
                type="button"
                onClick={() => handleSort(key)}
                className={[
                  'min-h-[44px] rounded-md border px-3 py-1.5 text-sm font-medium transition-colors sm:min-h-0',
                  sortKey === key
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-300 bg-white text-gray-600 hover:bg-gray-50',
                ].join(' ')}
              >
                {label}
                {sortKey === key && (
                  <span className="ml-1">{sortDir === 'asc' ? '↑' : '↓'}</span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Search result count */}
      {searchQuery && (
        <p className="mb-2 text-sm text-gray-500">
          {filteredSorted.length} result{filteredSorted.length !== 1 ? 's' : ''} for &quot;{searchQuery}&quot;
        </p>
      )}

      {/* Applications table */}
      <div className="rounded-lg border border-gray-200 bg-white shadow-sm">
        <Table
          columns={COLUMNS}
          data={pageData}
          onRowClick={handleRowClick}
          emptyMessage={
            searchQuery
              ? `No applications matching "${searchQuery}".`
              : statusFilter === 'ALL'
              ? 'No applications found.'
              : `No applications with status "${statusFilter}".`
          }
          onSort={handleSort}
          sortKey={sortKey}
          sortDir={sortDir}
        />
      </div>

      {/* Pagination controls */}
      {filteredSorted.length > 0 && (
        <div className="mt-4 flex items-center justify-between">
          <p className="text-sm text-gray-500">
            Showing{' '}
            <span className="font-medium text-gray-700">
              {(safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, filteredSorted.length)}
            </span>{' '}
            of{' '}
            <span className="font-medium text-gray-700">{filteredSorted.length}</span>{' '}
            application{filteredSorted.length !== 1 ? 's' : ''}
          </p>

          <div className="flex items-center gap-1">
            {/* Previous */}
            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={safePage === 1}
              className="rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              ← Prev
            </button>

            {/* Page numbers */}
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                type="button"
                onClick={() => setCurrentPage(page)}
                className={[
                  'rounded-md border px-3 py-1.5 text-sm font-medium transition-colors',
                  page === safePage
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-300 bg-white text-gray-600 hover:bg-gray-50',
                ].join(' ')}
              >
                {page}
              </button>
            ))}

            {/* Next */}
            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage === totalPages}
              className="rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Next →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

