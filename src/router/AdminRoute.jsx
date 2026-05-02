/**
 * AdminRoute — thin wrapper around ProtectedRoute for ADMIN-only routes.
 *
 * Requirements: 5.2, 5.3
 */

import ProtectedRoute from './ProtectedRoute';

export default function AdminRoute() {
  return <ProtectedRoute requiredRole="ADMIN" />;
}
