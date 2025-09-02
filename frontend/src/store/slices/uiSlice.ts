import type { StateCreator } from 'zustand';
import type { RootStore, UIState, UIActions, Notification } from '../types';

// UI slice type combining state and actions
export interface UISlice extends UIState, UIActions {}

// Create UI slice
export const createUISlice: StateCreator<
  RootStore,
  [['zustand/immer', never]],
  [],
  UISlice
> = set => ({
  // Initial state
  sidebarOpen: true,
  theme: 'light',
  notifications: [],
  loading: {
    global: false,
    dashboard: false,
    members: false,
    churches: false,
    events: false,
  },
  modals: {
    addMember: false,
    editMember: false,
    deleteMember: false,
    addChurch: false,
    editChurch: false,
    addEvent: false,
    editEvent: false,
  },

  // Actions
  toggleSidebar: () => {
    set(state => {
      state.ui.sidebarOpen = !state.ui.sidebarOpen;
    });
  },

  setSidebarOpen: (open: boolean) => {
    set(state => {
      state.ui.sidebarOpen = open;
    });
  },

  setTheme: (theme: UIState['theme']) => {
    set(state => {
      state.ui.theme = theme;
    });

    // Apply theme to document root
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else if (theme === 'light') {
      root.classList.remove('dark');
    } else {
      // System theme - check system preference
      const systemTheme = window.matchMedia(
        '(prefers-color-scheme: dark)'
      ).matches;
      if (systemTheme) {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    }
  },

  addNotification: (notification: Omit<Notification, 'id' | 'createdAt'>) => {
    const id = `notification-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const createdAt = new Date().toISOString();

    set(state => {
      state.ui.notifications.push({
        ...notification,
        id,
        createdAt,
      });
    });

    // Auto-remove notification after duration
    if (notification.duration && notification.duration > 0) {
      setTimeout(() => {
        set(state => {
          state.ui.notifications = state.ui.notifications.filter(
            n => n.id !== id
          );
        });
      }, notification.duration);
    }
  },

  removeNotification: (id: string) => {
    set(state => {
      state.ui.notifications = state.ui.notifications.filter(n => n.id !== id);
    });
  },

  clearNotifications: () => {
    set(state => {
      state.ui.notifications = [];
    });
  },

  setLoading: (key: keyof UIState['loading'], loading: boolean) => {
    set(state => {
      state.ui.loading[key] = loading;
    });
  },

  openModal: (modal: keyof UIState['modals']) => {
    set(state => {
      state.ui.modals[modal] = true;
    });
  },

  closeModal: (modal: keyof UIState['modals']) => {
    set(state => {
      state.ui.modals[modal] = false;
    });
  },

  closeAllModals: () => {
    set(state => {
      Object.keys(state.ui.modals).forEach(modal => {
        state.ui.modals[modal as keyof UIState['modals']] = false;
      });
    });
  },
});
