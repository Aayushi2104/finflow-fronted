import { useState, useMemo } from 'react';
import { useAdminUsers, useUpdateUser } from '../../hooks/useAdmin.js';
import { formatDate } from '../../utils/formatters.js';
import Spinner from '../../components/shared/Spinner.jsx';
import ErrorMessage from '../../components/shared/ErrorMessage.jsx';

/**
 * AdminUsersPage — user management with stats, search, role filter, and enable/disable controls.
 * Requirements: 16.1–16.7
 */

const AVATAR_COLORS = [
  'bg-teal-100 text-teal-700',
  'bg-purple-100 text-purple-700',
  'bg-blue-100 text-blue-700',
  'bg-orange-100 text-orange-700',
  'bg-pink-100 text-pink-700',
  'bg-green-100 text-green-700',
  'bg-yellow-100 text-yellow-700',
];

function getInitials(name) {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function UserAvatar({ name, index }) {
  const color = AVATAR_COLORS[index % AVATAR_COLORS.length];
  return (
    <div className={`flex-shrink-0 flex items-center justify-center h-10 w-10 rounded-full font-bold text-sm ${color}`}>
      {getInitials(name)}
    </div>
  );
}

function UserRow({ user, index }) {
  const [optimisticEnabled, setOptimisticEnabled] = useState(user.enabled);
  const [toggleError, setToggleError] = useState('');

  const updateUser = useUpdateUser({
    onSuccess: () => setToggleError(''),
    onError: (err) => {
      setOptimisticEnabled(user.enabled);
      setToggleError(err?.message ?? 'Failed to update user.');
    },
  });

  function handleToggle() {
    const newEnabled = !optimisticEnabled;
    setOptimisticEnabled(newEnabled);
    setToggleError('');
    updateUser.mutate({ id: user.id, body: { fullName: user.fullName, enabled: newEnabled } });
  }

  return (
    <div className="flex items-center justify-between gap-4 p-4 border-b border-gray-100 last:border-b-0 hover:bg-gray-50 transition-colors">
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <UserAvatar name={user.fullName} index={index} />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-gray-900 truncate">{user.fullName}</p>
          <p className="text-xs text-gray-400 truncate">{user.email}</p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${user.role === 'ADMIN' ? 'bg-yellow-100 text-yellow-700' : 'bg-purple-100 text-purple-700'}`}>
          {user.role}
        </span>

        <span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${optimisticEnabled ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
          <span className={`h-1.5 w-1.5 rounded-full ${optimisticEnabled ? 'bg-green-500' : 'bg-red-500'}`} />
          {optimisticEnabled ? 'Enabled' : 'Disabled'}
        </span>

        <span className="text-xs text-gray-400 hidden sm:block">{formatDate(user.createdAt)}</span>

        <button
          type="button"
          onClick={handleToggle}
          disabled={updateUser.isPending}
          className={`px-4 py-2 rounded-lg text-xs font-semibold border transition-colors min-h-[44px] sm:min-h-0 ${optimisticEnabled ? 'border-red-200 text-red-600 hover:bg-red-50' : 'border-green-200 text-green-600 hover:bg-green-50'} disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          {updateUser.isPending ? '...' : optimisticEnabled ? 'Disable' : 'Enable'}
        </button>
      </div>

      {toggleError && <p className="text-xs text-red-600 mt-1">{toggleError}</p>}
    </div>
  );
}

export default function AdminUsersPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  const { data: users, isLoading, isError, error, refetch } = useAdminUsers();

  const stats = users
    ? {
        total:    users.length,
        enabled:  users.filter(u => u.enabled).length,
        disabled: users.filter(u => !u.enabled).length,
      }
    : null;

  const filteredUsers = useMemo(() => {
    if (!users) return [];
    let result = users;

    if (roleFilter !== 'All') {
      result = result.filter(u => u.role === roleFilter.toUpperCase());
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(u =>
        u.fullName?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q)
      );
    }

    // Reverse list (Newest first)
    return [...result].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [users, roleFilter, searchQuery]);

  // Pagination logic
  const totalUsers = filteredUsers.length;
  const totalPages = Math.ceil(totalUsers / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedUsers = filteredUsers.slice(startIndex, startIndex + pageSize);

  // Reset to first page when filters change
  useMemo(() => {
    setCurrentPage(1);
  }, [searchQuery, roleFilter]);

  if (isLoading) {
    return <div className="flex items-center justify-center py-16"><Spinner size="lg" /></div>;
  }

  if (isError) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-8">
        <ErrorMessage message={error?.message ?? 'Failed to load users.'} onRetry={refetch} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">User management</h1>
        <p className="mt-1 text-sm text-gray-400">{users?.length ?? 0} registered users</p>
      </div>

      {/* Stats */}
      {stats && (
        <div className="mb-6 grid grid-cols-3 gap-3">
          {[
            { label: 'Total users', value: stats.total,    color: 'bg-gray-50 border-gray-200 text-gray-700'     },
            { label: 'Enabled',     value: stats.enabled,  color: 'bg-green-50 border-green-200 text-green-700'  },
            { label: 'Disabled',    value: stats.disabled, color: 'bg-red-50 border-red-200 text-red-700'        },
          ].map(({ label, value, color }) => (
            <div key={label} className={`rounded-xl border p-4 shadow-sm ${color}`}>
              <p className="text-2xl font-bold">{value}</p>
              <p className="text-xs font-medium uppercase tracking-wide opacity-70 mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Search + Role filter */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M17 11A6 6 0 115 11a6 6 0 0112 0z" />
            </svg>
          </span>
          <input
            type="text"
            placeholder="Search by name or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-white pl-9 pr-3 py-2.5 text-sm text-gray-700 shadow-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
          />
          {searchQuery && (
            <button type="button" onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">✕</button>
          )}
        </div>

        <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
          {['All', 'Applicant', 'Admin'].map((role) => (
            <button
              key={role}
              type="button"
              onClick={() => setRoleFilter(role)}
              className={`px-4 py-2 rounded-md text-xs font-semibold transition-colors ${roleFilter === role ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
              {role}
            </button>
          ))}
        </div>
      </div>

      {searchQuery && (
        <p className="mb-2 text-sm text-gray-500">{filteredUsers.length} result{filteredUsers.length !== 1 ? 's' : ''}</p>
      )}

      {/* Users list */}
      <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
        {/* Table header */}
        <div className="grid grid-cols-[1fr_auto_auto_auto_auto] gap-4 px-4 py-3 bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase tracking-wide">
          <span>User</span>
          <span className="hidden sm:block">Role</span>
          <span>Status</span>
          <span className="hidden sm:block">Registered on</span>
          <span>Action</span>
        </div>

        {/* User rows */}
        {paginatedUsers.length === 0 ? (
          <p className="py-12 text-center text-sm text-gray-400">
            {searchQuery ? `No users matching "${searchQuery}".` : 'No users found.'}
          </p>
        ) : (
          paginatedUsers.map((user, index) => <UserRow key={user.id} user={user} index={startIndex + index} />)
        )}
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="mt-6 flex items-center justify-between border-t border-gray-100 pt-6">
          <p className="text-sm text-gray-500">
            Showing <span className="font-medium">{startIndex + 1}</span> to{' '}
            <span className="font-medium">{Math.min(startIndex + pageSize, totalUsers)}</span> of{' '}
            <span className="font-medium">{totalUsers}</span> users
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="inline-flex items-center justify-center rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Previous
            </button>
            <div className="flex items-center gap-1">
              {[...Array(totalPages)].map((_, i) => {
                const page = i + 1;
                // Only show a limited number of page buttons if there are many pages
                if (totalPages > 7 && (page > 1 && page < totalPages && (page < currentPage - 1 || page > currentPage + 1))) {
                   if (page === currentPage - 2 || page === currentPage + 2) return <span key={page} className="px-1 text-gray-400">...</span>;
                   return null;
                }
                return (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`h-9 w-9 rounded-lg text-sm font-medium transition-colors ${currentPage === page ? 'bg-primary-600 text-white shadow-md' : 'text-gray-700 hover:bg-gray-100'}`}
                  >
                    {page}
                  </button>
                );
              })}
            </div>
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="inline-flex items-center justify-center rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
