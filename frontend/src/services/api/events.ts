import { apiClient } from './client';
import type {
  Event,
  EventCreate,
  EventType,
  EventQueryParams,
  PaginatedResponse,
} from '@/types/api';

// Event management types
export interface EventUpdate {
  name?: string;
  description?: string;
  event_type?: EventType;
  start_datetime?: string;
  end_datetime?: string;
  location?: string;
  max_participants?: number;
  is_recurring?: boolean;
  is_active?: boolean;
  recurrence_pattern?: {
    type: 'daily' | 'weekly' | 'monthly' | 'yearly';
    interval: number;
    day_of_week?:
      | 'monday'
      | 'tuesday'
      | 'wednesday'
      | 'thursday'
      | 'friday'
      | 'saturday'
      | 'sunday';
    end_date?: string;
  };
  [key: string]: unknown; // Allow additional properties
}

export interface EventAttendance {
  id: number;
  event_id: number;
  member_id: number;
  attended_at: string;
  member: {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
  };
}

export interface EventRegistration {
  id: number;
  event_id: number;
  member_id: number;
  registered_at: string;
  status: 'REGISTERED' | 'ATTENDED' | 'CANCELLED';
  member: {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
  };
}

/**
 * Event service for handling event management operations
 */
export class EventService {
  /**
   * Get paginated list of events with optional filtering
   */
  async getEvents(
    params: EventQueryParams & {
      page?: number;
      limit?: number;
      search?: string;
      is_active?: boolean;
    } = {}
  ): Promise<PaginatedResponse<Event>> {
    // Filter out undefined values to match API client expectations
    const filteredParams = Object.fromEntries(
      Object.entries(params).filter(([, value]) => value !== undefined)
    ) as Record<string, string | number | boolean>;

    const response = await apiClient.get<PaginatedResponse<Event>>(
      '/events',
      filteredParams
    );
    return response.data;
  }

  /**
   * Get detailed event information by ID
   */
  async getEvent(id: number): Promise<Event> {
    const response = await apiClient.get<Event>(`/events/${id}`);
    return response.data;
  }

  /**
   * Create a new event
   */
  async createEvent(
    eventData: EventCreate & { [key: string]: unknown }
  ): Promise<Event> {
    const response = await apiClient.post<Event>('/events', eventData);
    return response.data;
  }

  /**
   * Update an existing event
   */
  async updateEvent(id: number, eventData: EventUpdate): Promise<Event> {
    const response = await apiClient.put<Event>(`/events/${id}`, eventData);
    return response.data;
  }

  /**
   * Delete an event (soft delete - marks as inactive)
   */
  async deleteEvent(id: number): Promise<void> {
    await apiClient.delete(`/events/${id}`);
  }

  /**
   * Cancel an event
   */
  async cancelEvent(id: number): Promise<Event> {
    const response = await apiClient.post<Event>(`/events/${id}/cancel`);
    return response.data;
  }

  /**
   * Activate an event
   */
  async activateEvent(id: number): Promise<Event> {
    const response = await apiClient.post<Event>(`/events/${id}/activate`);
    return response.data;
  }

  /**
   * Get events for a specific church
   */
  async getChurchEvents(
    churchId: number,
    params: Omit<EventQueryParams, 'church_id'> & {
      page?: number;
      limit?: number;
      is_active?: boolean;
    } = {}
  ): Promise<PaginatedResponse<Event>> {
    const queryParams = { ...params, church_id: churchId };
    return this.getEvents(queryParams);
  }

  /**
   * Get upcoming events
   */
  async getUpcomingEvents(
    params: {
      church_id?: number;
      limit?: number;
      days_ahead?: number;
    } = {}
  ): Promise<Event[]> {
    const filteredParams = Object.fromEntries(
      Object.entries(params).filter(([, value]) => value !== undefined)
    ) as Record<string, string | number | boolean>;

    const response = await apiClient.get<Event[]>(
      '/events/upcoming',
      filteredParams
    );
    return response.data;
  }

  /**
   * Get past events
   */
  async getPastEvents(
    params: {
      church_id?: number;
      limit?: number;
      days_back?: number;
    } = {}
  ): Promise<Event[]> {
    const filteredParams = Object.fromEntries(
      Object.entries(params).filter(([, value]) => value !== undefined)
    ) as Record<string, string | number | boolean>;

    const response = await apiClient.get<Event[]>(
      '/events/past',
      filteredParams
    );
    return response.data;
  }

  /**
   * Register a member for an event
   */
  async registerMemberForEvent(
    eventId: number,
    memberId: number
  ): Promise<EventRegistration> {
    const response = await apiClient.post<EventRegistration>(
      `/events/${eventId}/register`,
      { member_id: memberId }
    );
    return response.data;
  }

  /**
   * Unregister a member from an event
   */
  async unregisterMemberFromEvent(
    eventId: number,
    memberId: number
  ): Promise<void> {
    await apiClient.delete(`/events/${eventId}/register/${memberId}`);
  }

  /**
   * Record attendance for an event
   */
  async recordAttendance(
    eventId: number,
    memberIds: number[]
  ): Promise<EventAttendance[]> {
    const response = await apiClient.post<EventAttendance[]>(
      `/events/${eventId}/attendance`,
      { member_ids: memberIds }
    );
    return response.data;
  }

  /**
   * Get event registrations
   */
  async getEventRegistrations(eventId: number): Promise<EventRegistration[]> {
    const response = await apiClient.get<EventRegistration[]>(
      `/events/${eventId}/registrations`
    );
    return response.data;
  }

  /**
   * Get event attendance
   */
  async getEventAttendance(eventId: number): Promise<EventAttendance[]> {
    const response = await apiClient.get<EventAttendance[]>(
      `/events/${eventId}/attendance`
    );
    return response.data;
  }

  /**
   * Get event statistics
   */
  async getEventStatistics(eventId: number): Promise<{
    total_registered: number;
    total_attended: number;
    attendance_rate: number;
    no_shows: number;
  }> {
    const response = await apiClient.get<{
      total_registered: number;
      total_attended: number;
      attendance_rate: number;
      no_shows: number;
    }>(`/events/${eventId}/statistics`);
    return response.data;
  }

  /**
   * Search events by name or description
   */
  async searchEvents(query: string, churchId?: number): Promise<Event[]> {
    const params: Record<string, string | number> = { q: query };
    if (churchId) {
      params.church_id = churchId;
    }

    const response = await apiClient.get<Event[]>('/events/search', params);
    return response.data;
  }

  /**
   * Get events by type
   */
  async getEventsByType(
    eventType: EventType,
    churchId?: number
  ): Promise<Event[]> {
    const params: Record<string, string | number> = { type: eventType };
    if (churchId) {
      params.church_id = churchId;
    }

    const response = await apiClient.get<Event[]>('/events/by-type', params);
    return response.data;
  }

  /**
   * Get recurring events
   */
  async getRecurringEvents(churchId?: number): Promise<Event[]> {
    const params: Record<string, string | number | boolean> = {
      recurring: true,
    };
    if (churchId) {
      params.church_id = churchId;
    }

    const response = await apiClient.get<Event[]>('/events/recurring', params);
    return response.data;
  }

  /**
   * Generate recurrence instances for a recurring event
   */
  async generateRecurrenceInstances(
    eventId: number,
    endDate: string
  ): Promise<Event[]> {
    const response = await apiClient.post<Event[]>(
      `/events/${eventId}/generate-instances`,
      { end_date: endDate }
    );
    return response.data;
  }
}

// Create and export service instance
export const eventService = new EventService();
