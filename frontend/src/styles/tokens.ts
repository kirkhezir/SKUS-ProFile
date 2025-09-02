/**
 * Design Tokens for MemberHub Application
 * Comprehensive design system with semantic color tokens
 */

/**
 * Core Color Palette
 * Base colors that remain consistent across themes
 */
export const colors = {
  // Brand Primary (Blue)
  primary: {
    50: '#eff6ff',
    100: '#dbeafe',
    200: '#bfdbfe',
    300: '#93c5fd',
    400: '#60a5fa',
    500: '#3b82f6', // Primary brand color
    600: '#2563eb',
    700: '#1d4ed8',
    800: '#1e40af',
    900: '#1e3a8a',
    950: '#172554',
  },

  // Success (Green)
  success: {
    50: '#f0fdf4',
    100: '#dcfce7',
    200: '#bbf7d0',
    300: '#86efac',
    400: '#4ade80',
    500: '#22c55e',
    600: '#16a34a',
    700: '#15803d',
    800: '#166534',
    900: '#14532d',
    950: '#052e16',
  },

  // Warning (Amber)
  warning: {
    50: '#fffbeb',
    100: '#fef3c7',
    200: '#fde68a',
    300: '#fcd34d',
    400: '#fbbf24',
    500: '#f59e0b',
    600: '#d97706',
    700: '#b45309',
    800: '#92400e',
    900: '#78350f',
    950: '#451a03',
  },

  // Error (Red)
  error: {
    50: '#fef2f2',
    100: '#fee2e2',
    200: '#fecaca',
    300: '#fca5a5',
    400: '#f87171',
    500: '#ef4444',
    600: '#dc2626',
    700: '#b91c1c',
    800: '#991b1b',
    900: '#7f1d1d',
    950: '#450a0a',
  },

  // Info (Cyan)
  info: {
    50: '#ecfeff',
    100: '#cffafe',
    200: '#a5f3fc',
    300: '#67e8f9',
    400: '#22d3ee',
    500: '#06b6d4',
    600: '#0891b2',
    700: '#0e7490',
    800: '#155e75',
    900: '#164e63',
    950: '#083344',
  },

  // Neutral Grays
  gray: {
    50: '#f9fafb',
    100: '#f3f4f6',
    200: '#e5e7eb',
    300: '#d1d5db',
    400: '#9ca3af',
    500: '#6b7280',
    600: '#4b5563',
    700: '#374151',
    800: '#1f2937',
    900: '#111827',
    950: '#030712',
  },

  // Neutral Blues (Slate)
  slate: {
    50: '#f8fafc',
    100: '#f1f5f9',
    200: '#e2e8f0',
    300: '#cbd5e1',
    400: '#94a3b8',
    500: '#64748b',
    600: '#475569',
    700: '#334155',
    800: '#1e293b',
    900: '#0f172a',
    950: '#020617',
  },
} as const;

/**
 * Semantic Color Tokens
 * Theme-aware colors that change based on light/dark mode
 */
export const semanticColors = {
  light: {
    // Background Colors
    background: {
      primary: colors.gray[50], // Main app background
      secondary: colors.gray[100], // Card backgrounds
      tertiary: colors.gray[200], // Subtle backgrounds
      elevated: '#ffffff', // Modal, dropdown backgrounds
    },

    // Text Colors
    text: {
      primary: colors.gray[900], // Primary text
      secondary: colors.gray[600], // Secondary text
      tertiary: colors.gray[500], // Tertiary text
      inverse: '#ffffff', // Text on dark backgrounds
      placeholder: colors.gray[400], // Placeholder text
    },

    // Border Colors
    border: {
      primary: colors.gray[200], // Default borders
      secondary: colors.gray[300], // Emphasized borders
      focus: colors.primary[500], // Focus rings
      error: colors.error[300], // Error borders
    },

    // Interactive Colors
    interactive: {
      primary: colors.primary[500],
      'primary-hover': colors.primary[600],
      'primary-active': colors.primary[700],
      secondary: colors.gray[100],
      'secondary-hover': colors.gray[200],
      'secondary-active': colors.gray[300],
    },

    // Surface Colors (for cards, panels)
    surface: {
      primary: '#ffffff',
      secondary: colors.gray[50],
      tertiary: colors.gray[100],
      elevated: '#ffffff',
    },
  },

  dark: {
    // Background Colors
    background: {
      primary: colors.gray[950], // Main app background
      secondary: colors.gray[900], // Card backgrounds
      tertiary: colors.gray[800], // Subtle backgrounds
      elevated: colors.gray[800], // Modal, dropdown backgrounds
    },

    // Text Colors
    text: {
      primary: colors.gray[50], // Primary text
      secondary: colors.gray[300], // Secondary text
      tertiary: colors.gray[400], // Tertiary text
      inverse: colors.gray[900], // Text on light backgrounds
      placeholder: colors.gray[500], // Placeholder text
    },

    // Border Colors
    border: {
      primary: colors.gray[700], // Default borders
      secondary: colors.gray[600], // Emphasized borders
      focus: colors.primary[400], // Focus rings
      error: colors.error[400], // Error borders
    },

    // Interactive Colors
    interactive: {
      primary: colors.primary[400],
      'primary-hover': colors.primary[300],
      'primary-active': colors.primary[200],
      secondary: colors.gray[800],
      'secondary-hover': colors.gray[700],
      'secondary-active': colors.gray[600],
    },

    // Surface Colors (for cards, panels)
    surface: {
      primary: colors.gray[900],
      secondary: colors.gray[800],
      tertiary: colors.gray[700],
      elevated: colors.gray[800],
    },
  },
} as const;

/**
 * Typography Scale
 * Consistent text sizing and line heights
 */
export const typography = {
  // Font Families
  fontFamily: {
    sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
    mono: ['SF Mono', 'Monaco', 'Cascadia Code', 'monospace'],
  },

  // Font Sizes with line heights
  fontSize: {
    xs: { size: '0.75rem', lineHeight: '1rem' }, // 12px
    sm: { size: '0.875rem', lineHeight: '1.25rem' }, // 14px
    base: { size: '1rem', lineHeight: '1.5rem' }, // 16px
    lg: { size: '1.125rem', lineHeight: '1.75rem' }, // 18px
    xl: { size: '1.25rem', lineHeight: '1.75rem' }, // 20px
    '2xl': { size: '1.5rem', lineHeight: '2rem' }, // 24px
    '3xl': { size: '1.875rem', lineHeight: '2.25rem' }, // 30px
    '4xl': { size: '2.25rem', lineHeight: '2.5rem' }, // 36px
    '5xl': { size: '3rem', lineHeight: '1' }, // 48px
    '6xl': { size: '3.75rem', lineHeight: '1' }, // 60px
  },

  // Font Weights
  fontWeight: {
    normal: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },

  // Letter Spacing
  letterSpacing: {
    tighter: '-0.05em',
    tight: '-0.025em',
    normal: '0em',
    wide: '0.025em',
    wider: '0.05em',
    widest: '0.1em',
  },
} as const;

/**
 * Spacing Scale
 * Consistent spacing throughout the application
 */
export const spacing = {
  0: '0px',
  px: '1px',
  0.5: '0.125rem', // 2px
  1: '0.25rem', // 4px
  1.5: '0.375rem', // 6px
  2: '0.5rem', // 8px
  2.5: '0.625rem', // 10px
  3: '0.75rem', // 12px
  3.5: '0.875rem', // 14px
  4: '1rem', // 16px
  5: '1.25rem', // 20px
  6: '1.5rem', // 24px
  7: '1.75rem', // 28px
  8: '2rem', // 32px
  9: '2.25rem', // 36px
  10: '2.5rem', // 40px
  11: '2.75rem', // 44px
  12: '3rem', // 48px
  14: '3.5rem', // 56px
  16: '4rem', // 64px
  20: '5rem', // 80px
  24: '6rem', // 96px
  28: '7rem', // 112px
  32: '8rem', // 128px
  36: '9rem', // 144px
  40: '10rem', // 160px
  44: '11rem', // 176px
  48: '12rem', // 192px
  52: '13rem', // 208px
  56: '14rem', // 224px
  60: '15rem', // 240px
  64: '16rem', // 256px
  72: '18rem', // 288px
  80: '20rem', // 320px
  96: '24rem', // 384px
} as const;

/**
 * Border Radius Scale
 */
export const borderRadius = {
  none: '0px',
  sm: '0.125rem', // 2px
  base: '0.25rem', // 4px
  md: '0.375rem', // 6px
  lg: '0.5rem', // 8px
  xl: '0.75rem', // 12px
  '2xl': '1rem', // 16px
  '3xl': '1.5rem', // 24px
  full: '9999px',
} as const;

/**
 * Shadow Scale
 */
export const shadows = {
  sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
  base: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
  md: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
  lg: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
  xl: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
  '2xl': '0 25px 50px -12px rgb(0 0 0 / 0.25)',
  inner: 'inset 0 2px 4px 0 rgb(0 0 0 / 0.05)',
  none: '0 0 #0000',
} as const;

/**
 * Animation Durations
 */
export const duration = {
  fast: '150ms',
  normal: '300ms',
  slow: '500ms',
} as const;

/**
 * Breakpoints
 */
export const breakpoints = {
  xs: '475px',
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1536px',
} as const;

/**
 * Z-Index Scale
 */
export const zIndex = {
  hide: -1,
  auto: 'auto',
  base: 0,
  docked: 10,
  dropdown: 1000,
  sticky: 1100,
  banner: 1200,
  overlay: 1300,
  modal: 1400,
  popover: 1500,
  skipLink: 1600,
  toast: 1700,
  tooltip: 1800,
} as const;

/**
 * Component-specific tokens
 */
export const components = {
  // Button tokens
  button: {
    height: {
      sm: spacing[8], // 32px
      md: spacing[10], // 40px
      lg: spacing[12], // 48px
    },
    padding: {
      sm: { x: spacing[3], y: spacing[1.5] }, // 12px, 6px
      md: { x: spacing[4], y: spacing[2] }, // 16px, 8px
      lg: { x: spacing[6], y: spacing[3] }, // 24px, 12px
    },
    borderRadius: {
      sm: borderRadius.md,
      md: borderRadius.lg,
      lg: borderRadius.xl,
    },
  },

  // Input tokens
  input: {
    height: {
      sm: spacing[8], // 32px
      md: spacing[10], // 40px
      lg: spacing[12], // 48px
    },
    padding: {
      sm: { x: spacing[3], y: spacing[1.5] },
      md: { x: spacing[4], y: spacing[2] },
      lg: { x: spacing[4], y: spacing[3] },
    },
    borderRadius: borderRadius.lg,
  },

  // Card tokens
  card: {
    padding: {
      sm: spacing[4], // 16px
      md: spacing[6], // 24px
      lg: spacing[8], // 32px
    },
    borderRadius: borderRadius.xl,
    shadow: shadows.base,
  },

  // Modal tokens
  modal: {
    borderRadius: borderRadius['2xl'],
    shadow: shadows['2xl'],
    backdrop: 'rgba(0, 0, 0, 0.5)',
  },
} as const;

/**
 * Theme configuration object
 * Used by theme provider and components
 */
export const theme = {
  colors,
  semanticColors,
  typography,
  spacing,
  borderRadius,
  shadows,
  duration,
  breakpoints,
  zIndex,
  components,
} as const;

export type Theme = typeof theme;
export type ThemeMode = 'light' | 'dark';
