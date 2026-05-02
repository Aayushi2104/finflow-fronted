/**
 * ProtectedRoute — route guard component.
 *
 * - Reads selectUser from Redux store
 * - If unauthenticated → <Navigate to="/login" replace />
 * - If authenticated as APPLICANT and requiredRole="ADMIN" → <Navigate to="/dashboard" replace />
 * - If authenticated as ADMIN and requiredRole="APPLICANT" → <Navigate to="/admin/dashboard" replace />
 * - Otherwise → <Outlet />
 *
 * Accepts optional `requiredRole` prop ('APPLICANT' | 'ADMIN').
 * Evaluated on every render (every route change) — satisfies Requirement 5.4.
 *
 * Requirements: 5.1, 5.2, 5.3, 5.4
 */

import { Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectUser } from '../store/slices/authSlice';

export default function ProtectedRoute({ requiredRole }) {
  const user = useSelector(selectUser);

  // Not authenticated → redirect to login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // APPLICANT trying to access ADMIN-only routes
  if (requiredRole === 'ADMIN' && user.role === 'APPLICANT') {
    return <Navigate to="/dashboard" replace />;
  }

  // ADMIN trying to access APPLICANT-only routes
  if (requiredRole === 'APPLICANT' && user.role === 'ADMIN') {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return <Outlet />;
}
