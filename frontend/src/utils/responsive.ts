/**
 * Responsive Design Utilities for MemberHub
 * Mobile-first responsive design system with enhanced breakpoints
 */

import { breakpoints } from '../styles/tokens';

/**
 * Breakpoint utilities for programmatic responsive design
 */
export const responsive = {
  // Breakpoint values
  breakpoints,

  // Media query generators
  mediaQueries: {
    xs: `@media (min-width: ${breakpoints.xs})`,
    sm: `@media (min-width: ${breakpoints.sm})`,
    md: `@media (min-width: ${breakpoints.md})`,
    lg: `@media (min-width: ${breakpoints.lg})`,
    xl: `@media (min-width: ${breakpoints.xl})`,
    '2xl': `@media (min-width: ${breakpoints['2xl']})`,

    // Max-width queries for specific ranges
    'max-xs': `@media (max-width: ${parseInt(breakpoints.xs) - 1}px)`,
    'max-sm': `@media (max-width: ${parseInt(breakpoints.sm) - 1}px)`,
    'max-md': `@media (max-width: ${parseInt(breakpoints.md) - 1}px)`,
    'max-lg': `@media (max-width: ${parseInt(breakpoints.lg) - 1}px)`,
    'max-xl': `@media (max-width: ${parseInt(breakpoints.xl) - 1}px)`,

    // Range queries
    'sm-to-md': `@media (min-width: ${breakpoints.sm}) and (max-width: ${parseInt(breakpoints.md) - 1}px)`,
    'md-to-lg': `@media (min-width: ${breakpoints.md}) and (max-width: ${parseInt(breakpoints.lg) - 1}px)`,
    'lg-to-xl': `@media (min-width: ${breakpoints.lg}) and (max-width: ${parseInt(breakpoints.xl) - 1}px)`,
  },

  // Device type detection utilities
  isMobile: () => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth < parseInt(breakpoints.md);
  },

  isTablet: () => {
    if (typeof window === 'undefined') return false;
    const width = window.innerWidth;
    return (
      width >= parseInt(breakpoints.md) && width < parseInt(breakpoints.lg)
    );
  },

  isDesktop: () => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth >= parseInt(breakpoints.lg);
  },

  // Responsive value selector
  getResponsiveValue: <T>(values: {
    base?: T;
    xs?: T;
    sm?: T;
    md?: T;
    lg?: T;
    xl?: T;
    '2xl'?: T;
  }): T | undefined => {
    if (typeof window === 'undefined') return values.base;

    const width = window.innerWidth;

    if (width >= parseInt(breakpoints['2xl']) && values['2xl'] !== undefined) {
      return values['2xl'];
    }
    if (width >= parseInt(breakpoints.xl) && values.xl !== undefined) {
      return values.xl;
    }
    if (width >= parseInt(breakpoints.lg) && values.lg !== undefined) {
      return values.lg;
    }
    if (width >= parseInt(breakpoints.md) && values.md !== undefined) {
      return values.md;
    }
    if (width >= parseInt(breakpoints.sm) && values.sm !== undefined) {
      return values.sm;
    }
    if (width >= parseInt(breakpoints.xs) && values.xs !== undefined) {
      return values.xs;
    }

    return values.base;
  },
} as const;

/**
 * Container max-widths for responsive layouts
 */
export const containerMaxWidths = {
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1536px',
} as const;

/**
 * Responsive spacing scale
 * Provides different spacing values at different breakpoints
 */
export const responsiveSpacing = {
  // Component spacing that scales with screen size
  component: {
    padding: {
      mobile: '1rem',
      tablet: '1.5rem',
      desktop: '2rem',
    },
    margin: {
      mobile: '0.5rem',
      tablet: '1rem',
      desktop: '1.5rem',
    },
    gap: {
      mobile: '0.75rem',
      tablet: '1rem',
      desktop: '1.25rem',
    },
  },

  // Section spacing
  section: {
    padding: {
      mobile: '2rem 1rem',
      tablet: '3rem 1.5rem',
      desktop: '4rem 2rem',
    },
  },
} as const;

/**
 * Typography scale that responds to screen size
 */
export const responsiveTypography = {
  // Heading scales
  heading: {
    h1: {
      mobile: { fontSize: '1.875rem', lineHeight: '2.25rem' }, // text-3xl
      tablet: { fontSize: '2.25rem', lineHeight: '2.5rem' }, // text-4xl
      desktop: { fontSize: '3rem', lineHeight: '1' }, // text-5xl
    },
    h2: {
      mobile: { fontSize: '1.5rem', lineHeight: '2rem' }, // text-2xl
      tablet: { fontSize: '1.875rem', lineHeight: '2.25rem' }, // text-3xl
      desktop: { fontSize: '2.25rem', lineHeight: '2.5rem' }, // text-4xl
    },
    h3: {
      mobile: { fontSize: '1.25rem', lineHeight: '1.75rem' }, // text-xl
      tablet: { fontSize: '1.5rem', lineHeight: '2rem' }, // text-2xl
      desktop: { fontSize: '1.875rem', lineHeight: '2.25rem' }, // text-3xl
    },
  },

  // Body text scales
  body: {
    large: {
      mobile: { fontSize: '1rem', lineHeight: '1.5rem' }, // text-base
      desktop: { fontSize: '1.125rem', lineHeight: '1.75rem' }, // text-lg
    },
    regular: {
      mobile: { fontSize: '0.875rem', lineHeight: '1.25rem' }, // text-sm
      desktop: { fontSize: '1rem', lineHeight: '1.5rem' }, // text-base
    },
    small: {
      mobile: { fontSize: '0.75rem', lineHeight: '1rem' }, // text-xs
      desktop: { fontSize: '0.875rem', lineHeight: '1.25rem' }, // text-sm
    },
  },
} as const;

/**
 * Grid system utilities
 */
export const gridSystem = {
  // Column counts for different screen sizes
  columns: {
    mobile: 4,
    tablet: 8,
    desktop: 12,
  },

  // Gutter sizes
  gutters: {
    mobile: '1rem',
    tablet: '1.5rem',
    desktop: '2rem',
  },
} as const;

/**
 * Touch target utilities for mobile accessibility
 */
export const touchTargets = {
  // Minimum touch target sizes
  minimum: {
    width: '44px',
    height: '44px',
  },

  // Recommended touch target sizes
  recommended: {
    width: '48px',
    height: '48px',
  },

  // Touch target spacing
  spacing: {
    minimum: '8px',
    recommended: '12px',
  },
} as const;
