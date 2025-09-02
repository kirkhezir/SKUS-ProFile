import { apiClient } from './client';
import type {
  Member,
  MemberDetail,
  MemberCreate,
  MemberUpdate,
  MemberQueryParams,
  PaginatedResponse,
  ApiResponse,
} from '@/types/api';

/**
 * Member service for handling member CRUD operations
 */
export class MemberService {
  /**
   * Get paginated list of members with optional filtering
   */
  async getMembers(
    params: MemberQueryParams = {}
  ): Promise<PaginatedResponse<Member>> {
    // Filter out undefined values to match API client expectations
    const filteredParams = Object.fromEntries(
      Object.entries(params).filter(([, value]) => value !== undefined)
    ) as Record<string, string | number | boolean>;

    const response = await apiClient.get<PaginatedResponse<Member>>(
      '/members',
      filteredParams
    );
    return response.data;
  }

  /**
   * Get detailed member information by ID
   */
  async getMember(id: number): Promise<MemberDetail> {
    const response = await apiClient.get<MemberDetail>(`/members/${id}`);
    return response.data;
  }

  /**
   * Create a new member
   */
  async createMember(memberData: MemberCreate): Promise<Member> {
    const response = await apiClient.post<Member>('/members', memberData);
    return response.data;
  }

  /**
   * Update an existing member
   */
  async updateMember(id: number, memberData: MemberUpdate): Promise<Member> {
    const response = await apiClient.put<Member>(`/members/${id}`, memberData);
    return response.data;
  }

  /**
   * Delete a member (soft delete)
   */
  async deleteMember(
    id: number
  ): Promise<ApiResponse<{ message: string; id: number }>> {
    return apiClient.delete(`/members/${id}`);
  }

  /**
   * Upload member profile image
   */
  async uploadMemberImage(
    id: number,
    file: File
  ): Promise<{ image_url: string; message: string }> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await apiClient.post<{
      image_url: string;
      message: string;
    }>(`/members/${id}/upload-image`, formData);

    return response.data;
  }

  /**
   * Search members by name or email
   */
  async searchMembers(query: string, limit = 10): Promise<Member[]> {
    const params = { search: query, limit };
    const response = await apiClient.get<PaginatedResponse<Member>>(
      '/members',
      params
    );
    return response.data.data;
  }

  /**
   * Get members by church
   */
  async getMembersByChurch(
    churchId: number,
    params: Partial<MemberQueryParams> = {}
  ): Promise<PaginatedResponse<Member>> {
    const filteredParams = Object.fromEntries(
      Object.entries({ church_id: churchId, ...params }).filter(
        ([, value]) => value !== undefined
      )
    ) as Record<string, string | number | boolean>;

    const response = await apiClient.get<PaginatedResponse<Member>>(
      '/members',
      filteredParams
    );
    return response.data;
  }

  /**
   * Get members by status
   */
  async getMembersByStatus(
    status: string,
    params: Partial<MemberQueryParams> = {}
  ): Promise<PaginatedResponse<Member>> {
    const filteredParams = Object.fromEntries(
      Object.entries({ status, ...params }).filter(
        ([, value]) => value !== undefined
      )
    ) as Record<string, string | number | boolean>;

    const response = await apiClient.get<PaginatedResponse<Member>>(
      '/members',
      filteredParams
    );
    return response.data;
  }

  /**
   * Get member statistics for dashboard
   */
  async getMemberStats(): Promise<{
    total: number;
    active: number;
    inactive: number;
    visitors: number;
    new_this_month: number;
  }> {
    // This would typically be a dedicated endpoint
    // For now, we'll aggregate from member queries
    const [total, active, inactive, visitors] = await Promise.all([
      this.getMembers({ limit: 1 }),
      this.getMembers({ status: 'ACTIVE', limit: 1 }),
      this.getMembers({ status: 'INACTIVE', limit: 1 }),
      this.getMembers({ status: 'VISITOR', limit: 1 }),
    ]);

    return {
      total: total.pagination.total,
      active: active.pagination.total,
      inactive: inactive.pagination.total,
      visitors: visitors.pagination.total,
      new_this_month: 0, // Would need backend support for date filtering
    };
  }

  /**
   * Export members data
   */
  async exportMembers(
    format: 'csv' | 'excel',
    _params: MemberQueryParams = {}
  ): Promise<Blob> {
    // Note: This would need backend support for export endpoints
    const response = await fetch(
      `${apiClient.getAuthToken() ? '/members/export' : ''}?format=${format}`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${apiClient.getAuthToken()}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error('Export failed');
    }

    return response.blob();
  }

  /**
   * Bulk update members
   */
  async bulkUpdateMembers(
    memberIds: number[],
    updates: Partial<MemberUpdate>
  ): Promise<{ updated: number; message: string }> {
    const response = await apiClient.post<{ updated: number; message: string }>(
      '/members/bulk-update',
      {
        member_ids: memberIds,
        updates,
      }
    );

    return response.data;
  }

  /**
   * Bulk delete members
   */
  async bulkDeleteMembers(
    memberIds: number[]
  ): Promise<{ deleted: number; message: string }> {
    const response = await apiClient.post<{ deleted: number; message: string }>(
      '/members/bulk-delete',
      {
        member_ids: memberIds,
      }
    );

    return response.data;
  }
}

// Create and export singleton instance
export const memberService = new MemberService();
