import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { adminApi } from '../api/adminApi';
import { authApi } from '../api/authApi';
import { applicationKeys } from './useApplications';

// Query key factories
export const adminKeys = {
  applications: () => ['admin', 'applications'],
  users: () => ['admin', 'users'],
  reports: {
    full: () => ['admin', 'reports', 'full'],
    today: () => ['admin', 'reports', 'today'],
    day: (date) => ['admin', 'reports', 'day', date],
  },
};

function updateApplicationCaches(queryClient, applicationId, nextStatus) {
  if (!applicationId || !nextStatus) {
    return;
  }

  const applicationIds = [...new Set([applicationId, String(applicationId)])];

  queryClient.setQueryData(adminKeys.applications(), (current) =>
    Array.isArray(current)
      ? current.map((app) =>
          String(app?.id) === String(applicationId) ? { ...app, status: nextStatus } : app
        )
      : current
  );

  applicationIds.forEach((id) => {
    queryClient.setQueryData([...adminKeys.applications(), 'detail', id], (current) =>
      current ? { ...current, status: nextStatus } : current
    );

    queryClient.setQueryData(applicationKeys.detail(id), (current) =>
      current ? { ...current, status: nextStatus } : current
    );

    queryClient.setQueryData(applicationKeys.status(id), (current) =>
      current ? { ...current, currentStatus: nextStatus } : current
    );
  });

  queryClient.setQueryData(applicationKeys.my(), (current) =>
    Array.isArray(current)
      ? current.map((app) =>
          String(app?.id) === String(applicationId) ? { ...app, status: nextStatus } : app
        )
      : current
  );
}

/**
 * Query hook that fetches all loan applications for the admin dashboard.
 * Requirements: 13.2
 */
export function useAdminApplications(options = {}) {
  return useQuery({
    queryKey: adminKeys.applications(),
    queryFn: () => adminApi.getAllApplications().then((res) => res.data),
    staleTime: 30_000,
    refetchOnWindowFocus: false,
    ...options,
  });
}

/**
 * Query hook that fetches a single application by ID for the admin detail page.
 * Requirements: 14.2
 */
export function useAdminApplication(id, options = {}) {
  return useQuery({
    queryKey: [...adminKeys.applications(), 'detail', id],
    queryFn: () => adminApi.getApplicationById(id).then((res) => res.data),
    enabled: !!id,
    staleTime: 30_000,
    refetchOnWindowFocus: false,
    ...options,
  });
}

/**
 * Mutation hook for moving a DOCS_VERIFIED application to UNDER_REVIEW.
 * Requirements: 14.3
 */
export function useMoveToReview(options = {}) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => adminApi.updateApplicationStatus(id, 'UNDER_REVIEW').then((res) => res.data),
    onSuccess: (data, id, ...rest) => {
      toast.success('Application moved to Under Review');
      updateApplicationCaches(queryClient, id, 'UNDER_REVIEW');
      queryClient.invalidateQueries({ queryKey: adminKeys.applications() });
      queryClient.invalidateQueries({ queryKey: [...adminKeys.applications(), 'detail', id] });
      queryClient.invalidateQueries({ queryKey: applicationKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: applicationKeys.status(id) });
      queryClient.invalidateQueries({ queryKey: applicationKeys.my() });
      options.onSuccess?.(data, id, ...rest);
    },
    onError: (error) => {
      toast.error(error?.message ?? 'Failed to update status');
      options.onError?.(error);
    },
    ...options,
  });
}

/**
 * Mutation hook for approving or rejecting a loan application.
 *
 * Expected variables shape:
 *   { id: string, body: { decision: 'APPROVED' | 'REJECTED', remarks: string } }
 *
 * Invalidates the admin application list and the specific application detail
 * so the displayed status updates without a full page reload (Requirement 14.7).
 * Requirements: 14.4
 */
export function useMakeDecision(options = {}) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }) => adminApi.makeDecision(id, body).then((res) => res.data),
    onSuccess: (data, variables, ...rest) => {
      toast.success('Decision recorded successfully');
      updateApplicationCaches(queryClient, variables.id, variables?.body?.decision);
      queryClient.invalidateQueries({ queryKey: adminKeys.applications() });
      queryClient.invalidateQueries({ queryKey: [...adminKeys.applications(), 'detail', variables.id] });
      queryClient.invalidateQueries({ queryKey: applicationKeys.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: applicationKeys.status(variables.id) });
      queryClient.invalidateQueries({ queryKey: applicationKeys.my() });
      options.onSuccess?.(data, variables, ...rest);
    },
    onError: (error) => {
      toast.error(error?.message ?? 'An unexpected error occurred');
      options.onError?.(error);
    },
    ...options,
  });
}

/**
 * Query hook that fetches all registered users for the admin user management page.
 * Requirements: 16.2
 */
export function useAdminUsers(options = {}) {
  return useQuery({
    queryKey: adminKeys.users(),
    queryFn: () => authApi.getAdminUsers().then((res) => res.data),
    staleTime: 60_000,
    refetchOnWindowFocus: false,
    ...options,
  });
}

/**
 * Mutation hook for enabling or disabling a user account.
 *
 * Expected variables shape:
 *   { id: string, body: { fullName: string, enabled: boolean } }
 *
 * Invalidates the users list on success so the status indicator updates
 * without a full page reload (Requirement 16.6).
 * Requirements: 16.5
 */
export function useUpdateUser(options = {}) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }) => authApi.updateUser(id, body).then((res) => res.data),
    onSuccess: (...args) => {
      toast.success('User updated successfully');
      queryClient.invalidateQueries({ queryKey: adminKeys.users() });
      options.onSuccess?.(...args);
    },
    onError: (error) => {
      toast.error(error?.message ?? 'An unexpected error occurred');
      options.onError?.(error);
    },
    ...options,
  });
}

/**
 * Query hook that fetches the full analytics report.
 * Requirements: 17.2
 */
export function useFullReport(options = {}) {
  return useQuery({
    queryKey: adminKeys.reports.full(),
    queryFn: () => adminApi.getFullReport().then((res) => res.data),
    staleTime: 60_000,
    refetchOnWindowFocus: false,
    ...options,
  });
}

/**
 * Query hook that fetches today's daily report.
 * Requirements: 17.6
 */
export function useTodayReport(options = {}) {
  return useQuery({
    queryKey: adminKeys.reports.today(),
    queryFn: () => adminApi.getTodayReport().then((res) => res.data),
    staleTime: 60_000,
    refetchOnWindowFocus: false,
    ...options,
  });
}

/**
 * Query hook that fetches the report for a specific date (YYYY-MM-DD).
 * Only runs when a date value is provided.
 * Requirements: 17.7
 */
export function useDayReport(date, options = {}) {
  return useQuery({
    queryKey: adminKeys.reports.day(date),
    queryFn: () => adminApi.getDayReport(date).then((res) => res.data),
    enabled: !!date,
    staleTime: 60_000,
    refetchOnWindowFocus: false,
    ...options,
  });
}
