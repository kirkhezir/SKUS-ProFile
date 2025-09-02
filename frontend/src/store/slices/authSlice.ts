import type { StateCreator } from 'zustand';
import { authService } from '../../services/api';
import type {
  RootStore,
  AuthState,
  AuthActions,
  LoginCredentials,
  UserPreferences,
} from '../types';
import type { LoginRequest } from '../../types/api';

// Auth slice type combining state and actions
export interface AuthSlice extends AuthState, AuthActions {}

// Create auth slice
export const createAuthSlice: StateCreator<
  RootStore,
  [['zustand/immer', never]],
  [],
  AuthSlice
> = (set, get) => ({
  // Initial state
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,

  // Actions
  login: async (credentials: LoginCredentials) => {
    set(state => {
      state.auth.isLoading = true;
      state.auth.error = null;
    });

    try {
      // Convert store credentials to API format
      const apiCredentials: LoginRequest = {
        username: credentials.email, // Assuming email is used as username
        password: credentials.password,
      };

      const response = await authService.login(apiCredentials);

      set(state => {
        state.auth.user = {
          id: response.user.id.toString(),
          firstName: response.user.first_name,
          lastName: response.user.last_name,
          email: response.user.email,
          role: response.user.role.toLowerCase() as
            | 'admin'
            | 'staff'
            | 'member',
          preferences: {
            theme: 'system',
            sidebarCollapsed: false,
            defaultPageSize: 50,
            notifications: true,
          },
        };
        state.auth.token = response.access_token;
        state.auth.isAuthenticated = true;
        state.auth.isLoading = false;
        state.auth.error = null;
      });

      // Set UI success notification
      get().addNotification({
        type: 'success',
        title: 'Login Successful',
        message: `Welcome back, ${response.user.first_name}!`,
        duration: 3000,
      });
    } catch (error) {
      set(state => {
        state.auth.isLoading = false;
        state.auth.error =
          error instanceof Error ? error.message : 'Login failed';
        state.auth.isAuthenticated = false;
      });

      // Set UI error notification
      get().addNotification({
        type: 'error',
        title: 'Login Failed',
        message:
          error instanceof Error
            ? error.message
            : 'Please check your credentials',
        duration: 5000,
      });
    }
  },

  logout: async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error('Logout error:', error);
    }

    set(state => {
      state.auth.user = null;
      state.auth.token = null;
      state.auth.isAuthenticated = false;
      state.auth.error = null;
    });

    // Clear sensitive data from other slices
    set(state => {
      state.members.members = [];
      state.members.currentMember = null;
      state.churches.churches = [];
      state.churches.currentChurch = null;
      state.events.events = [];
      state.events.currentEvent = null;
    });

    // Close all modals
    get().closeAllModals();

    // Show logout notification
    get().addNotification({
      type: 'info',
      title: 'Logged Out',
      message: 'You have been successfully logged out',
      duration: 3000,
    });
  },

  refreshToken: async () => {
    const currentToken = get().auth.token;
    if (!currentToken) return;

    set(state => {
      state.auth.isLoading = true;
      state.auth.error = null;
    });

    try {
      const response = await authService.refreshToken();

      set(state => {
        state.auth.user = {
          id: response.user.id.toString(),
          firstName: response.user.first_name,
          lastName: response.user.last_name,
          email: response.user.email,
          role: response.user.role.toLowerCase() as
            | 'admin'
            | 'staff'
            | 'member',
          preferences: state.auth.user?.preferences || {
            theme: 'system',
            sidebarCollapsed: false,
            defaultPageSize: 50,
            notifications: true,
          },
        };
        state.auth.token = response.access_token;
        state.auth.isLoading = false;
      });
    } catch (error) {
      set(state => {
        state.auth.isLoading = false;
        state.auth.error =
          error instanceof Error ? error.message : 'Token refresh failed';
      });

      // If refresh fails, logout user
      get().logout();
    }
  },

  clearError: () => {
    set(state => {
      state.auth.error = null;
    });
  },

  updateUserPreferences: (preferences: Partial<UserPreferences>) => {
    set(state => {
      if (state.auth.user && state.auth.user.preferences) {
        Object.assign(state.auth.user.preferences, preferences);
      } else if (state.auth.user) {
        state.auth.user.preferences = {
          theme: 'light',
          sidebarCollapsed: false,
          defaultPageSize: 20,
          notifications: true,
          ...preferences,
        };
      }
    });

    // Apply theme change immediately
    if (preferences.theme) {
      get().setTheme(preferences.theme);
    }

    // Apply sidebar state immediately
    if (preferences.sidebarCollapsed !== undefined) {
      get().setSidebarOpen(!preferences.sidebarCollapsed);
    }
  },

  // Initialize authentication from stored data
  initializeAuth: () => {
    const { token, user } = authService.initializeAuth();

    if (token && user) {
      set(state => {
        state.auth.user = {
          id: user.id.toString(),
          firstName: user.first_name,
          lastName: user.last_name,
          email: user.email,
          role: user.role.toLowerCase() as 'admin' | 'staff' | 'member',
          preferences: {
            theme: 'system',
            sidebarCollapsed: false,
            defaultPageSize: 50,
            notifications: true,
          },
        };
        state.auth.token = token;
        state.auth.isAuthenticated = true;
        state.auth.isLoading = false;
        state.auth.error = null;
      });
    }
  },
});
