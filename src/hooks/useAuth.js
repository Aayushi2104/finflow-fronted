import { useMutation, useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { authApi } from '../api/authApi';

/**
 * Mutation hook for user login.
 * Callers receive the raw Axios response data on success.
 * Requirements: 3.2
 */
export function useLogin(options = {}) {
  return useMutation({
    mutationFn: (credentials) => authApi.login(credentials).then((res) => res.data),
    onSuccess: (...args) => {
      toast.success('Login successful');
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
 * Mutation hook for user signup.
 * Callers receive the raw Axios response data on success.
 * Requirements: 2.2
 */
export function useSignup(options = {}) {
  return useMutation({
    mutationFn: (body) => authApi.signup(body).then((res) => res.data),
    onSuccess: (...args) => {
      toast.success('Account created successfully');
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
 * Query hook that fetches all available loan products.
 * Requirements: 1.2
 */
export function useProducts(options = {}) {
  return useQuery({
    queryKey: ['products'],
    queryFn: () => authApi.getProducts().then((res) => res.data),
    staleTime: 5 * 60 * 1000, // products rarely change — cache for 5 min
    ...options,
  });
}
