import { useState, useEffect } from 'react';
import { responsive } from '../utils/responsive';

/**
 * Breakpoint names
 */
export type Breakpoint = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';

/**
 * Device types
 */
export type DeviceType = 'mobile' | 'tablet' | 'desktop';

/**
 * Hook to track current breakpoint
 */
export function useBreakpoint(): {
  current: Breakpoint;
  isAbove: (breakpoint: Breakpoint) => boolean;
  isBelow: (breakpoint: Breakpoint) => boolean;
  isBetween: (min: Breakpoint, max: Breakpoint) => boolean;
} {
  const [current, setCurrent] = useState<Breakpoint>('sm');

  useEffect(() => {
    const updateBreakpoint = () => {
      const width = window.innerWidth;
      const { breakpoints } = responsive;

      if (width >= parseInt(breakpoints['2xl'])) {
        setCurrent('2xl');
      } else if (width >= parseInt(breakpoints.xl)) {
        setCurrent('xl');
      } else if (width >= parseInt(breakpoints.lg)) {
        setCurrent('lg');
      } else if (width >= parseInt(breakpoints.md)) {
        setCurrent('md');
      } else if (width >= parseInt(breakpoints.sm)) {
        setCurrent('sm');
      } else {
        setCurrent('xs');
      }
    };

    // Set initial breakpoint
    updateBreakpoint();

    // Listen for window resize
    window.addEventListener('resize', updateBreakpoint);

    return () => window.removeEventListener('resize', updateBreakpoint);
  }, []);

  const breakpointOrder: Breakpoint[] = ['xs', 'sm', 'md', 'lg', 'xl', '2xl'];

  const isAbove = (breakpoint: Breakpoint): boolean => {
    const currentIndex = breakpointOrder.indexOf(current);
    const targetIndex = breakpointOrder.indexOf(breakpoint);
    return currentIndex > targetIndex;
  };

  const isBelow = (breakpoint: Breakpoint): boolean => {
    const currentIndex = breakpointOrder.indexOf(current);
    const targetIndex = breakpointOrder.indexOf(breakpoint);
    return currentIndex < targetIndex;
  };

  const isBetween = (min: Breakpoint, max: Breakpoint): boolean => {
    const currentIndex = breakpointOrder.indexOf(current);
    const minIndex = breakpointOrder.indexOf(min);
    const maxIndex = breakpointOrder.indexOf(max);
    return currentIndex >= minIndex && currentIndex <= maxIndex;
  };

  return {
    current,
    isAbove,
    isBelow,
    isBetween,
  };
}

/**
 * Hook to track device type
 */
export function useDeviceType(): {
  deviceType: DeviceType;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
} {
  const [deviceType, setDeviceType] = useState<DeviceType>('desktop');

  useEffect(() => {
    const updateDeviceType = () => {
      if (responsive.isMobile()) {
        setDeviceType('mobile');
      } else if (responsive.isTablet()) {
        setDeviceType('tablet');
      } else {
        setDeviceType('desktop');
      }
    };

    // Set initial device type
    updateDeviceType();

    // Listen for window resize
    window.addEventListener('resize', updateDeviceType);

    return () => window.removeEventListener('resize', updateDeviceType);
  }, []);

  return {
    deviceType,
    isMobile: deviceType === 'mobile',
    isTablet: deviceType === 'tablet',
    isDesktop: deviceType === 'desktop',
  };
}

/**
 * Hook for responsive values
 * Returns different values based on current breakpoint
 */
export function useResponsiveValue<T>(values: {
  base?: T;
  xs?: T;
  sm?: T;
  md?: T;
  lg?: T;
  xl?: T;
  '2xl'?: T;
}): T | undefined {
  const { current } = useBreakpoint();
  const [value, setValue] = useState<T | undefined>(values.base);

  useEffect(() => {
    const newValue = responsive.getResponsiveValue(values);
    setValue(newValue);
  }, [current, values]);

  return value;
}

/**
 * Hook to track window dimensions
 */
export function useWindowDimensions(): {
  width: number;
  height: number;
  orientation: 'portrait' | 'landscape';
} {
  const [dimensions, setDimensions] = useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 1024,
    height: typeof window !== 'undefined' ? window.innerHeight : 768,
    orientation: 'landscape' as 'portrait' | 'landscape',
  });

  useEffect(() => {
    const updateDimensions = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      const orientation = width > height ? 'landscape' : 'portrait';

      setDimensions({ width, height, orientation });
    };

    // Set initial dimensions
    updateDimensions();

    // Listen for window resize and orientation change
    window.addEventListener('resize', updateDimensions);
    window.addEventListener('orientationchange', updateDimensions);

    return () => {
      window.removeEventListener('resize', updateDimensions);
      window.removeEventListener('orientationchange', updateDimensions);
    };
  }, []);

  return dimensions;
}

/**
 * Hook for media query matching
 */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const mediaQuery = window.matchMedia(query);
    setMatches(mediaQuery.matches);

    const handleChange = (event: MediaQueryListEvent) => {
      setMatches(event.matches);
    };

    mediaQuery.addEventListener('change', handleChange);

    return () => {
      mediaQuery.removeEventListener('change', handleChange);
    };
  }, [query]);

  return matches;
}

/**
 * Predefined media query hooks
 */
export const useIsMobile = () => useMediaQuery('(max-width: 767px)');
export const useIsTablet = () =>
  useMediaQuery('(min-width: 768px) and (max-width: 1023px)');
export const useIsDesktop = () => useMediaQuery('(min-width: 1024px)');
export const useIsTouchDevice = () =>
  useMediaQuery('(hover: none) and (pointer: coarse)');
export const usePrefersDarkMode = () =>
  useMediaQuery('(prefers-color-scheme: dark)');
export const usePrefersReducedMotion = () =>
  useMediaQuery('(prefers-reduced-motion: reduce)');
export const usePrefersHighContrast = () =>
  useMediaQuery('(prefers-contrast: high)');
