import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { authService } from '@/services/api';
import { queryKeys } from '@/lib/query-config';
import type { LoginRequest, LoginResponse, User } from '@/types/api';

/**
 * Hook for getting current user information
 */
export function useMe() {
  return useQuery({
    queryKey: queryKeys.auth.me(),
    queryFn: () => authService.me(),
    staleTime: 10 * 60 * 1000, // 10 minutes
    retry: false, // Don't retry auth failures
  });
}

/**
 * Hook for user login
 */
export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (credentials: LoginRequest) => authService.login(credentials),
    onSuccess: (data: LoginResponse) => {
      // Update the user cache with the login response
      queryClient.setQueryData(queryKeys.auth.me(), data.user);

      // Invalidate and refetch any auth-related queries
      queryClient.invalidateQueries({ queryKey: queryKeys.auth.me() });
    },
    onError: () => {
      // Clear any existing auth data on login failure
      queryClient.removeQueries({ queryKey: queryKeys.auth.me() });
    },
  });
}

/**
 * Hook for user logout
 */
export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => authService.logout(),
    onSuccess: () => {
      // Clear all cached data on logout
      queryClient.clear();
    },
    onError: () => {
      // Even if logout fails on server, clear local cache
      queryClient.clear();
    },
  });
}

/**
 * Hook for refreshing authentication token
 */
export function useRefreshToken() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => authService.refreshToken(),
    onSuccess: (data: LoginResponse) => {
      // Update the user cache with the refreshed token response
      queryClient.setQueryData(queryKeys.auth.me(), data.user);
    },
    onError: () => {
      // Clear auth data if token refresh fails
      queryClient.removeQueries({ queryKey: queryKeys.auth.me() });
    },
  });
}

/**
 * Hook for changing password
 */
export function useChangePassword() {
  return useMutation({
    mutationFn: ({
      oldPassword,
      newPassword,
    }: {
      oldPassword: string;
      newPassword: string;
    }) => authService.changePassword(oldPassword, newPassword),
  });
}

/**
 * Hook for requesting password reset
 */
export function useRequestPasswordReset() {
  return useMutation({
    mutationFn: (email: string) => authService.requestPasswordReset(email),
  });
}

/**
 * Hook for confirming password reset
 */
export function useResetPassword() {
  return useMutation({
    mutationFn: ({
      token,
      newPassword,
    }: {
      token: string;
      newPassword: string;
    }) => authService.resetPassword(token, newPassword),
  });
}

/**
 * Hook for initializing authentication from stored token
 */
export function useInitializeAuth() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const result = authService.initializeAuth();
      return result;
    },
    onSuccess: (data: { token: string | null; user: User | null }) => {
      if (data.user) {
        // Set user data in cache if initialization successful
        queryClient.setQueryData(queryKeys.auth.me(), data.user);
      }
    },
    onError: () => {
      // Clear any existing auth data if initialization fails
      queryClient.removeQueries({ queryKey: queryKeys.auth.me() });
    },
  });
}
