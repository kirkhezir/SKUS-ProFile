import { useMutation, useQueryClient } from '@tanstack/react-query';
import { churchService } from '@/services/api';
import { queryKeys, invalidateQueries } from '@/lib/query-config';
import type { CreateChurchData, UpdateChurchData, Church } from '@/types/api';

/**
 * Mutation for creating a new church
 */
export function useCreateChurchMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateChurchData) => churchService.createChurch(data),
    onSuccess: newChurch => {
      // Invalidate church lists and analytics
      invalidateQueries(queryClient, [
        queryKeys.churches.all(),
        queryKeys.analytics.all(),
      ]);

      // Optimistically add to church list cache
      queryClient.setQueryData(
        queryKeys.churches.list({}),
        (old: { data?: Church[]; meta?: { total: number } } | undefined) => {
          if (old?.data) {
            return {
              ...old,
              data: [newChurch, ...old.data],
              meta: old.meta
                ? {
                    ...old.meta,
                    total: old.meta.total + 1,
                  }
                : undefined,
            };
          }
          return old;
        }
      );
    },
  });
}

/**
 * Mutation for updating an existing church
 */
export function useUpdateChurchMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateChurchData }) =>
      churchService.updateChurch(id, data),
    onSuccess: updatedChurch => {
      // Update the specific church in cache
      queryClient.setQueryData(
        queryKeys.churches.detail(updatedChurch.id),
        updatedChurch
      );

      // Update church in list cache
      queryClient.setQueryData(
        queryKeys.churches.list({}),
        (
          old:
            | {
                pages?: Array<{ data: Church[]; meta: { total: number } }>;
                data?: Church[];
                meta?: { total: number };
              }
            | undefined
        ) => {
          if (old?.data) {
            return {
              ...old,
              data: old.data.map((church: Church) =>
                church.id === updatedChurch.id ? updatedChurch : church
              ),
            };
          }
          return old;
        }
      );

      // Invalidate analytics that might be affected
      invalidateQueries(queryClient, [queryKeys.analytics.all()]);
    },
  });
}

/**
 * Mutation for deleting a church
 */
export function useDeleteChurchMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => churchService.deleteChurch(id),
    onSuccess: (_, deletedId) => {
      // Remove from cache
      queryClient.removeQueries({
        queryKey: queryKeys.churches.detail(deletedId),
      });
      queryClient.removeQueries({
        queryKey: queryKeys.churches.stats(deletedId),
      });

      // Remove from list cache
      queryClient.setQueryData(
        queryKeys.churches.list({}),
        (
          old:
            | {
                pages?: Array<{ data: Church[]; meta: { total: number } }>;
                data?: Church[];
                meta?: { total: number };
              }
            | undefined
        ) => {
          if (old?.data) {
            return {
              ...old,
              data: old.data.filter(
                (church: Church) => church.id !== deletedId
              ),
              meta: {
                ...old.meta,
                total: (old.meta?.total || 0) - 1,
              },
            };
          }
          return old;
        }
      );

      // Invalidate related queries
      invalidateQueries(queryClient, [
        queryKeys.members.all(), // Members might be affected
        queryKeys.events.all(), // Events might be affected
        queryKeys.analytics.all(),
      ]);
    },
  });
}

/**
 * Mutation for activating a church
 */
export function useActivateChurchMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => churchService.activateChurch(id),
    onSuccess: updatedChurch => {
      // Update the specific church in cache
      queryClient.setQueryData(
        queryKeys.churches.detail(updatedChurch.id),
        updatedChurch
      );

      // Update church status in list cache
      queryClient.setQueryData(
        queryKeys.churches.list({}),
        (
          old:
            | {
                pages?: Array<{ data: Church[]; meta: { total: number } }>;
                data?: Church[];
                meta?: { total: number };
              }
            | undefined
        ) => {
          if (old?.data) {
            return {
              ...old,
              data: old.data.map((church: Church) =>
                church.id === updatedChurch.id ? updatedChurch : church
              ),
            };
          }
          return old;
        }
      );

      // Invalidate analytics
      invalidateQueries(queryClient, [queryKeys.analytics.all()]);
    },
  });
}

/**
 * Mutation for deactivating a church
 */
export function useDeactivateChurchMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => churchService.deactivateChurch(id),
    onSuccess: updatedChurch => {
      // Update the specific church in cache
      queryClient.setQueryData(
        queryKeys.churches.detail(updatedChurch.id),
        updatedChurch
      );

      // Update church status in list cache
      queryClient.setQueryData(
        queryKeys.churches.list({}),
        (
          old:
            | {
                pages?: Array<{ data: Church[]; meta: { total: number } }>;
                data?: Church[];
                meta?: { total: number };
              }
            | undefined
        ) => {
          if (old?.data) {
            return {
              ...old,
              data: old.data.map((church: Church) =>
                church.id === updatedChurch.id ? updatedChurch : church
              ),
            };
          }
          return old;
        }
      );

      // Invalidate analytics
      invalidateQueries(queryClient, [queryKeys.analytics.all()]);
    },
  });
}
