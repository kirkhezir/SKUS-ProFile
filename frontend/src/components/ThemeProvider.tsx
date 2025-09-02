import { useEffect, ReactNode } from 'react';
import { theme, semanticColors, type ThemeMode } from '../styles/tokens';
import { useUI, useUIActions } from '../store';
import { ThemeContext, type ThemeContextType } from '../contexts/ThemeContext';

/**
 * Theme Provider Props
 */
interface ThemeProviderProps {
  children: ReactNode;
}

/**
 * Theme Provider Component
 * Manages theme state and applies CSS custom properties
 */
export function ThemeProvider({ children }: ThemeProviderProps) {
  const ui = useUI();
  const { setTheme } = useUIActions();

  // Determine if we're in dark mode
  const isDark =
    ui.theme === 'dark' ||
    (ui.theme === 'system' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);

  // Get current semantic colors based on theme
  const colors = isDark ? semanticColors.dark : semanticColors.light;

  // Apply CSS custom properties to document root
  useEffect(() => {
    const root = document.documentElement;

    // Apply semantic color variables
    Object.entries(colors.background).forEach(([key, value]) => {
      root.style.setProperty(`--color-background-${key}`, value);
    });

    Object.entries(colors.text).forEach(([key, value]) => {
      root.style.setProperty(`--color-text-${key}`, value);
    });

    Object.entries(colors.border).forEach(([key, value]) => {
      root.style.setProperty(`--color-border-${key}`, value);
    });

    Object.entries(colors.interactive).forEach(([key, value]) => {
      root.style.setProperty(`--color-interactive-${key}`, value);
    });

    Object.entries(colors.surface).forEach(([key, value]) => {
      root.style.setProperty(`--color-surface-${key}`, value);
    });

    // Apply brand colors
    Object.entries(theme.colors.primary).forEach(([key, value]) => {
      root.style.setProperty(`--color-primary-${key}`, value);
    });

    Object.entries(theme.colors.success).forEach(([key, value]) => {
      root.style.setProperty(`--color-success-${key}`, value);
    });

    Object.entries(theme.colors.warning).forEach(([key, value]) => {
      root.style.setProperty(`--color-warning-${key}`, value);
    });

    Object.entries(theme.colors.error).forEach(([key, value]) => {
      root.style.setProperty(`--color-error-${key}`, value);
    });

    Object.entries(theme.colors.info).forEach(([key, value]) => {
      root.style.setProperty(`--color-info-${key}`, value);
    });

    // Apply spacing variables
    Object.entries(theme.spacing).forEach(([key, value]) => {
      root.style.setProperty(`--spacing-${key}`, value);
    });

    // Apply typography variables
    Object.entries(theme.typography.fontSize).forEach(([key, config]) => {
      root.style.setProperty(`--font-size-${key}`, config.size);
      root.style.setProperty(`--line-height-${key}`, config.lineHeight);
    });

    // Apply shadow variables
    Object.entries(theme.shadows).forEach(([key, value]) => {
      root.style.setProperty(`--shadow-${key}`, value);
    });

    // Apply border radius variables
    Object.entries(theme.borderRadius).forEach(([key, value]) => {
      root.style.setProperty(`--radius-${key}`, value);
    });

    // Apply component-specific variables
    root.style.setProperty(
      '--button-height-sm',
      theme.components.button.height.sm
    );
    root.style.setProperty(
      '--button-height-md',
      theme.components.button.height.md
    );
    root.style.setProperty(
      '--button-height-lg',
      theme.components.button.height.lg
    );

    root.style.setProperty(
      '--input-height-sm',
      theme.components.input.height.sm
    );
    root.style.setProperty(
      '--input-height-md',
      theme.components.input.height.md
    );
    root.style.setProperty(
      '--input-height-lg',
      theme.components.input.height.lg
    );

    root.style.setProperty('--card-radius', theme.components.card.borderRadius);
    root.style.setProperty(
      '--modal-radius',
      theme.components.modal.borderRadius
    );
  }, [colors, isDark]);

  // Listen for system theme changes
  useEffect(() => {
    if (ui.theme === 'system') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

      const handleChange = () => {
        // Force re-render by setting theme to system again
        setTheme('system');
      };

      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }
  }, [ui.theme, setTheme]);

  // Apply dark class to html element
  useEffect(() => {
    const htmlElement = document.documentElement;

    if (isDark) {
      htmlElement.classList.add('dark');
    } else {
      htmlElement.classList.remove('dark');
    }
  }, [isDark]);

  const contextValue: ThemeContextType = {
    theme,
    mode: (ui.theme === 'system'
      ? isDark
        ? 'dark'
        : 'light'
      : ui.theme) as ThemeMode,
    isDark,
    setMode: setTheme,
    colors,
  };

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
}
