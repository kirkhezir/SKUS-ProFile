// Store Types and Interfaces for Zustand State Management

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'admin' | 'staff' | 'member';
  avatar?: string;
  preferences?: UserPreferences;
}

export interface UserPreferences {
  theme: 'light' | 'dark' | 'system';
  sidebarCollapsed: boolean;
  defaultPageSize: number;
  notifications: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface Member {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  status: MemberStatus;
  churchId: string;
  joinDate: string;
  birthDate?: string;
  address?: Address;
  avatar?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export type MemberStatus = 'active' | 'inactive' | 'pending' | 'suspended';

export interface Address {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country?: string;
}

export interface Church {
  id: string;
  name: string;
  address: Address;
  phone?: string;
  email?: string;
  website?: string;
  pastor?: string;
  memberCount: number;
  established?: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Event {
  id: string;
  title: string;
  description: string;
  eventType: EventType;
  startDate: string;
  endDate: string;
  location: string;
  churchId: string;
  organizerId: string;
  attendees: string[];
  maxAttendees?: number;
  registrationRequired: boolean;
  status: EventStatus;
  createdAt: string;
  updatedAt: string;
}

export type EventType =
  | 'service'
  | 'meeting'
  | 'event'
  | 'conference'
  | 'retreat'
  | 'other';
export type EventStatus =
  | 'draft'
  | 'published'
  | 'ongoing'
  | 'completed'
  | 'cancelled';

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  duration?: number;
  actions?: NotificationAction[];
  createdAt: string;
}

export interface NotificationAction {
  label: string;
  action: () => void;
  variant?: 'primary' | 'secondary';
}

export interface QueryParams {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  filters?: Record<string, unknown>;
}

export interface CreateMemberDTO {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  churchId: string;
  birthDate?: string;
  address?: Address;
}

export interface UpdateMemberDTO {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  status?: MemberStatus;
  churchId?: string;
  birthDate?: string;
  address?: Address;
  notes?: string;
}

export interface CreateChurchDTO {
  name: string;
  address: Address;
  phone?: string;
  email?: string;
  website?: string;
  pastor?: string;
  established?: string;
  description?: string;
}

export interface UpdateChurchDTO {
  name?: string;
  address?: Address;
  phone?: string;
  email?: string;
  website?: string;
  pastor?: string;
  established?: string;
  description?: string;
}

export interface CreateEventDTO {
  title: string;
  description: string;
  eventType: EventType;
  startDate: string;
  endDate: string;
  location: string;
  churchId: string;
  maxAttendees?: number;
  registrationRequired: boolean;
}

export interface UpdateEventDTO {
  title?: string;
  description?: string;
  eventType?: EventType;
  startDate?: string;
  endDate?: string;
  location?: string;
  churchId?: string;
  maxAttendees?: number;
  registrationRequired?: boolean;
  status?: EventStatus;
}

// API Response Types
export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Store State Interfaces
export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface AuthActions {
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<void>;
  clearError: () => void;
  updateUserPreferences: (preferences: Partial<UserPreferences>) => void;
  initializeAuth: () => void;
}

export interface MembersState {
  members: Member[];
  currentMember: Member | null;
  totalMembers: number;
  isLoading: boolean;
  error: string | null;
  filters: {
    search: string;
    status: MemberStatus | 'all';
    church: string | 'all';
  };
  pagination: {
    page: number;
    limit: number;
    total: number;
  };
}

export interface MembersActions {
  fetchMembers: (params?: QueryParams) => Promise<void>;
  addMember: (member: CreateMemberDTO) => Promise<void>;
  updateMember: (id: string, updates: UpdateMemberDTO) => Promise<void>;
  deleteMember: (id: string) => Promise<void>;
  setCurrentMember: (member: Member | null) => void;
  setFilters: (filters: Partial<MembersState['filters']>) => void;
  setPagination: (pagination: Partial<MembersState['pagination']>) => void;
  clearError: () => void;
}

export interface ChurchesState {
  churches: Church[];
  currentChurch: Church | null;
  isLoading: boolean;
  error: string | null;
}

export interface ChurchesActions {
  fetchChurches: () => Promise<void>;
  addChurch: (church: CreateChurchDTO) => Promise<void>;
  updateChurch: (id: string, updates: UpdateChurchDTO) => Promise<void>;
  deleteChurch: (id: string) => Promise<void>;
  setCurrentChurch: (church: Church | null) => void;
  clearError: () => void;
}

export interface EventsState {
  events: Event[];
  upcomingEvents: Event[];
  currentEvent: Event | null;
  isLoading: boolean;
  error: string | null;
  filters: {
    dateRange: { start: Date; end: Date } | null;
    eventType: EventType | 'all';
    church: string | 'all';
  };
}

export interface EventsActions {
  fetchEvents: (params?: QueryParams) => Promise<void>;
  fetchUpcomingEvents: () => Promise<void>;
  addEvent: (event: CreateEventDTO) => Promise<void>;
  updateEvent: (id: string, updates: UpdateEventDTO) => Promise<void>;
  deleteEvent: (id: string) => Promise<void>;
  setCurrentEvent: (event: Event | null) => void;
  setFilters: (filters: Partial<EventsState['filters']>) => void;
  clearError: () => void;
}

export interface UIState {
  sidebarOpen: boolean;
  theme: 'light' | 'dark' | 'system';
  notifications: Notification[];
  loading: {
    global: boolean;
    dashboard: boolean;
    members: boolean;
    churches: boolean;
    events: boolean;
  };
  modals: {
    addMember: boolean;
    editMember: boolean;
    deleteMember: boolean;
    addChurch: boolean;
    editChurch: boolean;
    addEvent: boolean;
    editEvent: boolean;
  };
}

export interface UIActions {
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  setTheme: (theme: UIState['theme']) => void;
  addNotification: (
    notification: Omit<Notification, 'id' | 'createdAt'>
  ) => void;
  removeNotification: (id: string) => void;
  clearNotifications: () => void;
  setLoading: (key: keyof UIState['loading'], loading: boolean) => void;
  openModal: (modal: keyof UIState['modals']) => void;
  closeModal: (modal: keyof UIState['modals']) => void;
  closeAllModals: () => void;
}

// Root Store Type
export interface RootStore {
  auth: AuthState & AuthActions;
  members: MembersState & MembersActions;
  churches: ChurchesState & ChurchesActions;
  events: EventsState & EventsActions;
  ui: UIState & UIActions;

  // Auth actions at root level
  login: AuthActions['login'];
  logout: AuthActions['logout'];
  refreshToken: AuthActions['refreshToken'];
  clearError: AuthActions['clearError'];
  updateUserPreferences: AuthActions['updateUserPreferences'];
  initializeAuth: AuthActions['initializeAuth'];

  // Members actions at root level
  fetchMembers: MembersActions['fetchMembers'];
  addMember: MembersActions['addMember'];
  updateMember: MembersActions['updateMember'];
  deleteMember: MembersActions['deleteMember'];
  setCurrentMember: MembersActions['setCurrentMember'];
  setFilters: MembersActions['setFilters'];
  setPagination: MembersActions['setPagination'];

  // Churches actions at root level
  fetchChurches: ChurchesActions['fetchChurches'];
  addChurch: ChurchesActions['addChurch'];
  updateChurch: ChurchesActions['updateChurch'];
  deleteChurch: ChurchesActions['deleteChurch'];
  setCurrentChurch: ChurchesActions['setCurrentChurch'];

  // Events actions at root level
  fetchEvents: EventsActions['fetchEvents'];
  fetchUpcomingEvents: EventsActions['fetchUpcomingEvents'];
  addEvent: EventsActions['addEvent'];
  updateEvent: EventsActions['updateEvent'];
  deleteEvent: EventsActions['deleteEvent'];
  setCurrentEvent: EventsActions['setCurrentEvent'];

  // UI actions at root level
  toggleSidebar: UIActions['toggleSidebar'];
  setSidebarOpen: UIActions['setSidebarOpen'];
  setTheme: UIActions['setTheme'];
  addNotification: UIActions['addNotification'];
  removeNotification: UIActions['removeNotification'];
  clearNotifications: UIActions['clearNotifications'];
  setLoading: UIActions['setLoading'];
  openModal: UIActions['openModal'];
  closeModal: UIActions['closeModal'];
  closeAllModals: UIActions['closeAllModals'];
}
