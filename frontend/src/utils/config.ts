// Environment configuration utilities
export const config = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000',
  apiTimeout: Number(import.meta.env.VITE_API_TIMEOUT) || 30000,
  appEnv: import.meta.env.VITE_APP_ENV || 'development',
  enableDebug: import.meta.env.VITE_ENABLE_DEBUG === 'true',
  enableAnalytics: import.meta.env.VITE_ENABLE_ANALYTICS === 'true',
  jwtStorageKey: import.meta.env.VITE_JWT_STORAGE_KEY || 'access_token',
  refreshTokenKey: import.meta.env.VITE_REFRESH_TOKEN_KEY || 'refresh_token',
  tokenExpiryBuffer: Number(import.meta.env.VITE_TOKEN_EXPIRY_BUFFER) || 300000,
} as const;

export type Config = typeof config;
