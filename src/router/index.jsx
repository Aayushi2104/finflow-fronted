/**
 * Router — full route tree for the FinFlow SPA.
 *
 * Route structure:
 *   Public routes (under PublicLayout):
 *     /              → LandingPage
 *     /login         → LoginPage
 *     /signup        → SignupPage
 *     /products      → ProductsPage (public)
 *
 *   Applicant-only routes (ProtectedRoute requiredRole="APPLICANT" > AppLayout):
 *     /dashboard             → DashboardPage
 *     /apply                 → ApplyPage
 *     /apply/:id             → EditApplicationPage
 *     /applications/:id      → ApplicationDetailPage
 *
 *   Admin-only routes (AdminRoute > AppLayout):
 *     /admin/dashboard           → AdminDashboardPage
 *     /admin/applications/:id    → AdminApplicationDetailPage
 *     /admin/documents           → AdminDocumentsPage
 *     /admin/users               → AdminUsersPage
 *     /admin/reports             → AdminReportsPage
 *
 *   Catch-all: * → <Navigate to="/" replace />
 *
 * Requirements: 1.1, 2.1, 3.1, 5.1, 5.2, 5.3, 6.1, 8.1, 9.1, 10.1, 11.1,
 *               13.1, 14.1, 15.1, 16.1, 17.1
 */

import { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// Layout components
import PublicLayout from '../components/layout/PublicLayout';
import AppLayout from '../components/layout/AppLayout';

// Route guards
import ProtectedRoute from './ProtectedRoute';
import AdminRoute from './AdminRoute';

// Public pages
const LandingPage = lazy(() => import('../pages/public/LandingPage'));
const LoginPage = lazy(() => import('../pages/public/LoginPage'));
const SignupPage = lazy(() => import('../pages/public/SignupPage'));
const EMICalculatorPage = lazy(() => import('../pages/public/EMICalculatorPage'));

// Applicant pages (ProductsPage is also accessible publicly via PublicLayout)
const ProductsPage = lazy(() => import('../pages/applicant/ProductsPage'));
const DashboardPage = lazy(() => import('../pages/applicant/DashboardPage'));
const ApplyPage = lazy(() => import('../pages/applicant/ApplyPage'));
const EditApplicationPage = lazy(() => import('../pages/applicant/EditApplicationPage'));
const ApplicationDetailPage = lazy(() => import('../pages/applicant/ApplicationDetailPage'));

// Admin pages
const AdminDashboardPage = lazy(() => import('../pages/admin/AdminDashboardPage'));
const AdminApplicationDetailPage = lazy(() => import('../pages/admin/AdminApplicationDetailPage'));
const AdminDocumentsPage = lazy(() => import('../pages/admin/AdminDocumentsPage'));
const AdminUsersPage = lazy(() => import('../pages/admin/AdminUsersPage'));
const AdminReportsPage = lazy(() => import('../pages/admin/AdminReportsPage'));

export default function AppRouter() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Suspense fallback={<div className="flex h-screen items-center justify-center bg-gray-50"><div className="h-8 w-8 animate-spin rounded-full border-4 border-accent-500 border-t-transparent"></div></div>}>
        <Routes>
          {/* ── Public routes ── */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/products" element={<ProductsPage />} />
          </Route>

          {/* ── Applicant-only routes ── */}
          <Route element={<ProtectedRoute requiredRole="APPLICANT" />}>
            <Route element={<AppLayout />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/apply" element={<ApplyPage />} />
              <Route path="/apply/:id" element={<EditApplicationPage />} />
              <Route path="/applications/:id" element={<ApplicationDetailPage />} />
              <Route path="/emi-calculator" element={<EMICalculatorPage />} />
            </Route>
          </Route>

          {/* ── Admin-only routes ── */}
          <Route element={<AdminRoute />}>
            <Route element={<AppLayout />}>
              <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
              <Route path="/admin/applications/:id" element={<AdminApplicationDetailPage />} />
              <Route path="/admin/documents" element={<AdminDocumentsPage />} />
              <Route path="/admin/users" element={<AdminUsersPage />} />
              <Route path="/admin/reports" element={<AdminReportsPage />} />
            </Route>
          </Route>

          {/* ── Catch-all ── */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
