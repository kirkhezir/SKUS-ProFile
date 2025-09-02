import { useState, useEffect } from 'react';
import { useDeviceType, useBreakpoint } from './useResponsive';

export interface NavigationState {
  isOpen: boolean;
  isMobileMenuOpen: boolean;
  isSidebarCollapsed: boolean;
}

export interface NavigationActions {
  openMobileMenu: () => void;
  closeMobileMenu: () => void;
  toggleMobileMenu: () => void;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
}

export interface UseNavigationReturn
  extends NavigationState,
    NavigationActions {
  shouldShowMobileMenu: boolean;
  shouldShowDesktopSidebar: boolean;
  shouldAutoCollapse: boolean;
}

/**
 * Enhanced navigation hook for responsive navigation management
 * Handles mobile menu and sidebar states with responsive behavior
 */
export function useNavigation(): UseNavigationReturn {
  const { isMobile, isTablet } = useDeviceType();
  const breakpoint = useBreakpoint();

  // Navigation state
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(() => {
    // Initialize from localStorage or default based on device
    try {
      const saved = localStorage.getItem('sidebarCollapsed');
      if (saved !== null) {
        return JSON.parse(saved);
      }
    } catch (error) {
      console.warn(
        'Failed to parse sidebarCollapsed from localStorage:',
        error
      );
    }

    // Default: collapsed on mobile/tablet, expanded on desktop
    return isMobile || isTablet;
  });

  // Auto-collapse logic based on device type
  const shouldAutoCollapse =
    isMobile || (isTablet && breakpoint.current === 'sm');
  const shouldShowMobileMenu = isMobile;
  const shouldShowDesktopSidebar = !isMobile;

  // Auto-collapse sidebar when switching to mobile/tablet
  useEffect(() => {
    if (shouldAutoCollapse && !isSidebarCollapsed) {
      setIsSidebarCollapsed(true);
    }
  }, [shouldAutoCollapse, isSidebarCollapsed]);

  // Save sidebar state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(
        'sidebarCollapsed',
        JSON.stringify(isSidebarCollapsed)
      );
    } catch (error) {
      console.warn('Failed to save sidebarCollapsed to localStorage:', error);
    }
  }, [isSidebarCollapsed]);

  // Close mobile menu when switching to desktop
  useEffect(() => {
    if (!shouldShowMobileMenu && isMobileMenuOpen) {
      setIsMobileMenuOpen(false);
    }
  }, [shouldShowMobileMenu, isMobileMenuOpen]);

  // Close mobile menu on route change (if using react-router)
  useEffect(() => {
    const handleRouteChange = () => {
      if (isMobileMenuOpen) {
        setIsMobileMenuOpen(false);
      }
    };

    // Listen for popstate events (back/forward navigation)
    window.addEventListener('popstate', handleRouteChange);

    return () => {
      window.removeEventListener('popstate', handleRouteChange);
    };
  }, [isMobileMenuOpen]);

  // Actions
  const openMobileMenu = () => setIsMobileMenuOpen(true);
  const closeMobileMenu = () => setIsMobileMenuOpen(false);
  const toggleMobileMenu = () => setIsMobileMenuOpen((prev: boolean) => !prev);

  const toggleSidebar = () => setIsSidebarCollapsed((prev: boolean) => !prev);
  const setSidebarCollapsedValue = (collapsed: boolean) =>
    setIsSidebarCollapsed(collapsed);

  return {
    // State
    isOpen: isMobileMenuOpen || !isSidebarCollapsed,
    isMobileMenuOpen,
    isSidebarCollapsed,

    // Computed state
    shouldShowMobileMenu,
    shouldShowDesktopSidebar,
    shouldAutoCollapse,

    // Actions
    openMobileMenu,
    closeMobileMenu,
    toggleMobileMenu,
    toggleSidebar,
    setSidebarCollapsed: setSidebarCollapsedValue,
  };
}
