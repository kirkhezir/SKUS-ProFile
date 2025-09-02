import { Member, Church, User, MemberStatus, Gender } from '../types/api';

// Mock Member Data
export const mockMember: Member = {
  id: 1,
  first_name: 'John',
  last_name: 'Doe',
  email: 'john.doe@example.com',
  phone: '+1-555-0123',
  address: '123 Main St, Anytown, USA',
  gender: 'MALE' as Gender,
  status: 'ACTIVE' as MemberStatus,
  church_id: 1,
  church: {
    id: 1,
    name: 'First Baptist Church',
    address: '456 Church St',
    phone: '+1-555-0456',
    email: 'info@firstbaptist.org',
    website: 'https://firstbaptist.org',
    created_at: '2023-01-01T00:00:00Z',
    updated_at: '2023-01-01T00:00:00Z',
  },
  ministry: 'Youth Ministry',
  notes: 'Active member since 2020',
  join_date: '2020-01-15',
  emergency_contact_name: 'Jane Doe',
  emergency_contact_phone: '+1-555-0124',
  image_url: null,
  created_at: '2023-01-01T00:00:00Z',
  updated_at: '2023-01-01T00:00:00Z',
};

export const mockMembers: Member[] = [
  mockMember,
  {
    ...mockMember,
    id: 2,
    first_name: 'Jane',
    last_name: 'Smith',
    email: 'jane.smith@example.com',
    phone: '+1-555-0234',
    gender: 'FEMALE' as Gender,
    status: 'ACTIVE' as MemberStatus,
    ministry: 'Music Ministry',
  },
  {
    ...mockMember,
    id: 3,
    first_name: 'Bob',
    last_name: 'Johnson',
    email: 'bob.johnson@example.com',
    phone: '+1-555-0345',
    gender: 'MALE' as Gender,
    status: 'INACTIVE' as MemberStatus,
    ministry: 'Outreach Ministry',
  },
];

// Mock Church Data
export const mockChurch: Church = {
  id: 1,
  name: 'First Baptist Church',
  address: '456 Church St, Anytown, USA',
  phone: '+1-555-0456',
  email: 'info@firstbaptist.org',
  website: 'https://firstbaptist.org',
  created_at: '2023-01-01T00:00:00Z',
  updated_at: '2023-01-01T00:00:00Z',
};

export const mockChurches: Church[] = [
  mockChurch,
  {
    ...mockChurch,
    id: 2,
    name: 'Grace Community Church',
    address: '789 Grace Ave',
    phone: '+1-555-0789',
    email: 'info@gracecommunity.org',
    website: 'https://gracecommunity.org',
  },
];

// Mock User Data
export const mockUser: User = {
  id: 1,
  username: 'admin',
  email: 'admin@firstbaptist.org',
  first_name: 'Admin',
  last_name: 'User',
  is_active: true,
  church_id: 1,
  church: mockChurch,
  created_at: '2023-01-01T00:00:00Z',
  updated_at: '2023-01-01T00:00:00Z',
};

// Mock Analytics Data
export const mockDashboardAnalytics = {
  total_members: 150,
  active_members: 125,
  inactive_members: 25,
  new_members_this_month: 5,
  total_churches: 2,
  average_age: 35.5,
  member_growth_rate: 0.12,
};

export const mockMemberGrowthTrend = [
  { month: 'Jan', members: 140 },
  { month: 'Feb', members: 142 },
  { month: 'Mar', members: 145 },
  { month: 'Apr', members: 148 },
  { month: 'May', members: 150 },
];

export const mockGenderDistribution = [
  { label: 'Male', value: 75 },
  { label: 'Female', value: 75 },
];

export const mockAgeDistribution = [
  { age_group: '18-25', count: 25 },
  { age_group: '26-35', count: 40 },
  { age_group: '36-45', count: 35 },
  { age_group: '46-55', count: 30 },
  { age_group: '56+', count: 20 },
];

// Mock API Response Helper
export const createMockApiResponse = <T>(data: T) => ({
  data,
  message: 'Success',
  status: 'success' as const,
});

// Mock Paginated Response Helper
export const createMockPaginatedResponse = <T>(
  items: T[],
  page = 1,
  pageSize = 10
) => ({
  data: items.slice((page - 1) * pageSize, page * pageSize),
  total: items.length,
  page,
  page_size: pageSize,
  total_pages: Math.ceil(items.length / pageSize),
});

// Mock Error Response
export const mockErrorResponse = {
  message: 'Something went wrong',
  status: 'error' as const,
  errors: {},
};
