import { useMutation, useQueryClient } from '@tanstack/react-query';
import { eventService } from '@/services/api';
import { queryKeys, invalidateQueries } from '@/lib/query-config';
import type { CreateEventData, UpdateEventData, Event } from '@/types/api';

/**
 * Mutation for creating a new event
 */
export function useCreateEventMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateEventData) => eventService.createEvent(data),
    onSuccess: newEvent => {
      // Invalidate event lists and analytics
      invalidateQueries(queryClient, [
        queryKeys.events.all(),
        queryKeys.analytics.all(),
      ]);

      // Optimistically add to event list cache
      queryClient.setQueryData(
        queryKeys.events.list({ churchId: newEvent.church_id }),
        (
          old:
            | {
                pages?: Array<{ data: Event[]; meta: { total: number } }>;
                data?: Event[];
                meta?: { total: number };
              }
            | undefined
        ) => {
          if (old?.data) {
            return {
              ...old,
              data: [newEvent, ...old.data],
              meta: {
                ...old.meta,
                total: (old.meta?.total || 0) + 1,
              },
            };
          }
          return old;
        }
      );
    },
  });
}

/**
 * Mutation for updating an existing event
 */
export function useUpdateEventMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateEventData }) =>
      eventService.updateEvent(id, data),
    onSuccess: updatedEvent => {
      // Update the specific event in cache
      queryClient.setQueryData(
        queryKeys.events.detail(updatedEvent.id),
        updatedEvent
      );

      // Update event in list caches
      queryClient.setQueriesData(
        { queryKey: queryKeys.events.lists() },
        (
          oldData:
            | {
                pages?: Array<{ data: Event[]; meta: { total: number } }>;
                data?: Event[];
                meta?: { total: number };
              }
            | undefined
        ) => {
          if (oldData?.data) {
            return {
              ...oldData,
              data: oldData.data.map((event: Event) =>
                event.id === updatedEvent.id ? updatedEvent : event
              ),
            };
          }
          return oldData;
        }
      );

      // Invalidate analytics
      invalidateQueries(queryClient, [queryKeys.analytics.all()]);
    },
  });
}

/**
 * Mutation for deleting an event
 */
export function useDeleteEventMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => eventService.deleteEvent(id),
    onSuccess: (_, deletedId) => {
      // Remove from cache
      queryClient.removeQueries({
        queryKey: queryKeys.events.detail(deletedId),
      });
      queryClient.removeQueries({
        queryKey: queryKeys.events.attendance(deletedId),
      });

      // Remove from list caches
      queryClient.setQueriesData(
        { queryKey: queryKeys.events.lists() },
        (
          oldData:
            | {
                pages?: Array<{ data: Event[]; meta: { total: number } }>;
                data?: Event[];
                meta?: { total: number };
              }
            | undefined
        ) => {
          if (oldData?.data) {
            return {
              ...oldData,
              data: oldData.data.filter(
                (event: Event) => event.id !== deletedId
              ),
              meta: {
                ...oldData.meta,
                total: (oldData.meta?.total || 0) - 1,
              },
            };
          }
          return oldData;
        }
      );

      // Invalidate analytics
      invalidateQueries(queryClient, [queryKeys.analytics.all()]);
    },
  });
}
