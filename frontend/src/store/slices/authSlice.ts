import type { StateCreator } from 'zustand';
import type { RootStore, AuthState, AuthActions, LoginCredentials, UserPreferences } from '../types';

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
    set((state) => {
      state.auth.isLoading = true;
      state.auth.error = null;
    });

    try {
      // TODO: Replace with actual API call
      const response = await mockLogin(credentials);
      
      set((state) => {
        state.auth.user = response.user;
        state.auth.token = response.token;
        state.auth.isAuthenticated = true;
        state.auth.isLoading = false;
        state.auth.error = null;
      });

      // Set UI success notification
      get().addNotification({
        type: 'success',
        title: 'Login Successful',
        message: `Welcome back, ${response.user.firstName}!`,
        duration: 3000,
      });

    } catch (error) {
      set((state) => {
        state.auth.isLoading = false;
        state.auth.error = error instanceof Error ? error.message : 'Login failed';
        state.auth.isAuthenticated = false;
      });

      // Set UI error notification
      get().addNotification({
        type: 'error',
        title: 'Login Failed',
        message: error instanceof Error ? error.message : 'Please check your credentials',
        duration: 5000,
      });
    }
  },

  logout: () => {
    set((state) => {
      state.auth.user = null;
      state.auth.token = null;
      state.auth.isAuthenticated = false;
      state.auth.error = null;
    });

    // Clear sensitive data from other slices
    set((state) => {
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

    set((state) => {
      state.auth.isLoading = true;
      state.auth.error = null;
    });

    try {
      // TODO: Replace with actual API call
      const response = await mockRefreshToken(currentToken);
      
      set((state) => {
        state.auth.token = response.token;
        state.auth.user = response.user;
        state.auth.isLoading = false;
      });

    } catch (error) {
      set((state) => {
        state.auth.isLoading = false;
        state.auth.error = error instanceof Error ? error.message : 'Token refresh failed';
      });

      // If refresh fails, logout user
      get().logout();
    }
  },

  clearError: () => {
    set((state) => {
      state.auth.error = null;
    });
  },

  updateUserPreferences: (preferences: Partial<UserPreferences>) => {
    set((state) => {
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
});

// Mock API functions (to be replaced with actual API calls)
async function mockLogin(credentials: LoginCredentials) {
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 1000));

  // Mock validation
  if (credentials.email === 'admin@memberhub.com' && credentials.password === 'admin123') {
    return {
      user: {
        id: '1',
        email: 'admin@memberhub.com',
        firstName: 'Admin',
        lastName: 'User',
        role: 'admin' as const,
        preferences: {
          theme: 'light' as const,
          sidebarCollapsed: false,
          defaultPageSize: 20,
          notifications: true,
        },
      },
      token: 'mock-jwt-token-12345',
    };
  }

  throw new Error('Invalid email or password');
}

async function mockRefreshToken(token: string) {
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 500));

  if (token === 'mock-jwt-token-12345') {
    return {
      user: {
        id: '1',
        email: 'admin@memberhub.com',
        firstName: 'Admin',
        lastName: 'User',
        role: 'admin' as const,
        preferences: {
          theme: 'light' as const,
          sidebarCollapsed: false,
          defaultPageSize: 20,
          notifications: true,
        },
      },
      token: 'mock-jwt-token-67890',
    };
  }

  throw new Error('Invalid token');
}
