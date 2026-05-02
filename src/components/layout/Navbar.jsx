/**
 * Navbar — authenticated navigation bar with Deep Teal + Coral theme.
 * Requirements: 4.2, 4.5, 19.2
 */

import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { clearUser, selectUser } from '../../store/slices/authSlice';
import FinFlowLogo from '../shared/FinFlowLogo.jsx';

export default function Navbar() {
  const dispatch  = useDispatch();
  const navigate  = useNavigate();
  const location  = useLocation();
  const user      = useSelector(selectUser);
  const [menuOpen, setMenuOpen] = useState(false);

  function handleLogout() {
    dispatch(clearUser());
    navigate('/login', { replace: true });
  }

  const isAdmin = user?.role === 'ADMIN';
  const dashboardPath = isAdmin ? '/admin/dashboard' : '/dashboard';

  const navLinks = isAdmin
    ? [
        { to: '/admin/dashboard', label: 'Dashboard' },
        { to: '/admin/documents', label: 'Documents' },
        { to: '/admin/users',     label: 'Users'     },
        { to: '/admin/reports',   label: 'Reports'   },
      ]
    : [
        { to: '/dashboard', label: 'Dashboard' },
        { to: '/products',  label: 'Products'  },
        { to: '/apply',     label: 'Apply'     },
      ];

  const isActive = (to) => location.pathname === to || location.pathname.startsWith(to + '/');

  return (
    <nav className="bg-primary-900 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Brand */}
          <Link to={dashboardPath} className="flex items-center">
            <FinFlowLogo size={36} showText={true} dark={true} />
          </Link>

          {/* Desktop nav links */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={[
                  'px-4 py-2 rounded-md text-sm font-medium transition-colors',
                  isActive(link.to)
                    ? 'bg-primary-700 text-white'
                    : 'text-primary-100 hover:bg-primary-800 hover:text-white',
                ].join(' ')}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Desktop user info + logout */}
          <div className="hidden md:flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-semibold text-white">{user?.fullName}</p>
              <p className="text-xs text-primary-300 uppercase tracking-wide">{user?.role}</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-accent-500 hover:bg-accent-600 active:bg-accent-700 rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-400 focus-visible:ring-offset-2 focus-visible:ring-offset-primary-900 min-h-[44px]"
            >
              Logout
            </button>
          </div>

          {/* Mobile hamburger */}
          <button
            type="button"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center p-2 rounded-md text-primary-200 hover:text-white hover:bg-primary-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-white min-h-[44px] min-w-[44px]"
          >
            {menuOpen ? (
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div id="mobile-menu" className="md:hidden border-t border-primary-700 bg-primary-900">
          <div className="px-4 py-3 border-b border-primary-700">
            <p className="text-sm font-semibold text-white">{user?.fullName}</p>
            <p className="text-xs text-primary-300 uppercase tracking-wide">{user?.role}</p>
          </div>
          <div className="px-2 py-2 space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMenuOpen(false)}
                className={[
                  'block px-3 py-3 rounded-md text-sm font-medium min-h-[44px] flex items-center transition-colors',
                  isActive(link.to)
                    ? 'bg-primary-700 text-white'
                    : 'text-primary-100 hover:bg-primary-800 hover:text-white',
                ].join(' ')}
              >
                {link.label}
              </Link>
            ))}
          </div>
          <div className="px-4 py-3 border-t border-primary-700">
            <button
              type="button"
              onClick={handleLogout}
              className="w-full inline-flex items-center justify-center px-4 py-3 text-sm font-semibold text-white bg-accent-500 hover:bg-accent-600 rounded-lg transition-colors focus:outline-none min-h-[44px]"
            >
              Logout
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}
