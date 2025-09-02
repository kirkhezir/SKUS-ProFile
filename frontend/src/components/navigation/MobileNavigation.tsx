import React from 'react';
import { cn } from '../../utils';
import { useDeviceType, useBreakpoint } from '../../hooks/useResponsive';

export interface MobileNavigationProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  className?: string;
}

/**
 * Enhanced Mobile Navigation Component
 * Implements mobile-first responsive navigation with improved UX
 */
const MobileNavigation: React.FC<MobileNavigationProps> = ({
  isOpen,
  onClose,
  children,
  className,
}) => {
  const { isMobile } = useDeviceType();
  const breakpoint = useBreakpoint();

  // Close navigation when clicking outside
  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  // Handle escape key
  React.useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  // Prevent body scroll when navigation is open
  React.useEffect(() => {
    if (isOpen && isMobile) {
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = '';
      };
    }
  }, [isOpen, isMobile]);

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop overlay */}
      <div
        className={cn(
          'fixed inset-0 z-40 bg-black transition-opacity duration-300',
          isOpen ? 'opacity-50' : 'opacity-0 pointer-events-none'
        )}
        onClick={handleOverlayClick}
        aria-hidden="true"
      />

      {/* Navigation panel */}
      <div
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex flex-col bg-white shadow-xl',
          'transition-transform duration-300 ease-in-out',
          'w-screen max-w-sm',
          // Responsive width based on breakpoint
          {
            'max-w-xs': breakpoint.current === 'xs',
            'max-w-sm': breakpoint.current === 'sm',
            'max-w-md': ['md', 'lg'].includes(breakpoint.current),
          },
          isOpen ? 'translate-x-0' : '-translate-x-full',
          className
        )}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
      >
        {/* Close button */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Menu</h2>
          <button
            onClick={onClose}
            className={cn(
              'p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100',
              'transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500',
              'touch-target-44' // Ensure 44px touch target
            )}
            aria-label="Close navigation"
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
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Navigation content */}
        <div className="flex-1 overflow-y-auto">{children}</div>
      </div>
    </>
  );
};

export { MobileNavigation };
