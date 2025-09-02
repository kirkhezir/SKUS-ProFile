import { apiClient } from './client';
import type {
  ChurchSummary,
  ChurchWithStats,
  ChurchStatistics,
  PaginatedResponse,
} from '@/types/api';

// Church management types
export interface ChurchCreate {
  name: string;
  location: string;
  address: string;
  phone: string;
  pastor_name: string;
  established_date: string;
  is_active?: boolean;
  [key: string]: unknown; // Allow additional properties
}

export interface ChurchUpdate {
  name?: string;
  location?: string;
  address?: string;
  phone?: string;
  pastor_name?: string;
  established_date?: string;
  is_active?: boolean;
  [key: string]: unknown; // Allow additional properties
}

export interface ChurchQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  is_active?: boolean;
  pastor_name?: string;
  location?: string;
}

/**
 * Church service for handling church management operations
 */
export class ChurchService {
  /**
   * Get paginated list of churches with optional filtering
   */
  async getChurches(
    params: ChurchQueryParams = {}
  ): Promise<PaginatedResponse<ChurchWithStats>> {
    // Filter out undefined values to match API client expectations
    const filteredParams = Object.fromEntries(
      Object.entries(params).filter(([, value]) => value !== undefined)
    ) as Record<string, string | number | boolean>;

    const response = await apiClient.get<PaginatedResponse<ChurchWithStats>>(
      '/churches',
      filteredParams
    );
    return response.data;
  }

  /**
   * Get detailed church information by ID
   */
  async getChurch(id: number): Promise<ChurchWithStats> {
    const response = await apiClient.get<ChurchWithStats>(`/churches/${id}`);
    return response.data;
  }

  /**
   * Get church summary information by ID
   */
  async getChurchSummary(id: number): Promise<ChurchSummary> {
    const response = await apiClient.get<ChurchSummary>(
      `/churches/${id}/summary`
    );
    return response.data;
  }

  /**
   * Create a new church
   */
  async createChurch(churchData: ChurchCreate): Promise<ChurchWithStats> {
    const response = await apiClient.post<ChurchWithStats>(
      '/churches',
      churchData
    );
    return response.data;
  }

  /**
   * Update an existing church
   */
  async updateChurch(
    id: number,
    churchData: ChurchUpdate
  ): Promise<ChurchWithStats> {
    const response = await apiClient.put<ChurchWithStats>(
      `/churches/${id}`,
      churchData
    );
    return response.data;
  }

  /**
   * Delete a church (soft delete - marks as inactive)
   */
  async deleteChurch(id: number): Promise<void> {
    await apiClient.delete(`/churches/${id}`);
  }

  /**
   * Activate a church
   */
  async activateChurch(id: number): Promise<ChurchWithStats> {
    const response = await apiClient.post<ChurchWithStats>(
      `/churches/${id}/activate`
    );
    return response.data;
  }

  /**
   * Deactivate a church
   */
  async deactivateChurch(id: number): Promise<ChurchWithStats> {
    const response = await apiClient.post<ChurchWithStats>(
      `/churches/${id}/deactivate`
    );
    return response.data;
  }

  /**
   * Get church statistics
   */
  async getChurchStatistics(id: number): Promise<ChurchStatistics> {
    const response = await apiClient.get<ChurchStatistics>(
      `/churches/${id}/statistics`
    );
    return response.data;
  }

  /**
   * Get all active churches (simplified list)
   */
  async getActiveChurches(): Promise<ChurchSummary[]> {
    const response = await apiClient.get<ChurchSummary[]>('/churches/active');
    return response.data;
  }

  /**
   * Search churches by name or location
   */
  async searchChurches(query: string): Promise<ChurchSummary[]> {
    const response = await apiClient.get<ChurchSummary[]>('/churches/search', {
      q: query,
    });
    return response.data;
  }

  /**
   * Get churches with member count
   */
  async getChurchesWithMemberCount(): Promise<
    Array<ChurchSummary & { member_count: number }>
  > {
    const response = await apiClient.get<
      Array<ChurchSummary & { member_count: number }>
    >('/churches/member-counts');
    return response.data;
  }

  /**
   * Get church performance metrics
   */
  async getChurchPerformanceMetrics(
    id: number,
    timeframe: 'week' | 'month' | 'quarter' | 'year' = 'month'
  ): Promise<{
    engagement_trend: { labels: string[]; data: number[] };
    member_growth: { labels: string[]; data: number[] };
    attendance_rate: number;
    active_member_ratio: number;
  }> {
    const response = await apiClient.get<{
      engagement_trend: { labels: string[]; data: number[] };
      member_growth: { labels: string[]; data: number[] };
      attendance_rate: number;
      active_member_ratio: number;
    }>(`/churches/${id}/performance`, { timeframe });
    return response.data;
  }
}

// Create and export service instance
export const churchService = new ChurchService();
