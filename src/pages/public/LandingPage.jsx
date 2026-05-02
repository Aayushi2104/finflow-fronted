/**
 * LandingPage — public landing page with Deep Teal + Coral theme.
 * Requirements: 1.1, 1.2, 1.3, 1.4, 1.5
 */

import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useProducts } from '../../hooks/useAuth';
import { selectIsAuthenticated, selectRole } from '../../store/slices/authSlice';
import ErrorMessage from '../../components/shared/ErrorMessage';
import Spinner from '../../components/shared/Spinner';
import { formatCurrency, formatTenure } from '../../utils/formatters';

export default function LandingPage() {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const role            = useSelector(selectRole);
  const dashboardPath   = role === 'ADMIN' ? '/admin/dashboard' : '/dashboard';

  const { data: products, isLoading, isError, error, refetch } = useProducts();

  return (
    <div className="min-h-screen bg-primary-50">

      {/* ── Hero ── */}
      <section
        className="relative overflow-hidden py-20 sm:py-28"
        style={{ background: 'linear-gradient(135deg, #0d9488 0%, #134e4a 100%)' }}
      >
        {/* Decorative blobs */}
        <div className="absolute -top-20 -right-20 h-72 w-72 rounded-full bg-white opacity-5" />
        <div className="absolute -bottom-16 -left-16 h-56 w-56 rounded-full bg-white opacity-5" />

        <div className="relative max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight leading-tight">
            Smart Loans for Every Need
          </h1>
          <p className="mt-5 text-lg sm:text-xl text-primary-100 max-w-xl mx-auto leading-relaxed">
            Explore our flexible loan products and apply in minutes.
            Transparent rates, fast approvals.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            {isAuthenticated ? (
              <Link
                to={dashboardPath}
                className="inline-flex items-center justify-center px-8 py-3.5 text-base font-bold text-white bg-accent-500 hover:bg-accent-600 rounded-xl shadow-lg shadow-accent-900/30 transition-all hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-400 min-h-[48px]"
              >
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/signup"
                  className="inline-flex items-center justify-center px-8 py-3.5 text-base font-bold text-white bg-accent-500 hover:bg-accent-600 rounded-xl shadow-lg shadow-accent-900/30 transition-all hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-400 min-h-[48px]"
                >
                  Get Started Free
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center px-8 py-3.5 text-base font-semibold text-white border-2 border-white/40 hover:border-white hover:bg-white/10 rounded-xl transition-all min-h-[48px]"
                >
                  Sign In
                </Link>
              </>
            )}
          </div>


          <div className="mt-10 flex flex-wrap items-center justify-center gap-6 text-primary-200 text-sm">
            <span className="flex items-center gap-1.5">
              <svg className="w-4 h-4 text-accent-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
              No hidden fees
            </span>
            <span className="flex items-center gap-1.5">
              <svg className="w-4 h-4 text-accent-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
              Instant approval
            </span>
            <span className="flex items-center gap-1.5">
              <svg className="w-4 h-4 text-accent-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
              100% secure
            </span>
          </div>
        </div>
      </section>

      {/* ── Products ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <div className="text-center mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold text-primary-900">Our Loan Products</h2>
          <p className="mt-2 text-gray-500 text-sm">Choose the plan that fits your needs</p>
        </div>

        {isLoading && (
          <div className="flex justify-center py-12"><Spinner size="lg" /></div>
        )}

        {isError && (
          <div className="max-w-lg mx-auto">
            <ErrorMessage message={error?.message ?? 'Failed to load loan products.'} onRetry={refetch} />
          </div>
        )}

        {!isLoading && !isError && products && (
          !Array.isArray(products) || products.length === 0 ? (
            <p className="text-center text-gray-500 py-12">No loan products available at this time.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-8 max-w-5xl mx-auto">
              {products.map((product, index) => (
                <ProductCard key={product.id} product={product} index={index} />
              ))}
            </div>
          )
        )}
      </section>

      {/* ── CTA bottom ── */}
      {!isAuthenticated && (
        <section style={{ background: 'linear-gradient(135deg, #0d9488 0%, #134e4a 100%)' }} className="py-14">
          <div className="max-w-2xl mx-auto px-4 text-center">
            <h2 className="text-2xl sm:text-3xl font-bold text-white">Ready to apply?</h2>
            <p className="mt-2 text-primary-100">Create an account and start your loan journey today.</p>
            <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/signup"
                className="inline-flex items-center justify-center px-8 py-3.5 text-base font-bold text-white bg-accent-500 hover:bg-accent-600 rounded-xl shadow-lg transition-all hover:scale-105 min-h-[48px]"
              >
                Create Account
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center justify-center px-6 py-3 text-sm font-medium text-primary-100 hover:text-white transition-colors min-h-[44px]"
              >
                Already have an account? Sign in
              </Link>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

// Icon map for loan product types
function ProductIcon({ name }) {
  const n = name?.toLowerCase() ?? '';
  if (n.includes('home'))     return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-6 w-6"><path strokeLinecap="round" strokeLinejoin="round" d="M3 12l9-9 9 9M5 10v9a1 1 0 001 1h4v-5h4v5h4a1 1 0 001-1v-9" /></svg>;
  if (n.includes('personal')) return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-6 w-6"><path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>;
  if (n.includes('car') || n.includes('vehicle')) return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-6 w-6"><path strokeLinecap="round" strokeLinejoin="round" d="M9 17a2 2 0 11-4 0 2 2 0 014 0zm10 0a2 2 0 11-4 0 2 2 0 014 0zM3 10l2-5h14l2 5M3 10h18v5H3z" /></svg>;
  if (n.includes('education') || n.includes('study')) return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-6 w-6"><path strokeLinecap="round" strokeLinejoin="round" d="M12 14l9-5-9-5-9 5 9 5zm0 0v6m-4-3.5l4 2 4-2" /></svg>;
  if (n.includes('business')) return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-6 w-6"><path strokeLinecap="round" strokeLinejoin="round" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>;
  // default
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-6 w-6"><path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
}

const ICON_COLORS = [
  { bg: 'bg-teal-50',   text: 'text-teal-600'   },
  { bg: 'bg-purple-50', text: 'text-purple-600'  },
  { bg: 'bg-blue-50',   text: 'text-blue-600'    },
  { bg: 'bg-orange-50', text: 'text-orange-600'  },
  { bg: 'bg-green-50',  text: 'text-green-600'   },
];

const BUTTON_COLORS = [
  'bg-teal-700 hover:bg-teal-800',    // Home Loan
  'bg-accent-500 hover:bg-accent-600', // Personal Loan
  'bg-teal-700 hover:bg-teal-800',    // Business Loan - same as Home
  'bg-accent-500 hover:bg-accent-600',
  'bg-accent-500 hover:bg-accent-600',
];

const RATE_COLORS = [
  'bg-teal-50 text-teal-700',
  'bg-orange-50 text-orange-600',
  'bg-teal-50 text-teal-700',
  'bg-orange-50 text-orange-600',
  'bg-orange-50 text-orange-600',
];

function ProductCard({ product, index = 0 }) {
  const iconColor  = ICON_COLORS[index % ICON_COLORS.length];
  const btnColor   = BUTTON_COLORS[index % BUTTON_COLORS.length];
  const rateColor  = RATE_COLORS[index % RATE_COLORS.length];

  // Access authentication state for role-based redirect
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const role = useSelector(selectRole);

  // Compute whether to show the apply button
  const shouldShowApplyButton = !isAuthenticated || role !== 'ADMIN';

  // Compute redirect path based on authentication state and role
  let applyPath = '/signup'; // Default for unauthenticated users
  if (isAuthenticated) {
    if (role === 'APPLICANT') {
      applyPath = '/apply';
    } else if (role === 'ADMIN') {
      applyPath = '/admin/dashboard';
    }
    // Fallback to /signup for any unexpected cases (already set as default)
  }

  return (
    <article className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow duration-200 p-5 flex flex-col gap-4">

      {/* Header — icon + name + description */}
      <div className="flex items-start gap-3">
        <div className={`flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-xl ${iconColor.bg} ${iconColor.text}`}>
          <ProductIcon name={product.productName} />
        </div>
        <div>
          <h3 className="text-base font-bold text-gray-900 leading-tight">{product.productName}</h3>
          {product.description && (
            <p className="text-sm text-gray-400 mt-0.5 leading-snug">{product.description}</p>
          )}
        </div>
      </div>

      {/* Amount + Tenure grid */}
      <div className="grid grid-cols-2 gap-2">
        {[
          { label: 'Min amount',  value: formatCurrency(product.minAmount) },
          { label: 'Max amount',  value: formatCurrency(product.maxAmount) },
          { label: 'Min tenure',  value: formatTenure(product.minTenureMonths) },
          { label: 'Max tenure',  value: formatTenure(product.maxTenureMonths) },
        ].map(({ label, value }) => (
          <div key={label} className="bg-gray-50 rounded-xl px-3 py-2.5">
            <p className="text-xs text-gray-400">{label}</p>
            <p className="text-sm font-bold text-gray-800 mt-0.5">{value}</p>
          </div>
        ))}
      </div>

      {/* Interest rate */}
      <div className="flex items-center justify-between">
        <span className="text-sm text-gray-500">Interest rate</span>
        <span className={`text-sm font-bold px-3 py-1 rounded-full ${rateColor}`}>
          {product.interestRate}% p.a.
        </span>
      </div>

      {/* Eligibility */}
      {product.eligibility && (
        <p className="text-xs text-gray-400 border-t border-gray-100 pt-3">{product.eligibility}</p>
      )}

      {/* Apply button */}
      {shouldShowApplyButton && (
        <Link
          to={applyPath}
          className={`mt-auto inline-flex items-center justify-center w-full py-3 text-sm font-bold text-white rounded-xl transition-colors ${btnColor}`}
        >
          Apply now
        </Link>
      )}
    </article>
  );
}
