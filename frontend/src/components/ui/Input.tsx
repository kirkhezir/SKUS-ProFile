import React from 'react';
import { cn } from '../../utils';
import { useDeviceType } from '../../hooks/useResponsive';

export interface InputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  variant?: 'default' | 'error' | 'success';
  size?: 'sm' | 'md' | 'lg';
  responsiveSize?: {
    mobile?: 'sm' | 'md' | 'lg';
    tablet?: 'sm' | 'md' | 'lg';
    desktop?: 'sm' | 'md' | 'lg';
  };
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  loading?: boolean;
  label?: string;
  helperText?: string;
  error?: string;
  fullWidth?: boolean;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      type = 'text',
      variant = 'default',
      size = 'md',
      responsiveSize,
      leftIcon,
      rightIcon,
      loading = false,
      label,
      helperText,
      error,
      fullWidth = true,
      disabled,
      id,
      ...props
    },
    ref
  ) => {
    // Use responsive device detection
    const { deviceType } = useDeviceType();

    // Determine the actual size to use
    const actualSize = responsiveSize?.[deviceType] || size;

    // Generate unique ID
    const generatedId = React.useId();
    const inputId = id || generatedId;
    const helperTextId = `${inputId}-helper`;
    const errorId = `${inputId}-error`;

    // Determine actual variant based on error prop
    const actualVariant = error ? 'error' : variant;

    const hasError = actualVariant === 'error';

    const baseClasses = [
      'input-base',
      'transition-fast',
      'focus:outline-none',
      disabled ? 'cursor-not-allowed opacity-50' : 'cursor-text',
    ];

    const variantClasses = {
      default: [
        'border-border-primary',
        'bg-surface-primary',
        'text-primary',
        'focus:border-border-focus',
        'focus:ring',
        'placeholder:text-placeholder',
      ],
      error: [
        'border-border-error',
        'bg-surface-primary',
        'text-primary',
        'focus:border-border-error',
        'focus:ring-error',
        'placeholder:text-placeholder',
      ],
      success: [
        'border-semantic-success',
        'bg-surface-primary',
        'text-primary',
        'focus:border-semantic-success',
        'focus:ring',
        'placeholder:text-placeholder',
      ],
    };

    const sizeClasses = {
      sm: ['text-sm', 'px-3', 'py-2', 'rounded-md', 'min-h-[36px]'],
      md: ['text-sm', 'px-4', 'py-2.5', 'rounded-lg', 'min-h-[40px]'],
      lg: ['text-base', 'px-6', 'py-3', 'rounded-lg', 'min-h-[44px]'],
    };

    const widthClasses = fullWidth ? ['w-full'] : [];

    // Adjust padding when icons are present - use actualSize instead of size
    const iconPaddingClasses = {
      sm: {
        left: leftIcon ? 'pl-10' : '',
        right: rightIcon || loading ? 'pr-10' : '',
      },
      md: {
        left: leftIcon ? 'pl-11' : '',
        right: rightIcon || loading ? 'pr-11' : '',
      },
      lg: {
        left: leftIcon ? 'pl-12' : '',
        right: rightIcon || loading ? 'pr-12' : '',
      },
    };

    const iconSize = {
      sm: 'w-4 h-4',
      md: 'w-5 h-5',
      lg: 'w-6 h-6',
    }[actualSize];

    const iconPosition = {
      sm: { left: 'left-3', right: 'right-3' },
      md: { left: 'left-4', right: 'right-4' },
      lg: { left: 'left-6', right: 'right-6' },
    }[actualSize];

    const inputClasses = cn([
      ...baseClasses,
      ...variantClasses[actualVariant],
      ...sizeClasses[actualSize],
      ...widthClasses,
      iconPaddingClasses[actualSize].left,
      iconPaddingClasses[actualSize].right,
      className,
    ]);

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

    return (
      <div className={cn('relative', widthClasses)}>
        {label && (
          <label
            htmlFor={inputId}
            className={cn(
              'block text-sm font-medium mb-2',
              actualVariant === 'error' ? 'text-semantic-error' : 'text-primary'
            )}
          >
            {label}
          </label>
        )}

        <div className="relative">
          {/* Left Icon */}
          {leftIcon && (
            <div
              className={cn(
                'absolute inset-y-0 flex items-center pointer-events-none',
                iconPosition.left
              )}
            >
              <span
                className={cn(iconSize, 'text-secondary')}
                aria-hidden="true"
              >
                {leftIcon}
              </span>
            </div>
          )}

          {/* Input Field */}
          <input
            ref={ref}
            type={type}
            id={inputId}
            className={inputClasses}
            disabled={disabled || loading}
            aria-describedby={cn(helperText && helperTextId, error && errorId)}
            {...(hasError && { 'aria-invalid': true })}
            {...props}
          />

          {/* Right Icon or Loading Spinner */}
          {(rightIcon || loading) && (
            <div
              className={cn(
                'absolute inset-y-0 flex items-center',
                iconPosition.right
              )}
            >
              {loading ? (
                <LoadingSpinner />
              ) : (
                <span
                  className={cn(iconSize, 'text-secondary')}
                  aria-hidden="true"
                >
                  {rightIcon}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Helper Text or Error Message */}
        {(helperText || error) && (
          <div className="mt-2">
            {error ? (
              <p
                id={errorId}
                className="text-sm text-semantic-error"
                role="alert"
              >
                {error}
              </p>
            ) : helperText ? (
              <p id={helperTextId} className="text-sm text-secondary">
                {helperText}
              </p>
            ) : null}
          </div>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

export { Input };
