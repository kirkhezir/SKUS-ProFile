import { HTMLAttributes, forwardRef, ReactNode } from 'react';
import { clsx } from 'clsx';
import { Card } from '@/components/ui';

export interface TrendData {
  value: number;
  direction: 'up' | 'down' | 'neutral';
  label: string;
}

export interface StatsCardProps extends HTMLAttributes<HTMLDivElement> {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: TrendData;
  icon: ReactNode;
  iconColor?: 'blue' | 'green' | 'purple' | 'orange' | 'red';
  href?: string;
}

const StatsCard = forwardRef<HTMLDivElement, StatsCardProps>(
  (
    {
      title,
      value,
      subtitle,
      trend,
      icon,
      iconColor = 'blue',
      href,
      className,
      ...props
    },
    ref
  ) => {
    const iconColorClasses = {
      blue: 'bg-blue-100 text-blue-600',
      green: 'bg-green-100 text-green-600',
      purple: 'bg-purple-100 text-purple-600',
      orange: 'bg-orange-100 text-orange-600',
      red: 'bg-red-100 text-red-600',
    };

    const getTrendColor = (direction: TrendData['direction']) => {
      switch (direction) {
        case 'up':
          return 'text-green-600';
        case 'down':
          return 'text-red-600';
        case 'neutral':
        default:
          return 'text-gray-600';
      }
    };

    const getTrendIcon = (direction: TrendData['direction']) => {
      switch (direction) {
        case 'up':
          return (
            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M5.293 7.707a1 1 0 010-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 01-1.414 1.414L11 5.414V17a1 1 0 11-2 0V5.414L6.707 7.707a1 1 0 01-1.414 0z"
                clipRule="evenodd"
              />
            </svg>
          );
        case 'down':
          return (
            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M14.707 12.293a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 111.414-1.414L9 14.586V3a1 1 0 012 0v11.586l2.293-2.293a1 1 0 011.414 0z"
                clipRule="evenodd"
              />
            </svg>
          );
        case 'neutral':
        default:
          return (
            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z"
                clipRule="evenodd"
              />
            </svg>
          );
      }
    };

    const CardComponent = href ? 'a' : 'div';
    const cardProps = href ? { href } : {};

    return (
      <Card
        ref={ref}
        variant={href ? 'interactive' : 'default'}
        className={clsx(className)}
        {...props}
      >
        <CardComponent {...cardProps} className={href ? 'block' : undefined}>
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <h3 className="text-sm font-medium text-gray-500 mb-2">
                {title}
              </h3>
              <div className="text-2xl font-bold text-gray-900 mb-2">
                {value}
              </div>
              {subtitle && (
                <div className="text-sm text-gray-600">{subtitle}</div>
              )}
              {trend && (
                <div
                  className={clsx(
                    'flex items-center text-sm mt-2',
                    getTrendColor(trend.direction)
                  )}
                >
                  {getTrendIcon(trend.direction)}
                  <span className="ml-1">
                    {trend.direction === 'up'
                      ? '+'
                      : trend.direction === 'down'
                        ? '-'
                        : ''}
                    {Math.abs(trend.value)}
                    {trend.direction !== 'neutral' ? '%' : ''}
                  </span>
                  <span className="ml-1 text-gray-600">{trend.label}</span>
                </div>
              )}
            </div>
            <div
              className={clsx(
                'w-12 h-12 rounded-lg flex items-center justify-center ml-4',
                iconColorClasses[iconColor]
              )}
            >
              <div className="w-6 h-6">{icon}</div>
            </div>
          </div>
        </CardComponent>
      </Card>
    );
  }
);

StatsCard.displayName = 'StatsCard';

export { StatsCard };
