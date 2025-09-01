// Component interfaces for legacy JSX components
// This file provides TypeScript definitions for components that haven't been migrated yet

import { ReactNode } from 'react';

export interface SidebarProps {
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  isMobile: boolean;
}

export interface Event {
  id: number;
  title: string;
  description?: string;
  date: string;
  location?: string;
  church?: string;
  attendees?: number;
  created_at: string;
  updated_at: string;
}

export interface SettingsFormData {
  churchName: string;
  adminEmail: string;
  notifications: boolean;
  autoBackup: boolean;
  theme: 'light' | 'dark';
  language: string;
}

export interface NavigationItem {
  path: string;
  label: string;
  icon: ReactNode;
}

export interface TooltipPosition {
  top: number;
  item: string | null;
}

export interface PositionState {
  top: number;
  left?: number;
}

// Page component props (most pages don't take props, but defining for consistency)
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface PageProps {
  // Reserved for future props
}

// API response types
export interface ApiResponse<T> {
  data: T;
  message?: string;
  status: number;
}

export interface ApiError {
  message: string;
  status: number;
  errors?: Record<string, string[]>;
}

// Church-related types
export interface Church {
  id: number;
  name: string;
  location?: string;
  memberCount?: number;
  created_at: string;
  updated_at: string;
}

// User and authentication types
export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  role: 'SUPER_ADMIN' | 'CHURCH_ADMIN' | 'PASTOR' | 'LEADER' | 'MEMBER';
  church?: Church;
  created_at: string;
  updated_at: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}
