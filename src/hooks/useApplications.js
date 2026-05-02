import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { applicationApi } from '../api/applicationApi';

const STANDARD_QUERY_OPTIONS = {
  staleTime: 30_000,
  refetchOnWindowFocus: false,
};

const STATUS_POLLING_QUERY_OPTIONS = {
  staleTime: 5_000,
  refetchOnWindowFocus: true,
  refetchInterval: 10_000,
  refetchIntervalInBackground: false,
};

// Query key factory — keeps cache keys consistent across the app
export const applicationKeys = {
  all: ['applications'],
  my: () => [...applicationKeys.all, 'my'],
  detail: (id) => [...applicationKeys.all, 'detail', id],
  status: (id) => [...applicationKeys.all, 'status', id],
};

/**
 * Query hook that fetches the authenticated applicant's own applications.
 * Requirements: 6.2
 */
export function useMyApplications(options = {}) {
  return useQuery({
    queryKey: applicationKeys.my(),
    queryFn: () => applicationApi.getMyApplications().then((res) => res.data),
    ...STANDARD_QUERY_OPTIONS,
    ...options,
  });
}

/**
 * Query hook that fetches a single application by ID.
 * Requirements: 10.2
 */
export function useApplication(id, options = {}) {
  return useQuery({
    queryKey: applicationKeys.detail(id),
    queryFn: () => applicationApi.getById(id).then((res) => res.data),
    enabled: !!id,
    ...STANDARD_QUERY_OPTIONS,
    ...options,
  });
}

/**
 * Query hook that fetches the status object for a single application.
 * Requirements: 10.2
 */
export function useApplicationStatus(id, options = {}) {
  return useQuery({
    queryKey: applicationKeys.status(id),
    queryFn: () => applicationApi.getStatus(id).then((res) => res.data),
    enabled: !!id,
    ...STATUS_POLLING_QUERY_OPTIONS,
    ...options,
  });
}

/**
 * Mutation hook for creating a new loan application.
 * Invalidates the "my applications" list on success.
 * Requirements: 8.3
 */
export function useCreateApplication(options = {}) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body) => applicationApi.create(body).then((res) => res.data),
    onSuccess: (...args) => {
      toast.success('Application created successfully');
      queryClient.invalidateQueries({ queryKey: applicationKeys.my() });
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
 * Mutation hook for updating a DRAFT application.
 * Invalidates the detail and list caches on success.
 * Requirements: 9.2
 */
export function useUpdateApplication(options = {}) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }) => applicationApi.update(id, body).then((res) => res.data),
    onSuccess: (data, variables, ...rest) => {
      toast.success('Application saved successfully');
      queryClient.invalidateQueries({ queryKey: applicationKeys.detail(variables.id) });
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
 * Mutation hook for submitting a DRAFT application (DRAFT -> SUBMITTED).
 * Invalidates detail, status, and list caches on success.
 * Requirements: 9.4
 */
export function useSubmitApplication(options = {}) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => applicationApi.submit(id).then((res) => res.data),
    onSuccess: (data, id, ...rest) => {
      toast.success('Application submitted successfully');
      queryClient.invalidateQueries({ queryKey: applicationKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: applicationKeys.status(id) });
      queryClient.invalidateQueries({ queryKey: applicationKeys.my() });
      options.onSuccess?.(data, id, ...rest);
    },
    onError: (error) => {
      toast.error(error?.message ?? 'An unexpected error occurred');
      options.onError?.(error);
    },
    ...options,
  });
}
