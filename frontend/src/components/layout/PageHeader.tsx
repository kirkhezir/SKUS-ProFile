import { HTMLAttributes, forwardRef, ReactNode } from 'react';
import { clsx } from 'clsx';

export interface PageHeaderProps extends HTMLAttributes<HTMLDivElement> {
  title: string;
  description?: string;
  actions?: ReactNode;
  breadcrumbs?: ReactNode;
}

const PageHeader = forwardRef<HTMLDivElement, PageHeaderProps>(
  (
    {
      title,
      description,
      actions,
      breadcrumbs,
      className,
      ...props
    },
    ref
  ) => {
    return (
      <div
        ref={ref}
        className={clsx(
          'bg-white border-b border-gray-200',
          className
        )}
        {...props}
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="py-6">
            {breadcrumbs && (
              <div className="mb-4">
                {breadcrumbs}
              </div>
            )}
            
            <div className="flex items-center justify-between">
              <div className="flex-1 min-w-0">
                <h1 className="text-2xl font-semibold text-gray-900 truncate">
                  {title}
                </h1>
                {description && (
                  <p className="mt-1 text-sm text-gray-600">
                    {description}
                  </p>
                )}
              </div>
              
              {actions && (
                <div className="flex items-center space-x-3 ml-4">
                  {actions}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }
);

PageHeader.displayName = 'PageHeader';

export { PageHeader };
