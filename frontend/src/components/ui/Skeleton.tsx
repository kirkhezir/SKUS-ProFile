import React from 'react';
import { cn } from '../../utils';

export interface SkeletonProps {
  className?: string;
  width?: string | number;
  height?: string | number;
  circle?: boolean;
  lines?: number;
  animate?: boolean;
}

/**
 * Skeleton Component for Loading States
 * Provides placeholder loading animation while content loads
 */
const Skeleton: React.FC<SkeletonProps> = ({
  className,
  width,
  height,
  circle = false,
  lines = 1,
  animate = true,
}) => {
  const baseClasses = cn(
    'bg-gray-200 rounded',
    animate && 'animate-pulse',
    circle && 'rounded-full',
    // Default dimensions if not specified
    !width && !height && 'h-4 w-full',
    className
  );

  // Handle custom dimensions with CSS classes when possible
  const getWidthClass = (w: string | number | undefined) => {
    if (!w) return '';
    if (typeof w === 'string') {
      // Common width values
      const widthMap: Record<string, string> = {
        '25%': 'w-1/4',
        '50%': 'w-1/2',
        '75%': 'w-3/4',
        '100%': 'w-full',
      };
      return widthMap[w] || '';
    }
    return '';
  };

  const getHeightClass = (h: string | number | undefined) => {
    if (!h) return '';
    if (typeof h === 'string') {
      // Common height values
      const heightMap: Record<string, string> = {
        '16px': 'h-4',
        '20px': 'h-5',
        '24px': 'h-6',
        '32px': 'h-8',
        '40px': 'h-10',
        '48px': 'h-12',
      };
      return heightMap[h] || '';
    }
    if (typeof h === 'number') {
      // Convert common pixel values to Tailwind classes
      const pixelMap: Record<number, string> = {
        16: 'h-4',
        20: 'h-5',
        24: 'h-6',
        32: 'h-8',
        40: 'h-10',
        48: 'h-12',
        64: 'h-16',
      };
      return pixelMap[h] || '';
    }
    return '';
  };

  const dimensionClasses = cn(getWidthClass(width), getHeightClass(height));

  // Create inline styles for dimensions that don't map to Tailwind classes
  const inlineStyles: React.CSSProperties = {};

  if (width && !getWidthClass(width)) {
    inlineStyles.width = typeof width === 'number' ? `${width}px` : width;
  }

  if (height && !getHeightClass(height)) {
    inlineStyles.height = typeof height === 'number' ? `${height}px` : height;
  }

  if (lines === 1) {
    return (
      <div className={cn(baseClasses, dimensionClasses)} style={inlineStyles} />
    );
  }

  return (
    <div className="space-y-2">
      {Array.from({ length: lines }, (_, index) => (
        <div
          key={index}
          className={cn(
            baseClasses,
            dimensionClasses,
            // Vary the width of lines for more realistic appearance
            index === lines - 1 && lines > 1 && 'w-3/4'
          )}
          style={index === lines - 1 && lines > 1 ? {} : inlineStyles}
        />
      ))}
    </div>
  );
};

export { Skeleton };
