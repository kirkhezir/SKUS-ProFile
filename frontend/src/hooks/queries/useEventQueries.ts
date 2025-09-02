import {
  useQuery,
  useMutation,
  useQueryClient,
  useInfiniteQuery,
} from '@tanstack/react-query';
import { eventService } from '@/services/api';
import { queryKeys, cacheUtils } from '@/lib/query-config';
import type {
  Event,
  EventType,
  EventQueryParams,
  PaginatedResponse,
} from '@/types/api';
import type { EventUpdate } from '@/services/api/events';

/**
 * Hook for getting paginated list of events
 */
export function useEvents(
  params: EventQueryParams & {
    page?: number;
    limit?: number;
    search?: string;
    is_active?: boolean;
  } = {}
) {
  return useQuery({
    queryKey: queryKeys.events.list(params as Record<string, unknown>),
    queryFn: () => eventService.getEvents(params),
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
}

/**
 * Hook for infinite scrolling events list
 */
export function useEventsInfinite(baseParams: EventQueryParams = {}) {
  return useInfiniteQuery({
    queryKey: [...queryKeys.events.lists(), 'infinite', baseParams],
    queryFn: ({ pageParam = 1 }) =>
      eventService.getEvents({ ...baseParams, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (lastPage: PaginatedResponse<Event>) => {
      return lastPage.pagination.has_next
        ? lastPage.pagination.page + 1
        : undefined;
    },
    staleTime: 2 * 60 * 1000,
  });
}

/**
 * Hook for getting a single event by ID
 */
export function useEvent(id: number, enabled = true) {
  return useQuery({
    queryKey: queryKeys.events.detail(id),
    queryFn: () => eventService.getEvent(id),
    enabled: enabled && !!id,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

/**
 * Hook for getting upcoming events
 */
export function useUpcomingEvents(
  params: {
    church_id?: number;
    limit?: number;
    days_ahead?: number;
  } = {}
) {
  return useQuery({
    queryKey: queryKeys.events.upcoming(params as Record<string, unknown>),
    queryFn: () => eventService.getUpcomingEvents(params),
    staleTime: 60 * 1000, // 1 minute - upcoming events are time-sensitive
  });
}

/**
 * Hook for getting past events
 */
export function usePastEvents(
  params: {
    church_id?: number;
    limit?: number;
    days_back?: number;
  } = {}
) {
  return useQuery({
    queryKey: queryKeys.events.past(params as Record<string, unknown>),
    queryFn: () => eventService.getPastEvents(params),
    staleTime: 10 * 60 * 1000, // 10 minutes - past events don't change
  });
}

/**
 * Hook for getting events by church
 */
export function useChurchEvents(
  churchId: number,
  params: Omit<EventQueryParams, 'church_id'> & {
    page?: number;
    limit?: number;
    is_active?: boolean;
  } = {}
) {
  return useQuery({
    queryKey: queryKeys.events.byChurch(churchId),
    queryFn: () => eventService.getChurchEvents(churchId, params),
    enabled: !!churchId,
    staleTime: 2 * 60 * 1000,
  });
}

/**
 * Hook for getting events by type
 */
export function useEventsByType(eventType: EventType, churchId?: number) {
  return useQuery({
    queryKey: queryKeys.events.byType(eventType),
    queryFn: () => eventService.getEventsByType(eventType, churchId),
    enabled: !!eventType,
    staleTime: 5 * 60 * 1000,
  });
}

/**
 * Hook for searching events
 */
export function useSearchEvents(
  query: string,
  churchId?: number,
  enabled = true
) {
  return useQuery({
    queryKey: [...queryKeys.events.all(), 'search', query, churchId || 'all'],
    queryFn: () => eventService.searchEvents(query, churchId),
    enabled: enabled && query.length >= 2,
    staleTime: 30 * 1000, // 30 seconds for search results
  });
}

/**
 * Hook for getting event registrations
 */
export function useEventRegistrations(eventId: number, enabled = true) {
  return useQuery({
    queryKey: queryKeys.events.registrations(eventId),
    queryFn: () => eventService.getEventRegistrations(eventId),
    enabled: enabled && !!eventId,
    staleTime: 30 * 1000, // 30 seconds - registrations change frequently
  });
}

/**
 * Hook for getting event attendance
 */
export function useEventAttendance(eventId: number, enabled = true) {
  return useQuery({
    queryKey: queryKeys.events.attendance(eventId),
    queryFn: () => eventService.getEventAttendance(eventId),
    enabled: enabled && !!eventId,
    staleTime: 30 * 1000,
  });
}

/**
 * Hook for getting event statistics
 */
export function useEventStatistics(eventId: number, enabled = true) {
  return useQuery({
    queryKey: queryKeys.events.statistics(eventId),
    queryFn: () => eventService.getEventStatistics(eventId),
    enabled: enabled && !!eventId,
    staleTime: 2 * 60 * 1000,
  });
}

/**
 * Hook for creating a new event
 */
export function useCreateEvent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (eventData: Parameters<typeof eventService.createEvent>[0]) =>
      eventService.createEvent(eventData),
    onSuccess: (newEvent: Event) => {
      // Invalidate and refetch events list
      cacheUtils.invalidateEvents();

      // Add the new event to cache
      queryClient.setQueryData(queryKeys.events.detail(newEvent.id), newEvent);

      // Invalidate church-specific data
      if (newEvent.church.id) {
        cacheUtils.invalidateChurchData(newEvent.church.id);
      }
    },
  });
}

/**
 * Hook for updating an event
 */
export function useUpdateEvent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: EventUpdate }) =>
      eventService.updateEvent(id, data),
    onSuccess: (updatedEvent: Event, { id }) => {
      // Update the event in cache
      queryClient.setQueryData(queryKeys.events.detail(id), updatedEvent);

      // Invalidate events lists
      queryClient.invalidateQueries({ queryKey: queryKeys.events.lists() });

      // Invalidate church data if applicable
      if (updatedEvent.church.id) {
        cacheUtils.invalidateChurchData(updatedEvent.church.id);
      }
    },
  });
}

/**
 * Hook for deleting an event
 */
export function useDeleteEvent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => eventService.deleteEvent(id),
    onSuccess: (_, id) => {
      // Remove the event from cache
      queryClient.removeQueries({ queryKey: queryKeys.events.detail(id) });

      // Invalidate events lists
      cacheUtils.invalidateEvents();

      // Invalidate analytics
      cacheUtils.invalidateAnalytics();
    },
  });
}

/**
 * Hook for registering a member for an event
 */
export function useRegisterForEvent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      eventId,
      memberId,
    }: {
      eventId: number;
      memberId: number;
    }) => eventService.registerMemberForEvent(eventId, memberId),
    onSuccess: (_, { eventId }) => {
      // Invalidate event registrations
      queryClient.invalidateQueries({
        queryKey: queryKeys.events.registrations(eventId),
      });

      // Invalidate event statistics
      queryClient.invalidateQueries({
        queryKey: queryKeys.events.statistics(eventId),
      });
    },
  });
}

/**
 * Hook for unregistering from an event
 */
export function useUnregisterFromEvent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      eventId,
      memberId,
    }: {
      eventId: number;
      memberId: number;
    }) => eventService.unregisterMemberFromEvent(eventId, memberId),
    onSuccess: (_, { eventId }) => {
      // Invalidate event registrations
      queryClient.invalidateQueries({
        queryKey: queryKeys.events.registrations(eventId),
      });

      // Invalidate event statistics
      queryClient.invalidateQueries({
        queryKey: queryKeys.events.statistics(eventId),
      });
    },
  });
}

/**
 * Hook for recording event attendance
 */
export function useRecordAttendance() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      eventId,
      memberIds,
    }: {
      eventId: number;
      memberIds: number[];
    }) => eventService.recordAttendance(eventId, memberIds),
    onSuccess: (_, { eventId }) => {
      // Invalidate event attendance
      queryClient.invalidateQueries({
        queryKey: queryKeys.events.attendance(eventId),
      });

      // Invalidate event statistics
      queryClient.invalidateQueries({
        queryKey: queryKeys.events.statistics(eventId),
      });

      // Invalidate analytics as attendance affects metrics
      cacheUtils.invalidateAnalytics();
    },
  });
}
