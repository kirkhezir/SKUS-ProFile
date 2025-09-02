import React from 'react';
import { Skeleton } from './Skeleton';
import { cn } from '../../utils';

/**
 * Card Skeleton Component
 * Loading placeholder for card-based content
 */
export const CardSkeleton: React.FC<{
  className?: string;
  showImage?: boolean;
}> = ({ className, showImage = false }) => (
  <div
    className={cn('bg-white rounded-lg border border-gray-200 p-6', className)}
  >
    {showImage && <Skeleton height="48px" className="mb-4" />}
    <Skeleton height="24px" className="mb-2" />
    <Skeleton lines={3} height="16px" />
  </div>
);

/**
 * Table Row Skeleton Component
 * Loading placeholder for table rows
 */
export const TableRowSkeleton: React.FC<{
  columns?: number;
  className?: string;
}> = ({ columns = 4, className }) => (
  <tr className={className}>
    {Array.from({ length: columns }, (_, index) => (
      <td key={index} className="px-6 py-4">
        <Skeleton height="20px" />
      </td>
    ))}
  </tr>
);

/**
 * Stats Card Skeleton Component
 * Loading placeholder for dashboard statistics
 */
export const StatsCardSkeleton: React.FC<{ className?: string }> = ({
  className,
}) => (
  <div
    className={cn('bg-white rounded-lg border border-gray-200 p-6', className)}
  >
    <div className="flex items-center justify-between">
      <div className="flex-1">
        <Skeleton height="16px" width="60%" className="mb-2" />
        <Skeleton height="32px" width="40%" />
      </div>
      <Skeleton circle width="48px" height="48px" />
    </div>
  </div>
);

/**
 * User Profile Skeleton Component
 * Loading placeholder for user profile information
 */
export const UserProfileSkeleton: React.FC<{
  className?: string;
  compact?: boolean;
}> = ({ className, compact = false }) => (
  <div className={cn('flex items-center space-x-3', className)}>
    <Skeleton
      circle
      width={compact ? '32px' : '40px'}
      height={compact ? '32px' : '40px'}
    />
    <div className="flex-1">
      <Skeleton
        height={compact ? '16px' : '20px'}
        width="60%"
        className="mb-1"
      />
      {!compact && <Skeleton height="14px" width="40%" />}
    </div>
  </div>
);

/**
 * Chart Skeleton Component
 * Loading placeholder for charts and graphs
 */
export const ChartSkeleton: React.FC<{
  className?: string;
  height?: string;
}> = ({ className, height = '200px' }) => (
  <div
    className={cn('bg-white rounded-lg border border-gray-200 p-6', className)}
  >
    <Skeleton height="24px" width="50%" className="mb-4" />
    <div
      className={cn(
        'bg-gray-100 rounded',
        height === '200px' ? 'h-48' : 'h-64'
      )}
    />
  </div>
);

/**
 * List Item Skeleton Component
 * Loading placeholder for list items
 */
export const ListItemSkeleton: React.FC<{
  className?: string;
  showAvatar?: boolean;
  showActions?: boolean;
}> = ({ className, showAvatar = true, showActions = false }) => (
  <div className={cn('flex items-center justify-between py-3', className)}>
    <div className="flex items-center space-x-3 flex-1">
      {showAvatar && <Skeleton circle width="40px" height="40px" />}
      <div className="flex-1">
        <Skeleton height="20px" width="70%" className="mb-1" />
        <Skeleton height="16px" width="50%" />
      </div>
    </div>
    {showActions && (
      <div className="flex space-x-2">
        <Skeleton width="24px" height="24px" />
        <Skeleton width="24px" height="24px" />
      </div>
    )}
  </div>
);

/**
 * Form Field Skeleton Component
 * Loading placeholder for form fields
 */
export const FormFieldSkeleton: React.FC<{
  className?: string;
  hasLabel?: boolean;
}> = ({ className, hasLabel = true }) => (
  <div className={cn('space-y-2', className)}>
    {hasLabel && <Skeleton height="16px" width="25%" />}
    <Skeleton height="40px" />
  </div>
);

/**
 * Navigation Skeleton Component
 * Loading placeholder for navigation menus
 */
export const NavigationSkeleton: React.FC<{
  className?: string;
  items?: number;
}> = ({ className, items = 5 }) => (
  <div className={cn('space-y-2', className)}>
    {Array.from({ length: items }, (_, index) => (
      <div key={index} className="flex items-center space-x-3 p-3">
        <Skeleton width="24px" height="24px" />
        <Skeleton height="20px" width="60%" />
      </div>
    ))}
  </div>
);

/**
 * Page Header Skeleton Component
 * Loading placeholder for page headers
 */
export const PageHeaderSkeleton: React.FC<{
  className?: string;
  showActions?: boolean;
}> = ({ className, showActions = true }) => (
  <div className={cn('flex items-center justify-between mb-6', className)}>
    <div>
      <Skeleton height="32px" width="200px" className="mb-2" />
      <Skeleton height="16px" width="300px" />
    </div>
    {showActions && (
      <div className="flex space-x-2">
        <Skeleton width="80px" height="40px" />
        <Skeleton width="100px" height="40px" />
      </div>
    )}
  </div>
);
