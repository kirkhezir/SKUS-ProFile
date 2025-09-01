import { useEffect, type ReactNode } from 'react';
import { useAuth } from '@/hooks/useAuth';

/**
 * Authentication initializer component
 * Automatically initializes authentication state from stored tokens
 */
export function AuthInitializer({ children }: { children: ReactNode }) {
  const { initializeAuth } = useAuth();

  useEffect(() => {
    // Initialize auth on app startup
    initializeAuth();
  }, [initializeAuth]);

  return <>{children}</>;
}
