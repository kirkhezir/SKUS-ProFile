import { useContext } from 'react';
import { ThemeContext, type ThemeContextType } from '../contexts/ThemeContext';

/**
 * Hook to use theme context
 */
export function useTheme(): ThemeContextType {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

/**
 * Hook to get current theme colors
 */
export function useThemeColors() {
  const { colors } = useTheme();
  return colors;
}

/**
 * Hook to check if dark mode is active
 */
export function useIsDarkMode() {
  const { isDark } = useTheme();
  return isDark;
}

/**
 * Hook to get and set theme mode
 */
export function useThemeMode() {
  const { mode, setMode, isDark } = useTheme();

  return {
    mode,
    isDark,
    setMode,
    toggleMode: () => {
      setMode(isDark ? 'light' : 'dark');
    },
    setSystemMode: () => {
      setMode('system');
    },
  };
}
