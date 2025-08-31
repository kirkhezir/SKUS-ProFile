import { HTMLAttributes, forwardRef, ReactNode } from 'react';
import { clsx } from 'clsx';

export interface ContainerProps extends HTMLAttributes<HTMLDivElement> {
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  children: ReactNode;
}

const Container = forwardRef<HTMLDivElement, ContainerProps>(
  (
    {
      children,
      className,
      size = 'xl',
      padding = 'md',
      ...props
    },
    ref
  ) => {
    const sizeClasses = {
      sm: 'max-w-2xl',
      md: 'max-w-4xl',
      lg: 'max-w-6xl',
      xl: 'max-w-7xl',
      full: 'max-w-full',
    };

    const paddingClasses = {
      none: '',
      sm: 'px-4 py-4',
      md: 'px-6 py-8 lg:px-8',
      lg: 'px-8 py-12 lg:px-12',
    };

    return (
      <div
        ref={ref}
        className={clsx(
          'mx-auto w-full',
          sizeClasses[size],
          paddingClasses[padding],
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Container.displayName = 'Container';

export { Container };
