import { HTMLAttributes, forwardRef } from 'react';
import { clsx } from 'clsx';
import { Bar, Pie, Doughnut, Line } from 'react-chartjs-2';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Spinner,
} from '@/components/ui';

type ChartType = 'bar' | 'pie' | 'doughnut' | 'line';

export interface ChartWidgetProps extends HTMLAttributes<HTMLDivElement> {
  title: string;
  subtitle?: string;
  data: unknown;
  type: ChartType;
  options?: unknown;
  loading?: boolean;
  error?: string;
  height?: number;
}

const ChartWidget = forwardRef<HTMLDivElement, ChartWidgetProps>(
  (
    {
      title,
      subtitle,
      data,
      type,
      options,
      loading = false,
      error,
      height = 300,
      className,
      ...props
    },
    ref
  ) => {
    const defaultOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: type === 'bar' || type === 'line' ? 'top' : 'bottom',
        },
      },
    };

    const mergedOptions = {
      ...defaultOptions,
      ...(options || {}),
    };

    const renderChart = () => {
      const commonProps = {
        data,
        options: mergedOptions,
      };

      switch (type) {
        case 'bar':
          return <Bar {...(commonProps as Parameters<typeof Bar>[0])} />;
        case 'pie':
          return <Pie {...(commonProps as Parameters<typeof Pie>[0])} />;
        case 'doughnut':
          return (
            <Doughnut {...(commonProps as Parameters<typeof Doughnut>[0])} />
          );
        case 'line':
          return <Line {...(commonProps as Parameters<typeof Line>[0])} />;
        default:
          return null;
      }
    };

    const heightClass = `h-[${height}px]`;

    return (
      <Card ref={ref} className={clsx(className)} {...props}>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          {subtitle && <CardDescription>{subtitle}</CardDescription>}
        </CardHeader>

        <CardContent>
          {loading ? (
            <div
              className={clsx('flex items-center justify-center', heightClass)}
            >
              <div className="text-center">
                <Spinner size="lg" />
                <p className="mt-2 text-sm text-gray-500">Loading chart...</p>
              </div>
            </div>
          ) : error ? (
            <div
              className={clsx(
                'flex items-center justify-center bg-gray-50 rounded-lg',
                heightClass
              )}
            >
              <div className="text-center">
                <svg
                  className="w-12 h-12 text-gray-400 mx-auto mb-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                  />
                </svg>
                <p className="text-sm text-gray-600 mb-1">
                  Failed to load chart
                </p>
                <p className="text-xs text-gray-500">{error}</p>
              </div>
            </div>
          ) : (
            <div className={heightClass}>{renderChart()}</div>
          )}
        </CardContent>
      </Card>
    );
  }
);

ChartWidget.displayName = 'ChartWidget';

export { ChartWidget };
