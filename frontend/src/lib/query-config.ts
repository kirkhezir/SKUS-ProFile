import { QueryClient } from '@tanstack/react-query';

/**
 * TanStack Query configuration for optimal data fetching
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Cache time: 5 minutes
      staleTime: 5 * 60 * 1000,
      // Keep data in cache for 10 minutes when component unmounts
      gcTime: 10 * 60 * 1000,
      // Retry failed requests 2 times with exponential backoff
      retry: (failureCount, error: unknown) => {
        // Don't retry on authentication errors (401/403)
        if (typeof error === 'object' && error !== null && 'status' in error) {
          const status = (error as { status: number }).status;
          if (status === 401 || status === 403) {
            return false;
          }
        }
        // Retry up to 2 times for other errors
        return failureCount < 2;
      },
      retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000),
      // Refetch on window focus for critical data
      refetchOnWindowFocus: true,
      // Refetch on network reconnection
      refetchOnReconnect: true,
      // Don't refetch when component mounts if data is fresh
      refetchOnMount: 'always',
    },
    mutations: {
      // Retry mutations once on failure
      retry: 1,
      retryDelay: 1000,
    },
  },
});

/**
 * Query key factory for consistent cache key generation
 * Provides a centralized way to generate query keys for different data types
 */
export const queryKeys = {
  // Authentication keys
  auth: {
    all: () => ['auth'] as const,
    me: () => ['auth', 'me'] as const,
    user: (id: number) => ['auth', 'user', id] as const,
  },

  // Member keys
  members: {
    all: () => ['members'] as const,
    lists: () => [...queryKeys.members.all(), 'list'] as const,
    list: (params: Record<string, unknown>) =>
      [...queryKeys.members.lists(), params] as const,
    details: () => [...queryKeys.members.all(), 'detail'] as const,
    detail: (id: number) => [...queryKeys.members.details(), id] as const,
    byChurch: (churchId: number) =>
      [...queryKeys.members.all(), 'church', churchId] as const,
    byStatus: (status: string) =>
      [...queryKeys.members.all(), 'status', status] as const,
    search: (query: string) =>
      [...queryKeys.members.all(), 'search', query] as const,
  },

  // Church keys
  churches: {
    all: () => ['churches'] as const,
    lists: () => [...queryKeys.churches.all(), 'list'] as const,
    list: (params: Record<string, unknown>) =>
      [...queryKeys.churches.lists(), params] as const,
    details: () => [...queryKeys.churches.all(), 'detail'] as const,
    detail: (id: number) => [...queryKeys.churches.details(), id] as const,
    statistics: (id: number) =>
      [...queryKeys.churches.detail(id), 'statistics'] as const,
    stats: (id: number) =>
      [...queryKeys.churches.detail(id), 'statistics'] as const, // Alias for backward compatibility
    performance: (id: number, timeframe: string) =>
      [...queryKeys.churches.detail(id), 'performance', timeframe] as const,
    active: () => [...queryKeys.churches.all(), 'active'] as const,
    search: (query: string) =>
      [...queryKeys.churches.all(), 'search', query] as const,
  },

  // Event keys
  events: {
    all: () => ['events'] as const,
    lists: () => [...queryKeys.events.all(), 'list'] as const,
    list: (params: Record<string, unknown>) =>
      [...queryKeys.events.lists(), params] as const,
    details: () => [...queryKeys.events.all(), 'detail'] as const,
    detail: (id: number) => [...queryKeys.events.details(), id] as const,
    upcoming: (params: Record<string, unknown>) =>
      [...queryKeys.events.all(), 'upcoming', params] as const,
    past: (params: Record<string, unknown>) =>
      [...queryKeys.events.all(), 'past', params] as const,
    byChurch: (churchId: number) =>
      [...queryKeys.events.all(), 'church', churchId] as const,
    byType: (type: string) =>
      [...queryKeys.events.all(), 'type', type] as const,
    registrations: (eventId: number) =>
      [...queryKeys.events.detail(eventId), 'registrations'] as const,
    attendance: (eventId: number) =>
      [...queryKeys.events.detail(eventId), 'attendance'] as const,
    statistics: (eventId: number) =>
      [...queryKeys.events.detail(eventId), 'statistics'] as const,
  },

  // Analytics keys
  analytics: {
    all: () => ['analytics'] as const,
    dashboard: (params: Record<string, unknown>) =>
      [...queryKeys.analytics.all(), 'dashboard', params] as const,
    churchStats: (churchId: number) =>
      [...queryKeys.analytics.all(), 'church', churchId] as const,
    memberGrowth: (params: Record<string, unknown>) =>
      [...queryKeys.analytics.all(), 'growth', params] as const,
    genderDistribution: (params: Record<string, unknown>) =>
      [...queryKeys.analytics.all(), 'gender', params] as const,
  },
} as const;

/**
 * Utility function for cache invalidation
 * Properly handles readonly arrays from query keys
 */
export const invalidateQueries = (
  client: QueryClient,
  keys: readonly unknown[]
) => {
  return client.invalidateQueries({ queryKey: [...keys] });
};

/**
 * Cache invalidation helpers
 * Provides utility functions for invalidating related cache entries
 */
export const cacheUtils = {
  /**
   * Invalidate all member-related queries
   */
  invalidateMembers: () => {
    return queryClient.invalidateQueries({ queryKey: queryKeys.members.all() });
  },

  /**
   * Invalidate all church-related queries
   */
  invalidateChurches: () => {
    return queryClient.invalidateQueries({
      queryKey: queryKeys.churches.all(),
    });
  },

  /**
   * Invalidate all event-related queries
   */
  invalidateEvents: () => {
    return queryClient.invalidateQueries({ queryKey: queryKeys.events.all() });
  },

  /**
   * Invalidate all analytics queries
   */
  invalidateAnalytics: () => {
    return queryClient.invalidateQueries({
      queryKey: queryKeys.analytics.all(),
    });
  },

  /**
   * Invalidate queries for a specific church and related data
   */
  invalidateChurchData: (churchId: number) => {
    return Promise.all([
      queryClient.invalidateQueries({
        queryKey: queryKeys.churches.detail(churchId),
      }),
      queryClient.invalidateQueries({
        queryKey: queryKeys.members.byChurch(churchId),
      }),
      queryClient.invalidateQueries({
        queryKey: queryKeys.events.byChurch(churchId),
      }),
      queryClient.invalidateQueries({
        queryKey: queryKeys.analytics.churchStats(churchId),
      }),
    ]);
  },

  /**
   * Prefetch commonly accessed data
   */
  prefetchCommonData: async () => {
    // Prefetch active churches for quick access
    await queryClient.prefetchQuery({
      queryKey: queryKeys.churches.active(),
      staleTime: 10 * 60 * 1000, // 10 minutes
    });

    // Prefetch dashboard analytics
    await queryClient.prefetchQuery({
      queryKey: queryKeys.analytics.dashboard({}),
      staleTime: 5 * 60 * 1000, // 5 minutes
    });
  },
};
