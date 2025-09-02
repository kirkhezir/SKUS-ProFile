import React from 'react';
import { cn } from '../../utils';
import { useDeviceType } from '../../hooks/useResponsive';

export interface AppBarProps {
  title?: string;
  onMenuClick?: () => void;
  showMenuButton?: boolean;
  actions?: React.ReactNode;
  className?: string;
}

/**
 * Responsive App Bar Component
 * Mobile-first top navigation bar with menu toggle and actions
 */
const AppBar: React.FC<AppBarProps> = ({
  title = 'MemberHub',
  onMenuClick,
  showMenuButton = true,
  actions,
  className,
}) => {
  const { isMobile, isTablet } = useDeviceType();

  return (
    <header
      className={cn(
        'sticky top-0 z-30 w-full bg-white border-b border-gray-200 shadow-sm',
        'flex items-center justify-between',
        // Responsive padding and height
        {
          'px-4 h-14': isMobile,
          'px-6 h-16': isTablet,
          'px-8 h-16': !isMobile && !isTablet,
        },
        className
      )}
    >
      {/* Left section - Menu button and title */}
      <div className="flex items-center space-x-3 min-w-0">
        {showMenuButton && (isMobile || isTablet) && (
          <button
            onClick={onMenuClick}
            className={cn(
              'flex items-center justify-center rounded-lg',
              'text-gray-600 hover:text-gray-900 hover:bg-gray-100',
              'transition-colors duration-200',
              'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2',
              // Touch-friendly sizing
              'p-2 touch-target-44'
            )}
            aria-label="Open menu"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>
        )}

        {/* App title */}
        <h1
          className={cn('font-semibold text-gray-900 truncate', {
            'text-lg': isMobile,
            'text-xl': isTablet,
            'text-2xl': !isMobile && !isTablet,
          })}
        >
          {title}
        </h1>
      </div>

      {/* Right section - Actions */}
      {actions && (
        <div className="flex items-center space-x-2 flex-shrink-0">
          {actions}
        </div>
      )}
    </header>
  );
};

export { AppBar };
