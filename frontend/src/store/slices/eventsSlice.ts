import type { StateCreator } from 'zustand';
import type {
  RootStore,
  EventsState,
  EventsActions,
  Event,
  CreateEventDTO,
  UpdateEventDTO,
  QueryParams,
} from '../types';

// Events slice type combining state and actions
export interface EventsSlice extends EventsState, EventsActions {}

// Create events slice
export const createEventsSlice: StateCreator<
  RootStore,
  [['zustand/immer', never]],
  [],
  EventsSlice
> = (set, get) => ({
  // Initial state
  events: [],
  upcomingEvents: [],
  currentEvent: null,
  isLoading: false,
  error: null,
  filters: {
    dateRange: null,
    eventType: 'all',
    church: 'all',
  },

  // Actions
  fetchEvents: async (params?: QueryParams) => {
    set(state => {
      state.events.isLoading = true;
      state.events.error = null;
    });

    // Set global loading state
    get().setLoading('events', true);

    try {
      // TODO: Replace with actual API call
      const events = await mockFetchEvents(params);

      set(state => {
        state.events.events = events;
        state.events.isLoading = false;
      });
    } catch (error) {
      set(state => {
        state.events.isLoading = false;
        state.events.error =
          error instanceof Error ? error.message : 'Failed to fetch events';
      });

      get().addNotification({
        type: 'error',
        title: 'Error Loading Events',
        message:
          error instanceof Error ? error.message : 'Failed to fetch events',
        duration: 5000,
      });
    } finally {
      get().setLoading('events', false);
    }
  },

  fetchUpcomingEvents: async () => {
    set(state => {
      state.events.isLoading = true;
      state.events.error = null;
    });

    try {
      // TODO: Replace with actual API call
      const upcomingEvents = await mockFetchUpcomingEvents();

      set(state => {
        state.events.upcomingEvents = upcomingEvents;
        state.events.isLoading = false;
      });
    } catch (error) {
      set(state => {
        state.events.isLoading = false;
        state.events.error =
          error instanceof Error
            ? error.message
            : 'Failed to fetch upcoming events';
      });
    }
  },

  addEvent: async (eventData: CreateEventDTO) => {
    set(state => {
      state.events.isLoading = true;
      state.events.error = null;
    });

    try {
      // TODO: Replace with actual API call
      const newEvent = await mockAddEvent(eventData);

      set(state => {
        state.events.events.push(newEvent);
        // Add to upcoming events if it's in the future
        const eventDate = new Date(newEvent.startDate);
        if (eventDate > new Date()) {
          state.events.upcomingEvents.push(newEvent);
        }
        state.events.isLoading = false;
      });

      // Close add event modal
      get().closeModal('addEvent');

      get().addNotification({
        type: 'success',
        title: 'Event Added',
        message: `${eventData.title} has been added successfully`,
        duration: 3000,
      });
    } catch (error) {
      set(state => {
        state.events.isLoading = false;
        state.events.error =
          error instanceof Error ? error.message : 'Failed to add event';
      });

      get().addNotification({
        type: 'error',
        title: 'Error Adding Event',
        message: error instanceof Error ? error.message : 'Failed to add event',
        duration: 5000,
      });
    }
  },

  updateEvent: async (id: string, updates: UpdateEventDTO) => {
    set(state => {
      state.events.isLoading = true;
      state.events.error = null;
    });

    try {
      // TODO: Replace with actual API call
      const updatedEvent = await mockUpdateEvent(id, updates);

      set(state => {
        const index = state.events.events.findIndex(e => e.id === id);
        if (index !== -1) {
          state.events.events[index] = updatedEvent;
        }

        // Update in upcoming events if present
        const upcomingIndex = state.events.upcomingEvents.findIndex(
          e => e.id === id
        );
        if (upcomingIndex !== -1) {
          const eventDate = new Date(updatedEvent.startDate);
          if (eventDate > new Date()) {
            state.events.upcomingEvents[upcomingIndex] = updatedEvent;
          } else {
            // Remove from upcoming if date has passed
            state.events.upcomingEvents = state.events.upcomingEvents.filter(
              e => e.id !== id
            );
          }
        }

        // Update current event if it's the one being updated
        if (state.events.currentEvent?.id === id) {
          state.events.currentEvent = updatedEvent;
        }

        state.events.isLoading = false;
      });

      // Close edit event modal
      get().closeModal('editEvent');

      get().addNotification({
        type: 'success',
        title: 'Event Updated',
        message: `${updatedEvent.title} has been updated successfully`,
        duration: 3000,
      });
    } catch (error) {
      set(state => {
        state.events.isLoading = false;
        state.events.error =
          error instanceof Error ? error.message : 'Failed to update event';
      });

      get().addNotification({
        type: 'error',
        title: 'Error Updating Event',
        message:
          error instanceof Error ? error.message : 'Failed to update event',
        duration: 5000,
      });
    }
  },

  deleteEvent: async (id: string) => {
    const eventToDelete = get().events.events.find(e => e.id === id);

    set(state => {
      state.events.isLoading = true;
      state.events.error = null;
    });

    try {
      // TODO: Replace with actual API call
      await mockDeleteEvent(id);

      set(state => {
        state.events.events = state.events.events.filter(e => e.id !== id);
        state.events.upcomingEvents = state.events.upcomingEvents.filter(
          e => e.id !== id
        );

        // Clear current event if it's the one being deleted
        if (state.events.currentEvent?.id === id) {
          state.events.currentEvent = null;
        }

        state.events.isLoading = false;
      });

      get().addNotification({
        type: 'success',
        title: 'Event Deleted',
        message: eventToDelete
          ? `${eventToDelete.title} has been deleted`
          : 'Event has been deleted successfully',
        duration: 3000,
      });
    } catch (error) {
      set(state => {
        state.events.isLoading = false;
        state.events.error =
          error instanceof Error ? error.message : 'Failed to delete event';
      });

      get().addNotification({
        type: 'error',
        title: 'Error Deleting Event',
        message:
          error instanceof Error ? error.message : 'Failed to delete event',
        duration: 5000,
      });
    }
  },

  setCurrentEvent: (event: Event | null) => {
    set(state => {
      state.events.currentEvent = event;
    });
  },

  setFilters: (filters: Partial<EventsState['filters']>) => {
    set(state => {
      state.events.filters = { ...state.events.filters, ...filters };
    });

    // Refetch events with new filters
    get().fetchEvents({
      filters: {
        eventType:
          get().events.filters.eventType !== 'all'
            ? get().events.filters.eventType
            : undefined,
        church:
          get().events.filters.church !== 'all'
            ? get().events.filters.church
            : undefined,
        dateRange: get().events.filters.dateRange,
      },
    });
  },

  clearError: () => {
    set(state => {
      state.events.error = null;
    });
  },
});

// Mock API functions (to be replaced with actual API calls)
async function mockFetchEvents(_params?: QueryParams): Promise<Event[]> {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 700));

  const mockEvents: Event[] = [
    {
      id: '1',
      title: 'Sunday Service',
      description: 'Weekly Sunday worship service',
      eventType: 'service',
      startDate: '2024-09-08T10:00:00Z',
      endDate: '2024-09-08T11:30:00Z',
      location: 'Main Sanctuary',
      churchId: '1',
      organizerId: '1',
      attendees: ['1', '2'],
      registrationRequired: false,
      status: 'published',
      createdAt: '2024-09-01T00:00:00Z',
      updatedAt: '2024-09-01T00:00:00Z',
    },
    {
      id: '2',
      title: 'Bible Study',
      description: 'Weekly Bible study and discussion',
      eventType: 'meeting',
      startDate: '2024-09-10T19:00:00Z',
      endDate: '2024-09-10T20:30:00Z',
      location: 'Fellowship Hall',
      churchId: '1',
      organizerId: '1',
      attendees: ['1'],
      maxAttendees: 25,
      registrationRequired: true,
      status: 'published',
      createdAt: '2024-09-01T00:00:00Z',
      updatedAt: '2024-09-01T00:00:00Z',
    },
  ];

  return mockEvents;
}

async function mockFetchUpcomingEvents(): Promise<Event[]> {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 500));

  // Return events that are in the future
  const allEvents = await mockFetchEvents();
  const now = new Date();

  return allEvents.filter(event => new Date(event.startDate) > now);
}

async function mockAddEvent(eventData: CreateEventDTO): Promise<Event> {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 500));

  const newEvent: Event = {
    id: `event-${Date.now()}`,
    ...eventData,
    organizerId: '1', // Mock organizer
    attendees: [],
    status: 'published',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  return newEvent;
}

async function mockUpdateEvent(
  id: string,
  updates: UpdateEventDTO
): Promise<Event> {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 500));

  // Get current event (in real app, this would come from API)
  const currentEvent = {
    id,
    title: 'Sunday Service',
    description: 'Weekly Sunday worship service',
    eventType: 'service' as const,
    startDate: '2024-09-08T10:00:00Z',
    endDate: '2024-09-08T11:30:00Z',
    location: 'Main Sanctuary',
    churchId: '1',
    organizerId: '1',
    attendees: ['1', '2'],
    registrationRequired: false,
    status: 'published' as const,
    createdAt: '2024-09-01T00:00:00Z',
    updatedAt: new Date().toISOString(),
  };

  return { ...currentEvent, ...updates };
}

async function mockDeleteEvent(id: string): Promise<void> {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 500));

  // In real implementation, this would make an API call
  console.log(`Deleting event with ID: ${id}`);
}
