import {
  useQuery,
  useMutation,
  useQueryClient,
  useInfiniteQuery,
} from '@tanstack/react-query';
import { churchService } from '@/services/api';
import { queryKeys, cacheUtils } from '@/lib/query-config';
import type { ChurchWithStats, PaginatedResponse } from '@/types/api';
import type {
  ChurchCreate,
  ChurchUpdate,
  ChurchQueryParams,
} from '@/services/api/churches';

/**
 * Hook for getting paginated list of churches
 */
export function useChurches(params: ChurchQueryParams = {}) {
  return useQuery({
    queryKey: queryKeys.churches.list(params as Record<string, unknown>),
    queryFn: () => churchService.getChurches(params),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

/**
 * Hook for infinite scrolling churches list
 */
export function useChurchesInfinite(baseParams: ChurchQueryParams = {}) {
  return useInfiniteQuery({
    queryKey: [...queryKeys.churches.lists(), 'infinite', baseParams],
    queryFn: ({ pageParam = 1 }) =>
      churchService.getChurches({ ...baseParams, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (lastPage: PaginatedResponse<ChurchWithStats>) => {
      return lastPage.pagination.has_next
        ? lastPage.pagination.page + 1
        : undefined;
    },
    staleTime: 5 * 60 * 1000,
  });
}

/**
 * Hook for getting a single church by ID
 */
export function useChurch(id: number, enabled = true) {
  return useQuery({
    queryKey: queryKeys.churches.detail(id),
    queryFn: () => churchService.getChurch(id),
    enabled: enabled && !!id,
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
}

/**
 * Hook for getting church summary by ID
 */
export function useChurchSummary(id: number, enabled = true) {
  return useQuery({
    queryKey: [...queryKeys.churches.detail(id), 'summary'],
    queryFn: () => churchService.getChurchSummary(id),
    enabled: enabled && !!id,
    staleTime: 10 * 60 * 1000,
  });
}

/**
 * Hook for getting active churches
 */
export function useActiveChurches() {
  return useQuery({
    queryKey: queryKeys.churches.active(),
    queryFn: () => churchService.getActiveChurches(),
    staleTime: 10 * 60 * 1000, // 10 minutes - active churches don't change frequently
  });
}

/**
 * Hook for searching churches
 */
export function useSearchChurches(query: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.churches.search(query),
    queryFn: () => churchService.searchChurches(query),
    enabled: enabled && query.length >= 2,
    staleTime: 60 * 1000, // 1 minute for search results
  });
}

/**
 * Hook for getting church statistics
 */
export function useChurchStatistics(id: number, enabled = true) {
  return useQuery({
    queryKey: queryKeys.churches.statistics(id),
    queryFn: () => churchService.getChurchStatistics(id),
    enabled: enabled && !!id,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

/**
 * Hook for getting church performance metrics
 */
export function useChurchPerformance(
  id: number,
  timeframe: 'week' | 'month' | 'quarter' | 'year' = 'month',
  enabled = true
) {
  return useQuery({
    queryKey: queryKeys.churches.performance(id, timeframe),
    queryFn: () => churchService.getChurchPerformanceMetrics(id, timeframe),
    enabled: enabled && !!id,
    staleTime: 5 * 60 * 1000,
  });
}

/**
 * Hook for getting churches with member count
 */
export function useChurchesWithMemberCount() {
  return useQuery({
    queryKey: [...queryKeys.churches.all(), 'member-counts'],
    queryFn: () => churchService.getChurchesWithMemberCount(),
    staleTime: 5 * 60 * 1000,
  });
}

/**
 * Hook for creating a new church
 */
export function useCreateChurch() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (churchData: ChurchCreate) =>
      churchService.createChurch(churchData),
    onSuccess: (newChurch: ChurchWithStats) => {
      // Invalidate and refetch churches list
      cacheUtils.invalidateChurches();

      // Add the new church to cache
      queryClient.setQueryData(
        queryKeys.churches.detail(newChurch.id),
        newChurch
      );

      // Invalidate analytics as new church affects overall stats
      cacheUtils.invalidateAnalytics();
    },
  });
}

/**
 * Hook for updating a church
 */
export function useUpdateChurch() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: ChurchUpdate }) =>
      churchService.updateChurch(id, data),
    onSuccess: (updatedChurch: ChurchWithStats, { id }) => {
      // Update the church in cache
      queryClient.setQueryData(queryKeys.churches.detail(id), updatedChurch);

      // Invalidate churches lists to reflect changes
      queryClient.invalidateQueries({ queryKey: queryKeys.churches.lists() });

      // Invalidate church-specific data
      cacheUtils.invalidateChurchData(id);
    },
  });
}

/**
 * Hook for deleting a church
 */
export function useDeleteChurch() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => churchService.deleteChurch(id),
    onSuccess: (_, id) => {
      // Remove the church from cache
      queryClient.removeQueries({ queryKey: queryKeys.churches.detail(id) });

      // Invalidate churches lists
      cacheUtils.invalidateChurches();

      // Invalidate analytics
      cacheUtils.invalidateAnalytics();

      // Invalidate members that belonged to this church
      cacheUtils.invalidateMembers();
    },
  });
}

/**
 * Hook for activating a church
 */
export function useActivateChurch() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => churchService.activateChurch(id),
    onSuccess: (updatedChurch: ChurchWithStats, id) => {
      // Update the church in cache
      queryClient.setQueryData(queryKeys.churches.detail(id), updatedChurch);

      // Invalidate churches lists
      queryClient.invalidateQueries({ queryKey: queryKeys.churches.lists() });

      // Invalidate active churches list
      queryClient.invalidateQueries({ queryKey: queryKeys.churches.active() });
    },
  });
}

/**
 * Hook for deactivating a church
 */
export function useDeactivateChurch() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => churchService.deactivateChurch(id),
    onSuccess: (updatedChurch: ChurchWithStats, id) => {
      // Update the church in cache
      queryClient.setQueryData(queryKeys.churches.detail(id), updatedChurch);

      // Invalidate churches lists
      queryClient.invalidateQueries({ queryKey: queryKeys.churches.lists() });

      // Invalidate active churches list
      queryClient.invalidateQueries({ queryKey: queryKeys.churches.active() });
    },
  });
}
