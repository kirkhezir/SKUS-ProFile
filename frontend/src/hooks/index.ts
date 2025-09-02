// Authentication
export { useAuth } from './useAuth';

// Navigation
export { useNavigation } from './useNavigation';

// UI & Theme
export { useTheme } from './useTheme';
export { usePreferenceSync } from './usePreferences';
export {
  useBreakpoint,
  useDeviceType,
  useResponsiveValue,
  useWindowDimensions,
  useMediaQuery,
  useIsMobile,
  useIsTablet,
  useIsDesktop,
  useIsTouchDevice,
  usePrefersDarkMode,
  usePrefersReducedMotion,
  usePrefersHighContrast,
} from './useResponsive';

// Toast Notifications
export { useToast, useToastHelpers } from './useToast';

// Form & Auto-save (Phase 2.6.2)
export {
  useAutoSave,
  useFormSave,
  useFormDraft,
  formatRelativeTime,
} from './useAutoSave';
export type {
  UseAutoSaveOptions,
  AutoSaveState,
  AutoSaveStatusProps,
} from './useAutoSave';

// Query and Mutation re-exports
export * from './queries';
export * from './mutations';
