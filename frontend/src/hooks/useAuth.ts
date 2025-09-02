import { useCallback } from 'react';
import { useStore } from '@/store';

/**
 * Authentication hook for login/logout operations and auth state management
 */
export function useAuth() {
  const auth = useStore(state => state.auth);
  const login = useStore(state => state.login);
  const logout = useStore(state => state.logout);
  const refreshToken = useStore(state => state.refreshToken);
  const clearError = useStore(state => state.clearError);
  const initializeAuth = useStore(state => state.initializeAuth);

  // Derived state
  const isAuthenticated = auth.isAuthenticated;
  const isLoading = auth.isLoading;
  const user = auth.user;
  const error = auth.error;

  // Check if user has specific role
  const hasRole = useCallback(
    (role: string | string[]) => {
      if (!user) return false;

      if (Array.isArray(role)) {
        return role.includes(user.role);
      }

      return user.role === role;
    },
    [user]
  );

  // Check if user is admin
  const isAdmin = useCallback(() => {
    return hasRole('admin');
  }, [hasRole]);

  // Check if user is staff or admin
  const isStaff = useCallback(() => {
    return hasRole(['admin', 'staff']);
  }, [hasRole]);

  // Get user's full name
  const userFullName = user ? `${user.firstName} ${user.lastName}` : '';

  // Get user's initials
  const userInitials = user
    ? `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase()
    : '';

  return {
    // State
    user,
    isAuthenticated,
    isLoading,
    error,
    userFullName,
    userInitials,

    // Actions
    login,
    logout,
    refreshToken,
    clearError,
    initializeAuth,

    // Role checks
    hasRole,
    isAdmin,
    isStaff,
  };
}

/**
 * Hook to check authentication and redirect if needed
 */
export function useRequireAuth() {
  const { isAuthenticated, isLoading } = useAuth();

  return {
    isAuthenticated,
    isLoading,
    shouldRedirect: !isLoading && !isAuthenticated,
  };
}

/**
 * Hook for role-based access control
 */
export function useRoleGuard(requiredRole: string | string[]) {
  const { hasRole, isAuthenticated, isLoading } = useAuth();

  const hasAccess = isAuthenticated && hasRole(requiredRole);

  return {
    hasAccess,
    isLoading,
    isAuthenticated,
  };
}
