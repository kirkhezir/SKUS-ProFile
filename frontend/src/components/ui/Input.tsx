import { InputHTMLAttributes, forwardRef, ReactNode } from 'react';
import { clsx } from 'clsx';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  variant?: 'default' | 'filled';
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      type = 'text',
      label,
      error,
      helperText,
      leftIcon,
      rightIcon,
      variant = 'default',
      id,
      disabled,
      ...props
    },
    ref
  ) => {
    const inputId = id || `input-${Math.random().toString(36).substr(2, 9)}`;

    const baseInputClasses = clsx(
      'w-full rounded-lg border transition-all duration-200',
      'focus:outline-none focus:ring-2 focus:ring-offset-0',
      'disabled:opacity-50 disabled:cursor-not-allowed'
    );

    const variantClasses = {
      default: clsx(
        'border-gray-300 bg-white',
        'focus:border-blue-500 focus:ring-blue-500',
        error && 'border-red-500 focus:border-red-500 focus:ring-red-500'
      ),
      filled: clsx(
        'border-transparent bg-gray-50',
        'focus:border-blue-500 focus:ring-blue-500 focus:bg-white',
        error && 'border-red-500 focus:border-red-500 focus:ring-red-500 bg-red-50'
      ),
    };

    const sizeClasses = clsx(
      leftIcon && !rightIcon && 'pl-10 pr-3 py-2',
      !leftIcon && rightIcon && 'pl-3 pr-10 py-2',
      leftIcon && rightIcon && 'pl-10 pr-10 py-2',
      !leftIcon && !rightIcon && 'px-3 py-2'
    );

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            {label}
          </label>
        )}
        
        <div className="relative">
          {leftIcon && (
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <span className="w-4 h-4 text-gray-400">
                {leftIcon}
              </span>
            </div>
          )}
          
          <input
            type={type}
            className={clsx(
              baseInputClasses,
              variantClasses[variant],
              sizeClasses,
              className
            )}
            ref={ref}
            id={inputId}
            disabled={disabled}
            {...(error ? { 'aria-invalid': 'true' } : {})}
            aria-describedby={
              error 
                ? `${inputId}-error` 
                : helperText 
                ? `${inputId}-description`
                : undefined
            }
            {...props}
          />
          
          {rightIcon && (
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
              <span className="w-4 h-4 text-gray-400">
                {rightIcon}
              </span>
            </div>
          )}
        </div>
        
        {error && (
          <p id={`${inputId}-error`} className="mt-1 text-sm text-red-600">
            {error}
          </p>
        )}
        
        {helperText && !error && (
          <p id={`${inputId}-description`} className="mt-1 text-sm text-gray-500">
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

export { Input };
