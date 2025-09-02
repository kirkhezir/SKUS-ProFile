import { useMutation, useQueryClient } from '@tanstack/react-query';
import { authService } from '@/services/api';
import { queryKeys, invalidateQueries } from '@/lib/query-config';
import type {
  LoginCredentials,
  ChangePasswordData,
  LoginResponse,
} from '@/types/api';

/**
 * Mutation for user login
 */
export function useLoginMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (credentials: LoginCredentials) =>
      authService.login(credentials),
    onSuccess: (response: LoginResponse) => {
      // Set user data in cache
      queryClient.setQueryData(queryKeys.auth.me(), response.user);

      // Invalidate and refetch relevant queries
      invalidateQueries(queryClient, [
        queryKeys.auth.all(),
        queryKeys.members.all(),
        queryKeys.churches.all(),
      ]);
    },
    onError: () => {
      // Clear any existing auth data on login failure
      queryClient.removeQueries({ queryKey: queryKeys.auth.all() });
    },
  });
}

/**
 * Mutation for user logout
 */
export function useLogoutMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => authService.logout(),
    onSuccess: () => {
      // Clear all cached data on logout
      queryClient.clear();
    },
    onError: () => {
      // Even if logout fails, clear local data
      queryClient.clear();
    },
  });
}

/**
 * Mutation for changing password
 */
export function useChangePasswordMutation() {
  return useMutation({
    mutationFn: (data: ChangePasswordData) =>
      authService.changePassword(data.old_password, data.new_password),
    // Password change doesn't need cache updates
  });
}

/**
 * Mutation for requesting password reset
 */
export function useRequestPasswordResetMutation() {
  return useMutation({
    mutationFn: (email: string) => authService.requestPasswordReset(email),
    // Password reset request doesn't need cache updates
  });
}

/**
 * Mutation for resetting password
 */
export function useResetPasswordMutation() {
  return useMutation({
    mutationFn: ({ token, password }: { token: string; password: string }) =>
      authService.resetPassword(token, password),
    // Password reset doesn't need cache updates
  });
}

/**
 * Mutation for refreshing token
 */
export function useRefreshTokenMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => authService.refreshToken(),
    onSuccess: (response: LoginResponse) => {
      // Update user data in cache
      if (response.user) {
        queryClient.setQueryData(queryKeys.auth.me(), response.user);
      }
    },
    onError: () => {
      // If refresh fails, clear auth data
      queryClient.removeQueries({ queryKey: queryKeys.auth.all() });
    },
  });
}
