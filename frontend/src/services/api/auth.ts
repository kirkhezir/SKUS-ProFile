import { apiClient } from './client';
import type {
  LoginRequest,
  LoginResponse,
  User,
  ApiResponse,
} from '@/types/api';

/**
 * Authentication service for handling login, logout, and user management
 */
export class AuthService {
  /**
   * Login user with username and password
   */
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    const response = await apiClient.post<LoginResponse>(
      '/auth/login',
      credentials,
      false // Don't require auth for login
    );

    // Store the token in the API client
    if (response.data.access_token) {
      apiClient.setAuthToken(response.data.access_token);

      // Store token in localStorage for persistence
      localStorage.setItem('auth_token', response.data.access_token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }

    return response.data;
  }

  /**
   * Logout user and clear stored credentials
   */
  async logout(): Promise<void> {
    try {
      await apiClient.post('/auth/logout');
    } catch (error) {
      // Even if logout fails on server, clear local data
      console.error('Logout failed on server:', error);
    } finally {
      // Clear client-side data
      apiClient.clearAuth();
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user');
    }
  }

  /**
   * Get current user profile
   */
  async getCurrentUser(): Promise<User> {
    const response = await apiClient.get<User>('/auth/me');

    // Update stored user data
    localStorage.setItem('user', JSON.stringify(response.data));

    return response.data;
  }

  /**
   * Refresh authentication token
   */
  async refreshToken(): Promise<LoginResponse> {
    const response = await apiClient.post<LoginResponse>('/auth/refresh');

    if (response.data.access_token) {
      apiClient.setAuthToken(response.data.access_token);
      localStorage.setItem('auth_token', response.data.access_token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }

    return response.data;
  }

  /**
   * Initialize authentication from stored token
   */
  initializeAuth(): { token: string | null; user: User | null } {
    const token = localStorage.getItem('auth_token');
    const userJson = localStorage.getItem('user');

    let user: User | null = null;
    if (userJson) {
      try {
        user = JSON.parse(userJson);
      } catch (error) {
        console.error('Failed to parse stored user data:', error);
        localStorage.removeItem('user');
      }
    }

    if (token) {
      apiClient.setAuthToken(token);
    }

    return { token, user };
  }

  /**
   * Check if user is currently authenticated
   */
  isAuthenticated(): boolean {
    return apiClient.isAuthenticated();
  }

  /**
   * Get stored user data
   */
  getStoredUser(): User | null {
    const userJson = localStorage.getItem('user');
    if (userJson) {
      try {
        return JSON.parse(userJson);
      } catch (error) {
        console.error('Failed to parse stored user data:', error);
        localStorage.removeItem('user');
        return null;
      }
    }
    return null;
  }

  /**
   * Get current user information from API
   */
  async me(): Promise<User> {
    const response = await apiClient.get<User>('/auth/me');
    return response.data;
  }

  /**
   * Clear all authentication data
   */
  clearAuth(): void {
    apiClient.clearAuth();
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
  }

  /**
   * Change user password
   */
  async changePassword(
    oldPassword: string,
    newPassword: string
  ): Promise<ApiResponse<{ message: string }>> {
    return apiClient.post('/auth/change-password', {
      old_password: oldPassword,
      new_password: newPassword,
    });
  }

  /**
   * Request password reset
   */
  async requestPasswordReset(
    email: string
  ): Promise<ApiResponse<{ message: string }>> {
    return apiClient.post('/auth/reset-password', { email }, false);
  }

  /**
   * Reset password with token
   */
  async resetPassword(
    token: string,
    newPassword: string
  ): Promise<ApiResponse<{ message: string }>> {
    return apiClient.post(
      '/auth/reset-password/confirm',
      {
        token,
        new_password: newPassword,
      },
      false
    );
  }
}

// Create and export singleton instance
export const authService = new AuthService();
