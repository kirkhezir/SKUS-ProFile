import { vi } from 'vitest';
import {
  mockMembers,
  mockChurches,
  mockDashboardAnalytics,
  mockMemberGrowthTrend,
  mockGenderDistribution,
  mockAgeDistribution,
  createMockApiResponse,
  createMockPaginatedResponse,
} from './mock-data';

// Mock the entire API services module
export const mockMemberService = {
  getMembers: vi
    .fn()
    .mockResolvedValue(createMockPaginatedResponse(mockMembers)),
  getMemberById: vi
    .fn()
    .mockResolvedValue(createMockApiResponse(mockMembers[0])),
  createMember: vi
    .fn()
    .mockResolvedValue(createMockApiResponse(mockMembers[0])),
  updateMember: vi
    .fn()
    .mockResolvedValue(createMockApiResponse(mockMembers[0])),
  deleteMember: vi
    .fn()
    .mockResolvedValue(createMockApiResponse({ success: true })),
  searchMembers: vi
    .fn()
    .mockResolvedValue(createMockPaginatedResponse(mockMembers.slice(0, 2))),
  getMembersByChurch: vi
    .fn()
    .mockResolvedValue(createMockPaginatedResponse(mockMembers)),
  getMembersByStatus: vi
    .fn()
    .mockResolvedValue(
      createMockPaginatedResponse(
        mockMembers.filter(m => m.status === 'ACTIVE')
      )
    ),
};

export const mockChurchService = {
  getChurches: vi
    .fn()
    .mockResolvedValue(createMockPaginatedResponse(mockChurches)),
  getChurchById: vi
    .fn()
    .mockResolvedValue(createMockApiResponse(mockChurches[0])),
  createChurch: vi
    .fn()
    .mockResolvedValue(createMockApiResponse(mockChurches[0])),
  updateChurch: vi
    .fn()
    .mockResolvedValue(createMockApiResponse(mockChurches[0])),
  deleteChurch: vi
    .fn()
    .mockResolvedValue(createMockApiResponse({ success: true })),
};

export const mockAnalyticsService = {
  getDashboardAnalytics: vi
    .fn()
    .mockResolvedValue(createMockApiResponse(mockDashboardAnalytics)),
  getMemberGrowthTrend: vi
    .fn()
    .mockResolvedValue(createMockApiResponse(mockMemberGrowthTrend)),
  getGenderDistribution: vi
    .fn()
    .mockResolvedValue(createMockApiResponse(mockGenderDistribution)),
  getAgeDistribution: vi
    .fn()
    .mockResolvedValue(createMockApiResponse(mockAgeDistribution)),
};

export const mockAuthService = {
  login: vi.fn().mockResolvedValue(
    createMockApiResponse({
      access_token: 'mock-access-token',
      refresh_token: 'mock-refresh-token',
      user: {
        id: 1,
        email: 'admin@example.com',
        first_name: 'Admin',
        last_name: 'User',
      },
    })
  ),
  logout: vi.fn().mockResolvedValue(createMockApiResponse({ success: true })),
  refreshToken: vi.fn().mockResolvedValue(
    createMockApiResponse({
      access_token: 'new-access-token',
    })
  ),
  getCurrentUser: vi.fn().mockResolvedValue(
    createMockApiResponse({
      id: 1,
      email: 'admin@example.com',
      first_name: 'Admin',
      last_name: 'User',
    })
  ),
};

// Helper to reset all mocks
export const resetAllMocks = () => {
  Object.values(mockMemberService).forEach(mock => mock.mockClear());
  Object.values(mockChurchService).forEach(mock => mock.mockClear());
  Object.values(mockAnalyticsService).forEach(mock => mock.mockClear());
  Object.values(mockAuthService).forEach(mock => mock.mockClear());
};

// Helper to make a service method fail
export const makeServiceFail = (
  service: Record<string, ReturnType<typeof vi.fn>>,
  method: string,
  error = new Error('Mock API Error')
) => {
  service[method].mockRejectedValue(error);
};

// Helper to make a service method return specific data
export const makeServiceReturn = <T>(
  service: Record<string, ReturnType<typeof vi.fn>>,
  method: string,
  data: T
) => {
  service[method].mockResolvedValue(createMockApiResponse(data));
};
