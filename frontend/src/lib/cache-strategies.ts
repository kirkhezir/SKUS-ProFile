import { QueryClient } from '@tanstack/react-query';
import { queryKeys } from './query-config';

/**
 * Advanced caching strategies and utilities for optimal data management
 */

// Cache time constants for different data types
export const CACHE_TIMES = {
  IMMEDIATE: 0,
  SHORT: 30 * 1000, // 30 seconds
  MEDIUM: 5 * 60 * 1000, // 5 minutes
  LONG: 15 * 60 * 1000, // 15 minutes
  VERY_LONG: 60 * 60 * 1000, // 1 hour
  STATIC: 24 * 60 * 60 * 1000, // 24 hours
} as const;

// Stale time constants - when data is considered stale
export const STALE_TIMES = {
  IMMEDIATE: 0,
  REAL_TIME: 10 * 1000, // 10 seconds
  DYNAMIC: 2 * 60 * 1000, // 2 minutes
  SEMI_STATIC: 10 * 60 * 1000, // 10 minutes
  STATIC: 30 * 60 * 1000, // 30 minutes
} as const;

/**
 * Prefetch strategies for different data patterns
 */
export class CacheManager {
  constructor(private queryClient: QueryClient) {}

  /**
   * Prefetch user's primary data on login
   */
  async prefetchUserData() {
    const prefetchPromises = [
      // User profile
      this.queryClient.prefetchQuery({
        queryKey: queryKeys.auth.me(),
        staleTime: STALE_TIMES.SEMI_STATIC,
      }),

      // User's churches (if admin/manager)
      this.queryClient.prefetchQuery({
        queryKey: queryKeys.churches.list({}),
        staleTime: STALE_TIMES.SEMI_STATIC,
      }),

      // Recent members
      this.queryClient.prefetchQuery({
        queryKey: queryKeys.members.list({
          limit: 20,
          sort: 'created_at:desc',
        }),
        staleTime: STALE_TIMES.DYNAMIC,
      }),

      // Upcoming events
      this.queryClient.prefetchQuery({
        queryKey: queryKeys.events.upcoming({}),
        staleTime: STALE_TIMES.DYNAMIC,
      }),

      // Dashboard analytics
      this.queryClient.prefetchQuery({
        queryKey: queryKeys.analytics.dashboard({}),
        staleTime: STALE_TIMES.DYNAMIC,
      }),
    ];

    await Promise.allSettled(prefetchPromises);
  }

  /**
   * Prefetch church-specific data when church is selected
   */
  async prefetchChurchData(churchId: number) {
    const prefetchPromises = [
      // Church details
      this.queryClient.prefetchQuery({
        queryKey: queryKeys.churches.detail(churchId),
        staleTime: STALE_TIMES.SEMI_STATIC,
      }),

      // Church statistics
      this.queryClient.prefetchQuery({
        queryKey: queryKeys.churches.stats(churchId),
        staleTime: STALE_TIMES.DYNAMIC,
      }),

      // Church members
      this.queryClient.prefetchQuery({
        queryKey: queryKeys.members.list({ churchId, limit: 50 }),
        staleTime: STALE_TIMES.DYNAMIC,
      }),

      // Church events
      this.queryClient.prefetchQuery({
        queryKey: queryKeys.events.list({ churchId, limit: 20 }),
        staleTime: STALE_TIMES.DYNAMIC,
      }),

      // Church analytics
      this.queryClient.prefetchQuery({
        queryKey: queryKeys.analytics.churchStats(churchId),
        staleTime: STALE_TIMES.DYNAMIC,
      }),
    ];

    await Promise.allSettled(prefetchPromises);
  }

  /**
   * Intelligent cache invalidation based on data relationships
   */
  invalidateRelatedData(
    entityType: string,
    entityId?: number,
    churchId?: number
  ) {
    const invalidationMap: Record<string, () => (readonly string[])[]> = {
      member: () => [
        queryKeys.members.all(),
        queryKeys.analytics.all(),
        ...(churchId
          ? [['churches', 'detail', churchId.toString(), 'statistics']]
          : []),
      ],
      church: () => [
        queryKeys.churches.all(),
        queryKeys.members.all(),
        queryKeys.events.all(),
        queryKeys.analytics.all(),
      ],
      event: () => [
        queryKeys.events.all(),
        queryKeys.analytics.all(),
        ...(churchId
          ? [['churches', 'detail', churchId.toString(), 'statistics']]
          : []),
      ],
      attendance: () => [
        queryKeys.analytics.all(),
        ...(entityId
          ? [['events', 'detail', entityId.toString(), 'attendance']]
          : []),
      ],
    };

    const getQueriesToInvalidate = invalidationMap[entityType];
    if (getQueriesToInvalidate) {
      const queriesToInvalidate = getQueriesToInvalidate();
      queriesToInvalidate.forEach(queryKey => {
        this.queryClient.invalidateQueries({ queryKey: [...queryKey] });
      });
    }
  }

  /**
   * Optimistic update helper for list operations
   */
  optimisticListUpdate<T>(
    queryKey: string[],
    newItem: T,
    operation: 'add' | 'update' | 'remove',
    getId: (item: T) => number | string
  ) {
    this.queryClient.setQueryData(
      queryKey,
      (
        old:
          | {
              pages?: Array<{ data: T[]; meta: { total: number } }>;
              data?: T[];
              meta?: { total: number };
            }
          | undefined
      ) => {
        if (!old) return old;

        if (old.pages) {
          // Handle infinite queries
          const newPages = [...old.pages];
          const firstPage = newPages[0];

          switch (operation) {
            case 'add':
              firstPage.data = [newItem, ...firstPage.data];
              firstPage.meta = {
                ...firstPage.meta,
                total: firstPage.meta.total + 1,
              };
              break;
            case 'update':
              firstPage.data = firstPage.data.map((item: T) =>
                getId(item) === getId(newItem) ? newItem : item
              );
              break;
            case 'remove':
              firstPage.data = firstPage.data.filter(
                (item: T) => getId(item) !== getId(newItem)
              );
              firstPage.meta = {
                ...firstPage.meta,
                total: firstPage.meta.total - 1,
              };
              break;
          }

          return { ...old, pages: newPages };
        } else if (old.data) {
          // Handle regular list queries
          switch (operation) {
            case 'add':
              return {
                ...old,
                data: [newItem, ...old.data],
                meta: { ...old.meta, total: (old.meta?.total || 0) + 1 },
              };
            case 'update':
              return {
                ...old,
                data: old.data.map((item: T) =>
                  getId(item) === getId(newItem) ? newItem : item
                ),
              };
            case 'remove':
              return {
                ...old,
                data: old.data.filter(
                  (item: T) => getId(item) !== getId(newItem)
                ),
                meta: { ...old.meta, total: (old.meta?.total || 0) - 1 },
              };
          }
        }

        return old;
      }
    );
  }

  /**
   * Cache warming strategy for predictive loading
   */
  async warmCache(permissions: string[]) {
    if (permissions.includes('view_analytics')) {
      // Pre-load analytics for users who can view them
      this.queryClient.prefetchQuery({
        queryKey: queryKeys.analytics.dashboard({}),
        staleTime: STALE_TIMES.DYNAMIC,
      });
    }

    if (permissions.includes('manage_members')) {
      // Pre-load recent members for managers
      this.queryClient.prefetchQuery({
        queryKey: queryKeys.members.list({
          limit: 10,
          sort: 'updated_at:desc',
        }),
        staleTime: STALE_TIMES.DYNAMIC,
      });
    }

    if (permissions.includes('manage_events')) {
      // Pre-load upcoming events for event managers
      this.queryClient.prefetchQuery({
        queryKey: queryKeys.events.upcoming({}),
        staleTime: STALE_TIMES.DYNAMIC,
      });
    }
  }

  /**
   * Memory management - clear old/unused data
   */
  performCacheCleanup() {
    // Remove old query data (older than 1 hour for most queries)
    this.queryClient.clear();

    // Alternatively, selective cleanup:
    // this.queryClient.removeQueries({
    //   predicate: (query) => {
    //     return query.state.dataUpdatedAt < Date.now() - 60 * 60 * 1000; // 1 hour
    //   },
    // });
  }

  /**
   * Background refresh strategy
   */
  setupBackgroundRefresh() {
    // Refresh critical data every 5 minutes when app is active
    setInterval(
      () => {
        if (document.visibilityState === 'visible') {
          this.queryClient.invalidateQueries({
            queryKey: queryKeys.analytics.dashboard({}),
            refetchType: 'active',
          });

          this.queryClient.invalidateQueries({
            queryKey: queryKeys.events.upcoming({}),
            refetchType: 'active',
          });
        }
      },
      5 * 60 * 1000
    ); // 5 minutes
  }
}

/**
 * Cache persistence configuration
 */
export const createCachePersister = () => {
  // Note: This would integrate with @tanstack/react-query-persist-client
  // for persisting cache to localStorage/IndexedDB
  return {
    persistClient: {
      buster: 'memberhub-v1', // Change this to invalidate all cached data
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
    },
  };
};

/**
 * Query error retry strategy
 */
export const retryConfig = {
  retry: (
    failureCount: number,
    error: Error & { response?: { status: number } }
  ) => {
    // Don't retry 4xx errors except 408 (timeout)
    if (
      error.response?.status &&
      error.response.status >= 400 &&
      error.response.status < 500 &&
      error.response.status !== 408
    ) {
      return false;
    }

    // Don't retry more than 3 times
    if (failureCount >= 3) {
      return false;
    }

    return true;
  },

  retryDelay: (attemptIndex: number) =>
    Math.min(1000 * 2 ** attemptIndex, 30000),
};

/**
 * Default query options for different types of data
 */
export const getDefaultQueryOptions = (
  dataType: 'static' | 'dynamic' | 'realtime'
) => {
  const baseOptions = {
    retry: retryConfig.retry,
    retryDelay: retryConfig.retryDelay,
    refetchOnWindowFocus: false,
  };

  switch (dataType) {
    case 'static':
      return {
        ...baseOptions,
        staleTime: STALE_TIMES.STATIC,
        cacheTime: CACHE_TIMES.VERY_LONG,
        refetchOnWindowFocus: false,
      };

    case 'dynamic':
      return {
        ...baseOptions,
        staleTime: STALE_TIMES.DYNAMIC,
        cacheTime: CACHE_TIMES.MEDIUM,
        refetchOnWindowFocus: true,
      };

    case 'realtime':
      return {
        ...baseOptions,
        staleTime: STALE_TIMES.REAL_TIME,
        cacheTime: CACHE_TIMES.SHORT,
        refetchOnWindowFocus: true,
        refetchInterval: 30 * 1000, // 30 seconds
      };

    default:
      return baseOptions;
  }
};
