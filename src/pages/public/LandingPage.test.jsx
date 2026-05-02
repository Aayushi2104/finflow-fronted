/**
 * Bug Condition Exploration Test for Admin Apply Loan Redirect Fix
 * 
 * **Validates: Requirements 1.2, 1.3, 2.1, 2.2, 2.3**
 * 
 * CRITICAL: This test MUST FAIL on unfixed code - failure confirms the bug exists
 * 
 * Property 1: Bug Condition - Role-Based Apply Button Redirects
 * 
 * This test encodes the EXPECTED behavior:
 * - Unauthenticated users → /signup
 * - Authenticated APPLICANT users → /apply
 * - Authenticated ADMIN users → /admin/dashboard
 * 
 * When run on UNFIXED code, this test will FAIL for authenticated users,
 * proving the bug exists (they incorrectly redirect to /signup).
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import fc from 'fast-check';
import LandingPage from './LandingPage';
import authReducer from '../../store/slices/authSlice';

// Mock the useProducts hook to avoid API calls
import * as useAuthModule from '../../hooks/useAuth';
import { vi } from 'vitest';

vi.mock('../../hooks/useAuth', () => ({
  useProducts: vi.fn(),
}));

// Helper to create a Redux store with specific auth state
function createTestStore(authState) {
  return configureStore({
    reducer: {
      auth: authReducer,
    },
    preloadedState: {
      auth: authState,
    },
  });
}

// Helper to render LandingPage with Redux and Router
function renderLandingPage(authState, products = []) {
  const store = createTestStore(authState);
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  // Mock useProducts to return test data
  useAuthModule.useProducts.mockReturnValue({
    data: products,
    isLoading: false,
    isError: false,
    error: null,
    refetch: vi.fn(),
  });

  return render(
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <LandingPage />
        </BrowserRouter>
      </QueryClientProvider>
    </Provider>
  );
}

// Sample product for testing
const sampleProduct = {
  id: 1,
  productName: 'Personal Loan',
  description: 'Quick personal loans',
  minAmount: 10000,
  maxAmount: 500000,
  minTenureMonths: 6,
  maxTenureMonths: 60,
  interestRate: 10.5,
  eligibility: 'Salaried individuals',
};

describe('Property 1: Bug Condition - Role-Based Apply Button Redirects', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Scoped Property-Based Test: Bug Condition for Authenticated Users', () => {
    it('should redirect authenticated APPLICANT users to /apply (EXPECTED TO FAIL on unfixed code)', () => {
      // Scoped PBT: Generate authenticated APPLICANT users
      fc.assert(
        fc.property(
          fc.record({
            email: fc.emailAddress(),
            fullName: fc.string({ minLength: 3, maxLength: 50 }),
            token: fc.string({ minLength: 32, maxLength: 64 }),
          }),
          (userData) => {
            // Arrange: Create authenticated APPLICANT user
            const authState = {
              user: {
                ...userData,
                role: 'APPLICANT',
              },
            };

            // Act: Render LandingPage with authenticated APPLICANT
            renderLandingPage(authState, [sampleProduct]);

            // Assert: "Apply now" button should link to /apply (EXPECTED BEHAVIOR)
            const applyButtons = screen.getAllByText('Apply now');
            expect(applyButtons.length).toBeGreaterThan(0);

            // Get the first "Apply now" button's parent link
            const applyLink = applyButtons[0].closest('a');
            expect(applyLink).toBeTruthy();

            // EXPECTED BEHAVIOR: Should redirect to /apply
            // BUG CONDITION: Currently redirects to /signup (this assertion will FAIL on unfixed code)
            expect(applyLink.getAttribute('href')).toBe('/apply');
          }
        ),
        { numRuns: 10 } // Run 10 times with different user data
      );
    });

    it('should redirect authenticated ADMIN users to /admin/dashboard (EXPECTED TO FAIL on unfixed code)', () => {
      // Scoped PBT: Generate authenticated ADMIN users
      fc.assert(
        fc.property(
          fc.record({
            email: fc.emailAddress(),
            fullName: fc.string({ minLength: 3, maxLength: 50 }),
            token: fc.string({ minLength: 32, maxLength: 64 }),
          }),
          (userData) => {
            // Arrange: Create authenticated ADMIN user
            const authState = {
              user: {
                ...userData,
                role: 'ADMIN',
              },
            };

            // Act: Render LandingPage with authenticated ADMIN
            renderLandingPage(authState, [sampleProduct]);

            // Assert: "Apply now" button should link to /admin/dashboard (EXPECTED BEHAVIOR)
            const applyButtons = screen.getAllByText('Apply now');
            expect(applyButtons.length).toBeGreaterThan(0);

            // Get the first "Apply now" button's parent link
            const applyLink = applyButtons[0].closest('a');
            expect(applyLink).toBeTruthy();

            // EXPECTED BEHAVIOR: Should redirect to /admin/dashboard
            // BUG CONDITION: Currently redirects to /signup (this assertion will FAIL on unfixed code)
            expect(applyLink.getAttribute('href')).toBe('/admin/dashboard');
          }
        ),
        { numRuns: 10 } // Run 10 times with different user data
      );
    });

    it('should redirect unauthenticated users to /signup (EXPECTED TO PASS - this case works correctly)', () => {
      // Scoped PBT: Test unauthenticated users (this case should already work)
      fc.assert(
        fc.property(
          fc.constant(null), // No user data for unauthenticated
          () => {
            // Arrange: Create unauthenticated state
            const authState = {
              user: null,
            };

            // Act: Render LandingPage with unauthenticated user
            renderLandingPage(authState, [sampleProduct]);

            // Assert: "Apply now" button should link to /signup (EXPECTED BEHAVIOR)
            const applyButtons = screen.getAllByText('Apply now');
            expect(applyButtons.length).toBeGreaterThan(0);

            // Get the first "Apply now" button's parent link
            const applyLink = applyButtons[0].closest('a');
            expect(applyLink).toBeTruthy();

            // EXPECTED BEHAVIOR: Should redirect to /signup
            // This case should PASS even on unfixed code
            expect(applyLink.getAttribute('href')).toBe('/signup');
          }
        ),
        { numRuns: 5 } // Run 5 times
      );
    });
  });

  describe('Unit Tests: Concrete Bug Condition Cases', () => {
    it('BUG CASE 1: Authenticated APPLICANT sees /signup instead of /apply', () => {
      // Arrange: Authenticated APPLICANT user
      const authState = {
        user: {
          email: 'applicant@example.com',
          fullName: 'Test Applicant',
          role: 'APPLICANT',
          token: 'test-token-123',
        },
      };

      // Act: Render LandingPage
      renderLandingPage(authState, [sampleProduct]);

      // Assert: "Apply now" should link to /apply (EXPECTED BEHAVIOR)
      const applyButtons = screen.getAllByText('Apply now');
      const applyLink = applyButtons[0].closest('a');

      // EXPECTED TO FAIL on unfixed code: Currently links to /signup
      expect(applyLink.getAttribute('href')).toBe('/apply');
    });

    it('BUG CASE 2: Authenticated ADMIN sees /signup instead of /admin/dashboard', () => {
      // Arrange: Authenticated ADMIN user
      const authState = {
        user: {
          email: 'admin@example.com',
          fullName: 'Test Admin',
          role: 'ADMIN',
          token: 'admin-token-456',
        },
      };

      // Act: Render LandingPage
      renderLandingPage(authState, [sampleProduct]);

      // Assert: "Apply now" should link to /admin/dashboard (EXPECTED BEHAVIOR)
      const applyButtons = screen.getAllByText('Apply now');
      const applyLink = applyButtons[0].closest('a');

      // EXPECTED TO FAIL on unfixed code: Currently links to /signup
      expect(applyLink.getAttribute('href')).toBe('/admin/dashboard');
    });

    it('WORKING CASE: Unauthenticated user sees /signup (correct)', () => {
      // Arrange: Unauthenticated user
      const authState = {
        user: null,
      };

      // Act: Render LandingPage
      renderLandingPage(authState, [sampleProduct]);

      // Assert: "Apply now" should link to /signup (EXPECTED BEHAVIOR)
      const applyButtons = screen.getAllByText('Apply now');
      const applyLink = applyButtons[0].closest('a');

      // EXPECTED TO PASS on unfixed code: This case already works
      expect(applyLink.getAttribute('href')).toBe('/signup');
    });

    it('should apply correct redirects to ALL product cards for authenticated APPLICANT', () => {
      // Arrange: Multiple products with authenticated APPLICANT
      const products = [
        { ...sampleProduct, id: 1, productName: 'Personal Loan' },
        { ...sampleProduct, id: 2, productName: 'Home Loan' },
        { ...sampleProduct, id: 3, productName: 'Car Loan' },
      ];

      const authState = {
        user: {
          email: 'applicant@example.com',
          fullName: 'Test Applicant',
          role: 'APPLICANT',
          token: 'test-token-123',
        },
      };

      // Act: Render LandingPage with multiple products
      renderLandingPage(authState, products);

      // Assert: ALL "Apply now" buttons should link to /apply
      const applyButtons = screen.getAllByText('Apply now');
      expect(applyButtons.length).toBe(3);

      applyButtons.forEach((button) => {
        const applyLink = button.closest('a');
        expect(applyLink).toBeTruthy();
        // EXPECTED TO FAIL on unfixed code: All currently link to /signup
        expect(applyLink.getAttribute('href')).toBe('/apply');
      });
    });
  });
});

/**
 * Preservation Property Tests for Admin Apply Loan Redirect Fix
 * 
 * **Validates: Requirements 3.1, 3.2, 3.3, 3.4**
 * 
 * Property 2: Preservation - Non-Apply Button Interactions
 * 
 * These tests verify that all behaviors NOT involving the "Apply now" button
 * remain unchanged after the fix is implemented. This includes:
 * - Hero section buttons ("Get Started Free", "Sign In", "Go to Dashboard")
 * - Product card display (name, description, amounts, tenure, interest rate)
 * - Product card styling and layout
 * - Navigation and other page interactions
 * 
 * IMPORTANT: These tests should PASS on UNFIXED code to establish baseline behavior.
 */

describe('Property 2: Preservation - Non-Apply Button Interactions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Unit Tests: Concrete Preservation Cases', () => {
    it('should preserve hero section for unauthenticated users', () => {
      // Arrange
      const authState = { user: null };

      // Act
      renderLandingPage(authState, [sampleProduct]);

      // Assert: Hero buttons are correct
      const getStartedButton = screen.getByText('Get Started Free');
      const signInButton = screen.getByText('Sign In');

      expect(getStartedButton.closest('a').getAttribute('href')).toBe('/signup');
      expect(signInButton.closest('a').getAttribute('href')).toBe('/login');
    });

    it('should preserve hero section for authenticated APPLICANT', () => {
      // Arrange
      const authState = {
        user: {
          email: 'applicant@example.com',
          fullName: 'Test Applicant',
          role: 'APPLICANT',
          token: 'token123',
        },
      };

      // Act
      renderLandingPage(authState, [sampleProduct]);

      // Assert: Dashboard button is correct
      const dashboardButton = screen.getByText('Go to Dashboard');
      expect(dashboardButton.closest('a').getAttribute('href')).toBe('/dashboard');
    });

    it('should preserve hero section for authenticated ADMIN', () => {
      // Arrange
      const authState = {
        user: {
          email: 'admin@example.com',
          fullName: 'Test Admin',
          role: 'ADMIN',
          token: 'admintoken',
        },
      };

      // Act
      renderLandingPage(authState, [sampleProduct]);

      // Assert: Dashboard button is correct
      const dashboardButton = screen.getByText('Go to Dashboard');
      expect(dashboardButton.closest('a').getAttribute('href')).toBe('/admin/dashboard');
    });

    it('should preserve product card display with all details', () => {
      // Arrange
      const authState = { user: null };
      const product = {
        id: 1,
        productName: 'Personal Loan',
        description: 'Quick personal loans',
        minAmount: 10000,
        maxAmount: 500000,
        minTenureMonths: 6,
        maxTenureMonths: 60,
        interestRate: 10.5,
        eligibility: 'Salaried individuals',
      };

      // Act
      renderLandingPage(authState, [product]);

      // Assert: All product details are displayed
      expect(screen.getByText('Personal Loan')).toBeTruthy();
      expect(screen.getByText('Quick personal loans')).toBeTruthy();
      expect(screen.getByText('10.5% p.a.')).toBeTruthy();
      expect(screen.getByText('Salaried individuals')).toBeTruthy();
    });

    it('should preserve multiple product cards rendering', () => {
      // Arrange
      const authState = { user: null };
      const products = [
        { ...sampleProduct, id: 1, productName: 'Personal Loan' },
        { ...sampleProduct, id: 2, productName: 'Home Loan' },
        { ...sampleProduct, id: 3, productName: 'Car Loan' },
      ];

      // Act
      renderLandingPage(authState, products);

      // Assert: All products are displayed
      expect(screen.getByText('Personal Loan')).toBeTruthy();
      expect(screen.getByText('Home Loan')).toBeTruthy();
      expect(screen.getByText('Car Loan')).toBeTruthy();

      // All should have "Apply now" buttons
      const applyButtons = screen.getAllByText('Apply now');
      expect(applyButtons.length).toBe(3);
    });

    it('should preserve bottom CTA section for unauthenticated users', () => {
      // Arrange
      const authState = { user: null };

      // Act
      renderLandingPage(authState, [sampleProduct]);

      // Assert: Bottom CTA is visible
      expect(screen.getByText('Ready to apply?')).toBeTruthy();
      expect(screen.getByText('Create Account')).toBeTruthy();

      const createAccountLink = screen.getByText('Create Account').closest('a');
      expect(createAccountLink.getAttribute('href')).toBe('/signup');
    });

    it('should NOT display bottom CTA section for authenticated users', () => {
      // Arrange
      const authState = {
        user: {
          email: 'user@example.com',
          fullName: 'Test User',
          role: 'APPLICANT',
          token: 'token123',
        },
      };

      // Act
      renderLandingPage(authState, [sampleProduct]);

      // Assert: Bottom CTA is NOT visible
      expect(screen.queryByText('Ready to apply?')).toBeNull();
      expect(screen.queryByText('Create Account')).toBeNull();
    });
  });
});
