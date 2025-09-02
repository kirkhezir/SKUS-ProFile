// Generated TypeScript types from OpenAPI specification
// API Base Types

export interface ApiResponse<T = unknown> {
  data: T;
  message?: string;
}

export interface ApiError {
  detail: string;
  error_code: string;
}

export interface ValidationError extends ApiError {
  errors: Array<{
    field: string;
    message: string;
    code: string;
  }>;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
  has_next: boolean;
  has_prev: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: Pagination;
  filters_applied?: Record<string, string | number | boolean>;
}

// Authentication Types
export interface LoginRequest {
  username: string;
  password: string;
  [key: string]: unknown; // Allow additional properties
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  user: User;
}

export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  role: 'SUPER_ADMIN' | 'CHURCH_ADMIN' | 'PASTOR' | 'STAFF';
  church: ChurchSummary;
  last_login: string;
}

// Church Types
export interface ChurchSummary {
  id: number;
  name: string;
  location: string;
}

export interface ChurchWithStats extends ChurchSummary {
  address: string;
  phone: string;
  pastor_name: string;
  established_date: string;
  is_active: boolean;
  statistics: {
    total_members: number;
    active_members: number;
    engagement_rate: number;
    new_members_30_days: number;
    average_age: number;
  };
}

export interface ChurchStatistics {
  church: ChurchSummary;
  overview: {
    total_members: number;
    active_members: number;
    engagement_rate: number;
  };
  demographics: {
    gender_distribution: {
      male: number;
      female: number;
    };
    age_groups: Record<string, number>;
  };
}

// Member Types
export type MemberStatus = 'ACTIVE' | 'INACTIVE' | 'VISITOR' | 'TRANSFERRED';
export type Gender = 'MALE' | 'FEMALE';

export interface MemberBase {
  first_name: string;
  last_name: string;
  email?: string;
  phone?: string;
  address?: string;
  gender: Gender;
  date_of_birth?: string;
  church_id: number;
  status?: MemberStatus;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  ministry?: string;
  notes?: string;
  join_date?: string;
  baptism_date?: string;
  [key: string]: unknown; // Allow additional properties
}

export type MemberCreate = MemberBase;

export type MemberUpdate = Partial<MemberBase>;

export interface Member extends MemberBase {
  id: number;
  age: number;
  image_url?: string;
  engagement_score: number;
  last_activity_date: string;
  created_at: string;
  updated_at: string;
  church: ChurchSummary;
}

export interface MemberDetail extends Member {
  total_contributions: number;
  activities_summary: {
    last_30_days: {
      events_attended: number;
      volunteer_hours: number;
      points_earned: number;
    };
  };
  created_by: {
    id: number;
    name: string;
  };
}

// Event Types
export type EventType =
  | 'SERVICE'
  | 'BIBLE_STUDY'
  | 'FELLOWSHIP'
  | 'MINISTRY'
  | 'OUTREACH';
export type RecurrenceType = 'daily' | 'weekly' | 'monthly' | 'yearly';
export type DayOfWeek =
  | 'monday'
  | 'tuesday'
  | 'wednesday'
  | 'thursday'
  | 'friday'
  | 'saturday'
  | 'sunday';

export interface EventCreate {
  name: string;
  description?: string;
  event_type: EventType;
  church_id: number;
  start_datetime: string;
  end_datetime: string;
  location?: string;
  max_participants?: number;
  is_recurring?: boolean;
  recurrence_pattern?: {
    type: RecurrenceType;
    interval: number;
    day_of_week?: DayOfWeek;
    end_date?: string;
  };
  [key: string]: unknown; // Allow additional properties
}

export interface Event extends EventCreate {
  id: number;
  attendance_count: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  church: ChurchSummary;
  created_by: {
    id: number;
    name: string;
  };
}

// Analytics Types
export interface DashboardAnalytics {
  overview: {
    total_members: number;
    active_members: number;
    engagement_score: number;
    monthly_growth_rate: number;
  };
  growth_trend: {
    labels: string[];
    data: number[];
  };
  demographics: {
    gender_ratio: {
      male: number;
      female: number;
    };
    age_distribution: Record<string, number>;
  };
  church_performance: Array<{
    church: ChurchSummary;
    total_members: number;
    engagement_rate: number;
    rank: number;
  }>;
  priority_actions: {
    at_risk_members: number;
    incomplete_profiles: number;
    needs_welcome: number;
    upcoming_birthdays: number;
  };
}

// Query Parameters
export interface MemberQueryParams {
  church_id?: number;
  status?: MemberStatus;
  gender?: Gender;
  search?: string;
  page?: number;
  limit?: number;
  sort?: string;
  order?: 'asc' | 'desc';
  [key: string]: string | number | boolean | MemberStatus | Gender | undefined; // Allow additional properties
}

export interface EventQueryParams {
  church_id?: number;
  type?: EventType;
  start_date?: string;
  end_date?: string;
}

export interface AnalyticsQueryParams {
  church_id?: number;
  period?: '7d' | '30d' | '90d' | '1y';
  [key: string]: string | number | boolean | undefined; // Allow additional properties
}

// HTTP Client Configuration
export interface ApiConfig {
  baseURL: string;
  timeout: number;
  retries: number;
  retryDelay: number;
}

export interface RequestConfig {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  url: string;
  data?: Record<string, unknown> | FormData | string;
  params?: Record<string, string | number | boolean>;
  headers?: Record<string, string>;
  requiresAuth?: boolean;
}

// Additional mutation types for API operations
export type LoginCredentials = LoginRequest;
export type RegisterData = {
  username: string;
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  role?: 'CHURCH_ADMIN' | 'PASTOR' | 'STAFF';
  church_id?: number;
};

export type ChangePasswordData = {
  old_password: string;
  new_password: string;
};

// Member types
export type CreateMemberData = MemberCreate;
export type UpdateMemberData = MemberUpdate;

// Church types
export type Church = ChurchSummary;
export type CreateChurchData = {
  name: string;
  location: string;
  address: string;
  phone: string;
  pastor_name: string;
  established_date: string;
  is_active?: boolean;
};
export type UpdateChurchData = Partial<CreateChurchData>;

// Event types
export type CreateEventData = EventCreate;
export type UpdateEventData = Partial<EventCreate>;

// Event registration types
export interface EventRegistration {
  id: number;
  event_id: number;
  member_id: number;
  registration_date: string;
  status: 'registered' | 'cancelled' | 'attended' | 'no_show';
  member: Member;
  event: Event;
}
