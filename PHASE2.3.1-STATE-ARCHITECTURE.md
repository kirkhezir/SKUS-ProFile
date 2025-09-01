# Phase 2.3.1 - State Architecture Design

## Overview

This document outlines the global state architecture for the MemberHub application using Zustand for state management.

## State Structure Design

### Core State Slices

#### 1. Authentication State (`authSlice`)

```typescript
interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

interface AuthActions {
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => void;
  refreshToken: () => Promise<void>;
  clearError: () => void;
}
```

#### 2. Members State (`membersSlice`)

```typescript
interface MembersState {
  members: Member[];
  currentMember: Member | null;
  totalMembers: number;
  isLoading: boolean;
  error: string | null;
  filters: {
    search: string;
    status: MemberStatus | "all";
    church: string | "all";
  };
  pagination: {
    page: number;
    limit: number;
    total: number;
  };
}

interface MembersActions {
  fetchMembers: (params?: QueryParams) => Promise<void>;
  addMember: (member: CreateMemberDTO) => Promise<void>;
  updateMember: (id: string, updates: UpdateMemberDTO) => Promise<void>;
  deleteMember: (id: string) => Promise<void>;
  setFilters: (filters: Partial<MembersState["filters"]>) => void;
  setPagination: (pagination: Partial<MembersState["pagination"]>) => void;
  clearError: () => void;
}
```

#### 3. Churches State (`churchesSlice`)

```typescript
interface ChurchesState {
  churches: Church[];
  currentChurch: Church | null;
  isLoading: boolean;
  error: string | null;
}

interface ChurchesActions {
  fetchChurches: () => Promise<void>;
  addChurch: (church: CreateChurchDTO) => Promise<void>;
  updateChurch: (id: string, updates: UpdateChurchDTO) => Promise<void>;
  deleteChurch: (id: string) => Promise<void>;
  setCurrentChurch: (church: Church) => void;
  clearError: () => void;
}
```

#### 4. Events State (`eventsSlice`)

```typescript
interface EventsState {
  events: Event[];
  upcomingEvents: Event[];
  currentEvent: Event | null;
  isLoading: boolean;
  error: string | null;
  filters: {
    dateRange: { start: Date; end: Date } | null;
    eventType: EventType | "all";
    church: string | "all";
  };
}

interface EventsActions {
  fetchEvents: (params?: QueryParams) => Promise<void>;
  fetchUpcomingEvents: () => Promise<void>;
  addEvent: (event: CreateEventDTO) => Promise<void>;
  updateEvent: (id: string, updates: UpdateEventDTO) => Promise<void>;
  deleteEvent: (id: string) => Promise<void>;
  setFilters: (filters: Partial<EventsState["filters"]>) => void;
  clearError: () => void;
}
```

#### 5. UI State (`uiSlice`)

```typescript
interface UIState {
  sidebarOpen: boolean;
  theme: "light" | "dark" | "system";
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

interface UIActions {
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  setTheme: (theme: UIState["theme"]) => void;
  addNotification: (notification: Omit<Notification, "id">) => void;
  removeNotification: (id: string) => void;
  clearNotifications: () => void;
  setLoading: (key: keyof UIState["loading"], loading: boolean) => void;
  openModal: (modal: keyof UIState["modals"]) => void;
  closeModal: (modal: keyof UIState["modals"]) => void;
  closeAllModals: () => void;
}
```

## Store Architecture

### Root Store Structure

```typescript
interface RootStore {
  auth: AuthState & AuthActions;
  members: MembersState & MembersActions;
  churches: ChurchesState & ChurchesActions;
  events: EventsState & EventsActions;
  ui: UIState & UIActions;
}
```

### Store Implementation Pattern

- Use Zustand with TypeScript for type safety
- Implement slice pattern for modularity
- Use immer for immutable updates
- Add devtools support for debugging
- Implement middleware for persistence

## Action Types and Reducers Specification

### Action Naming Convention

- Async actions: `fetchData`, `addItem`, `updateItem`, `deleteItem`
- Sync actions: `setData`, `clearData`, `toggleState`
- UI actions: `openModal`, `closeModal`, `setLoading`

### Error Handling Pattern

- Each slice includes an `error` field
- Async actions set loading states
- Errors are cleared automatically on new requests
- Manual `clearError` actions available

### Loading States

- Global loading for app-wide operations
- Slice-specific loading for targeted operations
- UI loading for individual components

## State Persistence Strategy

### Persistent Data

- **Authentication**: Token, user preferences
- **UI State**: Theme, sidebar state, user preferences
- **Filters**: Last used search/filter settings
- **Pagination**: Last used page size preferences

### Session Data (Non-persistent)

- **API Data**: Members, churches, events (refetched on app load)
- **Loading States**: Reset on app reload
- **Error States**: Reset on app reload
- **Modal States**: Reset on app reload

### Persistence Implementation

- Use `zustand/middleware/persist`
- LocalStorage for user preferences
- SessionStorage for temporary data
- Selective persistence per slice

## Development Tools

### Debugging Setup

- Zustand DevTools integration
- Redux DevTools browser extension support
- State logging in development mode
- Action history tracking

### Development Helpers

- State reset functions for testing
- Mock data loaders for development
- State snapshots for debugging

## Implementation Phases

### Phase 1: Core Setup (Task 2.3.2a)

- Set up Zustand store with TypeScript
- Configure middleware (devtools, persist)
- Create basic store structure

### Phase 2: Authentication Slice (Task 2.3.2b)

- Implement auth state and actions
- Add token persistence
- Handle authentication flow

### Phase 3: Data Slices (Task 2.3.2c)

- Implement members state slice
- Add churches and events slices
- Set up API integration

### Phase 4: UI Slice (Task 2.3.2d)

- Implement UI state management
- Add modal and loading states
- Configure theme persistence

### Phase 5: Integration (Task 2.3.3)

- Connect components to store
- Replace local state usage
- Add persistence for user preferences
- Set up debugging tools

## Next Steps

1. Install Zustand and required dependencies
2. Create store directory structure
3. Implement core store setup
4. Begin with authentication slice implementation

---

_This document serves as the foundation for Phase 2.3 state management implementation._
