/**
 * PublicLayout — minimal shell for public pages (/, /login, /signup, /products).
 *
 * Shows the FinFlow logo/brand name and nav links:
 *   - Unauthenticated: Login + Signup links
 *   - Authenticated: Dashboard link (role-appropriate)
 *
 * Requirements: 1.4, 1.5, 4.5
 */

import { Link, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectUser } from '../../store/slices/authSlice';
import FinFlowLogo from '../shared/FinFlowLogo.jsx';

export default function PublicLayout() {
  const user = useSelector(selectUser);
  const isAuthenticated = user !== null;
  const dashboardPath = user?.role === 'ADMIN' ? '/admin/dashboard' : '/dashboard';

  return (
    <div className="min-h-screen bg-primary-50 flex flex-col">
      {/* Public header */}
      <header className="bg-primary-900 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Brand */}
            <Link to="/">
              <FinFlowLogo size={34} showText={true} dark={true} />
            </Link>

            {/* Nav links */}
            <nav className="flex items-center gap-4">
              <Link
                to="/products"
                className="text-primary-100 hover:text-white text-sm font-medium transition-colors"
              >
                Products
              </Link>

              {isAuthenticated ? (
                <Link
                  to={dashboardPath}
                  className="inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-accent-500 hover:bg-accent-600 rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-400 min-h-[44px]"
                >
                  Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="text-primary-100 hover:text-white text-sm font-medium transition-colors min-h-[44px] inline-flex items-center"
                  >
                    Login
                  </Link>
                  <Link
                    to="/signup"
                    className="inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-accent-500 hover:bg-accent-600 rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-400 min-h-[44px]"
                  >
                    Sign Up
                  </Link>
                </>
              )}
            </nav>
          </div>
        </div>
      </header>

      {/* Page content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-primary-900 border-t border-primary-700 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-primary-300">
          © {new Date().getFullYear()} FinFlow. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
