import { useEffect } from 'react';
import {
  useAuth,
  useUI,
  useMembers,
  useAuthActions,
  useUIActions,
  useMembersActions,
} from '../store';

/**
 * Hook to sync user preferences between authentication state and UI state
 * This ensures preferences are applied when the user logs in and persisted when changed
 */
export const usePreferenceSync = () => {
  const auth = useAuth();
  const ui = useUI();
  const { updateUserPreferences } = useAuthActions();
  const { setTheme, setSidebarOpen } = useUIActions();

  // Sync preferences from auth to UI on login/user change
  useEffect(() => {
    if (auth.user?.preferences) {
      const { theme, sidebarCollapsed } = auth.user.preferences;

      // Apply theme preference
      if (theme && theme !== ui.theme) {
        setTheme(theme);
      }

      // Apply sidebar preference
      if (
        sidebarCollapsed !== undefined &&
        ui.sidebarOpen === sidebarCollapsed
      ) {
        setSidebarOpen(!sidebarCollapsed);
      }
    }
  }, [
    auth.user?.preferences,
    setTheme,
    setSidebarOpen,
    ui.theme,
    ui.sidebarOpen,
  ]);

  // Sync UI changes back to user preferences
  useEffect(() => {
    if (auth.isAuthenticated && auth.user) {
      const preferences = {
        theme: ui.theme,
        sidebarCollapsed: !ui.sidebarOpen,
        defaultPageSize: auth.user.preferences?.defaultPageSize || 20,
        notifications: auth.user.preferences?.notifications ?? true,
      };

      // Only update if preferences have actually changed
      if (
        auth.user.preferences?.theme !== ui.theme ||
        auth.user.preferences?.sidebarCollapsed !== !ui.sidebarOpen
      ) {
        updateUserPreferences(preferences);
      }
    }
  }, [
    auth.isAuthenticated,
    auth.user,
    ui.theme,
    ui.sidebarOpen,
    updateUserPreferences,
  ]);

  return {
    // Return methods to manually sync preferences if needed
    syncFromAuth: () => {
      if (auth.user?.preferences) {
        const { theme, sidebarCollapsed } = auth.user.preferences;
        if (theme) setTheme(theme);
        if (sidebarCollapsed !== undefined) setSidebarOpen(!sidebarCollapsed);
      }
    },
    syncToAuth: () => {
      if (auth.isAuthenticated) {
        updateUserPreferences({
          theme: ui.theme,
          sidebarCollapsed: !ui.sidebarOpen,
        });
      }
    },
  };
};

/**
 * Hook to manage theme persistence and system theme detection
 */
export const useThemeManager = () => {
  const { setTheme } = useUIActions();
  const ui = useUI();

  // Listen for system theme changes when user has selected 'system'
  useEffect(() => {
    if (ui.theme === 'system') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

      const handleChange = (_e: MediaQueryListEvent) => {
        // Trigger theme application in UI slice
        setTheme('system');
      };

      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }
  }, [ui.theme, setTheme]);

  return {
    currentTheme: ui.theme,
    setTheme,
    isSystemTheme: ui.theme === 'system',
    isDarkMode:
      ui.theme === 'dark' ||
      (ui.theme === 'system' &&
        window.matchMedia('(prefers-color-scheme: dark)').matches),
  };
};

/**
 * Hook to manage pagination preferences persistence
 */
export const usePaginationPreferences = () => {
  const auth = useAuth();
  const members = useMembers();
  const { updateUserPreferences } = useAuthActions();
  const { setPagination } = useMembersActions();

  // Apply user's default page size preference
  useEffect(() => {
    if (
      auth.user?.preferences?.defaultPageSize &&
      members.pagination.limit !== auth.user.preferences.defaultPageSize
    ) {
      setPagination({ limit: auth.user.preferences.defaultPageSize });
    }
  }, [
    auth.user?.preferences?.defaultPageSize,
    members.pagination.limit,
    setPagination,
  ]);

  // Save page size changes to user preferences
  const updatePageSize = (newSize: number) => {
    setPagination({ limit: newSize });
    if (auth.isAuthenticated) {
      updateUserPreferences({ defaultPageSize: newSize });
    }
  };

  return {
    pageSize: members.pagination.limit,
    updatePageSize,
    defaultPageSize: auth.user?.preferences?.defaultPageSize || 20,
  };
};
