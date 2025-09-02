import React from 'react';
import { cn } from '../../utils';
import { useDeviceType } from '../../hooks/useResponsive';

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  responsiveSize?: {
    mobile?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
    tablet?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
    desktop?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  };
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
  children: React.ReactNode;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      responsiveSize,
      loading = false,
      leftIcon,
      rightIcon,
      fullWidth = false,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    const { deviceType } = useDeviceType();

    // Determine effective size based on device type and responsive size
    const effectiveSize = responsiveSize
      ? responsiveSize[deviceType] || size
      : size;
    const baseClasses = [
      'btn-base',
      'font-medium',
      'border',
      'focus:outline-none',
      'transition-fast',
      'active:scale-[0.98]',
      disabled || loading ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
    ];

    const variantClasses = {
      primary: [
        'bg-interactive-primary',
        'text-white',
        'border-transparent',
        'hover:bg-interactive-primary-hover',
        'active:bg-interactive-primary-active',
        'focus:ring',
        'shadow-sm',
      ],
      secondary: [
        'bg-interactive-secondary',
        'text-primary',
        'border-border-primary',
        'hover:bg-interactive-secondary-hover',
        'active:bg-interactive-secondary-active',
        'focus:ring',
      ],
      outline: [
        'bg-transparent',
        'text-primary',
        'border-border-primary',
        'hover:bg-surface-secondary',
        'hover:border-border-secondary',
        'focus:ring',
      ],
      ghost: [
        'bg-transparent',
        'text-primary',
        'border-transparent',
        'hover:bg-surface-secondary',
        'focus:ring',
      ],
      danger: [
        'bg-semantic-error',
        'text-white',
        'border-transparent',
        'hover:bg-semantic-error-dark',
        'focus:ring-error',
        'shadow-sm',
      ],
    };

    const sizeClasses = {
      xs: ['text-xs', 'px-2.5', 'py-1.5', 'rounded-md', 'min-h-[32px]'],
      sm: ['text-sm', 'px-3', 'py-2', 'rounded-md', 'min-h-[36px]'],
      md: ['text-sm', 'px-4', 'py-2.5', 'rounded-lg', 'min-h-[40px]'],
      lg: ['text-base', 'px-6', 'py-3', 'rounded-lg', 'min-h-[44px]'],
      xl: ['text-lg', 'px-8', 'py-4', 'rounded-xl', 'min-h-[48px]'],
    };

    const widthClasses = fullWidth ? ['w-full'] : [];

    const combinedClasses = cn([
      ...baseClasses,
      ...variantClasses[variant],
      ...sizeClasses[effectiveSize],
      ...widthClasses,
      className,
    ]);

    const iconSize = {
      xs: 'w-3 h-3',
      sm: 'w-4 h-4',
      md: 'w-4 h-4',
      lg: 'w-5 h-5',
      xl: 'w-6 h-6',
    }[effectiveSize];

    const iconSpacing = {
      xs: 'gap-1',
      sm: 'gap-1.5',
      md: 'gap-2',
      lg: 'gap-2.5',
      xl: 'gap-3',
    }[effectiveSize];

    const LoadingSpinner = () => (
      <svg
        className={cn('animate-spin', iconSize)}
        fill="none"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <circle
          className="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="4"
        />
        <path
          className="opacity-75"
          fill="currentColor"
          d="m4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        />
      </svg>
    );

    const isDisabled = disabled || loading;

    return (
      <button
        ref={ref}
        className={combinedClasses}
        disabled={isDisabled}
        {...(isDisabled && { 'aria-disabled': true })}
        {...props}
      >
        <span className={cn('flex items-center justify-center', iconSpacing)}>
          {loading ? (
            <LoadingSpinner />
          ) : leftIcon ? (
            <span className={cn('flex-shrink-0', iconSize)} aria-hidden="true">
              {leftIcon}
            </span>
          ) : null}

          <span className="flex-shrink-0">{children}</span>

          {!loading && rightIcon && (
            <span className={cn('flex-shrink-0', iconSize)} aria-hidden="true">
              {rightIcon}
            </span>
          )}
        </span>
      </button>
    );
  }
);

Button.displayName = 'Button';

export { Button };
