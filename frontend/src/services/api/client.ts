import type {
  ApiConfig,
  RequestConfig,
  ApiResponse,
  ApiError,
  ValidationError,
} from '@/types/api';

/**
 * Custom API Client Error class
 */
export class ApiClientError extends Error {
  public status?: number;
  public code?: string;
  public data?: ApiError | ValidationError;

  constructor(
    message: string,
    status?: number,
    code?: string,
    data?: ApiError | ValidationError
  ) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = code;
    this.data = data;
  }
}

/**
 * HTTP Client for MemberHub API
 * Provides base functionality for making authenticated requests to the backend
 */
export class ApiClient {
  private config: ApiConfig;
  private authToken: string | null = null;

  constructor(config: Partial<ApiConfig> = {}) {
    this.config = {
      baseURL: 'http://localhost:8000/api/v1',
      timeout: 10000,
      retries: 3,
      retryDelay: 1000,
      ...config,
    };
  }

  /**
   * Set authentication token for requests
   */
  setAuthToken(token: string | null): void {
    this.authToken = token;
  }

  /**
   * Get current authentication token
   */
  getAuthToken(): string | null {
    return this.authToken;
  }

  /**
   * Make HTTP request with retry logic and error handling
   */
  async request<T>(config: RequestConfig): Promise<ApiResponse<T>> {
    const {
      method,
      url,
      data,
      params,
      headers = {},
      requiresAuth = true,
    } = config;

    // Build full URL
    const fullUrl = new URL(url, this.config.baseURL);

    // Add query parameters
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          fullUrl.searchParams.append(key, String(value));
        }
      });
    }

    // Build headers
    const requestHeaders: Record<string, string> = {
      'Content-Type': 'application/json',
      ...headers,
    };

    // Add authorization header if required and token available
    if (requiresAuth && this.authToken) {
      requestHeaders.Authorization = `Bearer ${this.authToken}`;
    }

    // Build request options
    const requestOptions: {
      method: string;
      headers: Record<string, string>;
      body?: string | FormData;
      signal?: AbortSignal;
    } = {
      method,
      headers: requestHeaders,
      signal: AbortSignal.timeout(this.config.timeout),
    };

    // Add body for POST/PUT/PATCH requests
    if (data && ['POST', 'PUT', 'PATCH'].includes(method)) {
      if (data instanceof FormData) {
        requestOptions.body = data;
        // Remove Content-Type header for FormData (browser sets it with boundary)
        delete requestHeaders['Content-Type'];
      } else if (typeof data === 'string') {
        requestOptions.body = data;
      } else {
        requestOptions.body = JSON.stringify(data);
      }
    }

    // Retry logic
    let lastError: Error;
    for (let attempt = 0; attempt <= this.config.retries; attempt++) {
      try {
        const response = await fetch(fullUrl.toString(), requestOptions);

        // Handle response
        if (response.ok) {
          const contentType = response.headers.get('content-type');
          let responseData: T;

          if (contentType?.includes('application/json')) {
            responseData = await response.json();
          } else {
            responseData = (await response.text()) as T;
          }

          return {
            data: responseData,
          };
        } else {
          // Handle HTTP errors
          const errorData = await this.parseErrorResponse(response);
          throw this.createApiError(response.status, errorData);
        }
      } catch (error) {
        lastError = error as Error;

        // Don't retry on authentication errors or client errors (4xx)
        if (
          error instanceof ApiClientError &&
          error.status &&
          error.status < 500
        ) {
          throw error;
        }

        // Don't retry on abort errors
        if (error instanceof Error && error.name === 'AbortError') {
          throw new ApiClientError('Request timeout');
        }

        // Wait before retrying (except on last attempt)
        if (attempt < this.config.retries) {
          await this.delay(this.config.retryDelay * (attempt + 1));
        }
      }
    }

    throw lastError!;
  }

  /**
   * Convenience methods for common HTTP verbs
   */
  async get<T>(
    url: string,
    params?: Record<string, string | number | boolean>,
    requiresAuth = true
  ): Promise<ApiResponse<T>> {
    return this.request<T>({ method: 'GET', url, params, requiresAuth });
  }

  async post<T>(
    url: string,
    data?: Record<string, unknown> | FormData,
    requiresAuth = true
  ): Promise<ApiResponse<T>> {
    return this.request<T>({ method: 'POST', url, data, requiresAuth });
  }

  async put<T>(
    url: string,
    data?: Record<string, unknown>,
    requiresAuth = true
  ): Promise<ApiResponse<T>> {
    return this.request<T>({ method: 'PUT', url, data, requiresAuth });
  }

  async patch<T>(
    url: string,
    data?: Record<string, unknown>,
    requiresAuth = true
  ): Promise<ApiResponse<T>> {
    return this.request<T>({ method: 'PATCH', url, data, requiresAuth });
  }

  async delete<T>(url: string, requiresAuth = true): Promise<ApiResponse<T>> {
    return this.request<T>({ method: 'DELETE', url, requiresAuth });
  }

  /**
   * Parse error response from API
   */
  private async parseErrorResponse(
    response: Response
  ): Promise<ApiError | ValidationError> {
    try {
      const contentType = response.headers.get('content-type');
      if (contentType?.includes('application/json')) {
        return await response.json();
      } else {
        return {
          detail: (await response.text()) || response.statusText,
          error_code: 'UNKNOWN_ERROR',
        };
      }
    } catch {
      return {
        detail: response.statusText || 'Unknown error occurred',
        error_code: 'UNKNOWN_ERROR',
      };
    }
  }

  /**
   * Create appropriate API error instance
   */
  private createApiError(
    status: number,
    errorData: ApiError | ValidationError
  ): ApiClientError {
    const error = new ApiClientError(
      errorData.detail,
      status,
      errorData.error_code,
      errorData
    );
    return error;
  }

  /**
   * Utility method for delays
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Check if client is authenticated
   */
  isAuthenticated(): boolean {
    return this.authToken !== null;
  }

  /**
   * Clear authentication
   */
  clearAuth(): void {
    this.authToken = null;
  }

  /**
   * Update base configuration
   */
  updateConfig(newConfig: Partial<ApiConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }
}

// Create default client instance
export const apiClient = new ApiClient();
