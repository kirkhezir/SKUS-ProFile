import { create } from 'zustand';
import { devtools, persist, subscribeWithSelector } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import type { RootStore } from './types';
import { createAuthSlice } from './slices/authSlice';
import { createMembersSlice } from './slices/membersSlice';
import { createChurchesSlice } from './slices/churchesSlice';
import { createEventsSlice } from './slices/eventsSlice';
import { createUISlice } from './slices/uiSlice';

// Create the combined store with all slices
export const useStore = create<RootStore>()(
  devtools(
    subscribeWithSelector(
      immer(
        persist(
          (set, get, api) => {
            const authSlice = createAuthSlice(set, get, api);
            const membersSlice = createMembersSlice(set, get, api);
            const churchesSlice = createChurchesSlice(set, get, api);
            const eventsSlice = createEventsSlice(set, get, api);
            const uiSlice = createUISlice(set, get, api);

            return {
              // Auth slice
              auth: authSlice,
              login: authSlice.login,
              logout: authSlice.logout,
              refreshToken: authSlice.refreshToken,
              clearError: authSlice.clearError,
              updateUserPreferences: authSlice.updateUserPreferences,
              initializeAuth: authSlice.initializeAuth,

              // Members slice
              members: membersSlice,
              fetchMembers: membersSlice.fetchMembers,
              addMember: membersSlice.addMember,
              updateMember: membersSlice.updateMember,
              deleteMember: membersSlice.deleteMember,
              setCurrentMember: membersSlice.setCurrentMember,
              setFilters: membersSlice.setFilters,
              setPagination: membersSlice.setPagination,

              // Churches slice
              churches: churchesSlice,
              fetchChurches: churchesSlice.fetchChurches,
              addChurch: churchesSlice.addChurch,
              updateChurch: churchesSlice.updateChurch,
              deleteChurch: churchesSlice.deleteChurch,
              setCurrentChurch: churchesSlice.setCurrentChurch,

              // Events slice
              events: eventsSlice,
              fetchEvents: eventsSlice.fetchEvents,
              fetchUpcomingEvents: eventsSlice.fetchUpcomingEvents,
              addEvent: eventsSlice.addEvent,
              updateEvent: eventsSlice.updateEvent,
              deleteEvent: eventsSlice.deleteEvent,
              setCurrentEvent: eventsSlice.setCurrentEvent,

              // UI slice
              ui: uiSlice,
              toggleSidebar: uiSlice.toggleSidebar,
              setSidebarOpen: uiSlice.setSidebarOpen,
              setTheme: uiSlice.setTheme,
              addNotification: uiSlice.addNotification,
              removeNotification: uiSlice.removeNotification,
              clearNotifications: uiSlice.clearNotifications,
              setLoading: uiSlice.setLoading,
              openModal: uiSlice.openModal,
              closeModal: uiSlice.closeModal,
              closeAllModals: uiSlice.closeAllModals,
            };
          },
          {
            name: 'memberhub-store',
            // Only persist specific slices
            partialize: state => ({
              auth: {
                token: state.auth.token,
                user: state.auth.user,
              },
              ui: {
                theme: state.ui.theme,
                sidebarOpen: state.ui.sidebarOpen,
              },
              members: {
                filters: state.members.filters,
                pagination: {
                  limit: state.members.pagination.limit,
                },
              },
            }),
            // Custom storage for sensitive data
            storage: {
              getItem: name => {
                const value = localStorage.getItem(name);
                return value ? JSON.parse(value) : null;
              },
              setItem: (name, value) => {
                localStorage.setItem(name, JSON.stringify(value));
              },
              removeItem: name => {
                localStorage.removeItem(name);
              },
            },
          }
        )
      )
    ),
    {
      name: 'MemberHub Store',
      enabled: import.meta.env.DEV,
    }
  )
);

// Export individual slice selectors for better performance
export const useAuth = () => useStore(state => state.auth);
export const useMembers = () => useStore(state => state.members);
export const useChurches = () => useStore(state => state.churches);
export const useEvents = () => useStore(state => state.events);
export const useUI = () => useStore(state => state.ui);

// Export specific action selectors
export const useAuthActions = () =>
  useStore(state => ({
    login: state.login,
    logout: state.logout,
    refreshToken: state.refreshToken,
    clearError: state.clearError,
    updateUserPreferences: state.updateUserPreferences,
  }));

export const useMembersActions = () =>
  useStore(state => ({
    fetchMembers: state.fetchMembers,
    addMember: state.addMember,
    updateMember: state.updateMember,
    deleteMember: state.deleteMember,
    setCurrentMember: state.setCurrentMember,
    setFilters: state.setFilters,
    setPagination: state.setPagination,
    clearError: state.clearError,
  }));

export const useChurchesActions = () =>
  useStore(state => ({
    fetchChurches: state.fetchChurches,
    addChurch: state.addChurch,
    updateChurch: state.updateChurch,
    deleteChurch: state.deleteChurch,
    setCurrentChurch: state.setCurrentChurch,
    clearError: state.clearError,
  }));

export const useEventsActions = () =>
  useStore(state => ({
    fetchEvents: state.fetchEvents,
    fetchUpcomingEvents: state.fetchUpcomingEvents,
    addEvent: state.addEvent,
    updateEvent: state.updateEvent,
    deleteEvent: state.deleteEvent,
    setCurrentEvent: state.setCurrentEvent,
    setFilters: state.setFilters,
    clearError: state.clearError,
  }));

export const useUIActions = () =>
  useStore(state => ({
    toggleSidebar: state.toggleSidebar,
    setSidebarOpen: state.setSidebarOpen,
    setTheme: state.setTheme,
    addNotification: state.addNotification,
    removeNotification: state.removeNotification,
    clearNotifications: state.clearNotifications,
    setLoading: state.setLoading,
    openModal: state.openModal,
    closeModal: state.closeModal,
    closeAllModals: state.closeAllModals,
  }));

// Store utilities for development and testing
export const resetStore = () => {
  useStore.setState({} as RootStore, true);
};

export const getStoreSnapshot = () => {
  return useStore.getState();
};

// Subscribe to store changes (useful for debugging)
export const subscribeToStoreChanges = (
  callback: (state: RootStore) => void
) => {
  return useStore.subscribe(callback);
};
