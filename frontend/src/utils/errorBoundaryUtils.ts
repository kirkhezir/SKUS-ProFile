import { useCallback } from 'react';

/**
 * Hook-based error handler for functional components
 * Throws an error that will be caught by a parent ErrorBoundary
 */
export const useErrorHandler = () => {
  return useCallback((error: Error) => {
    throw error;
  }, []);
};
