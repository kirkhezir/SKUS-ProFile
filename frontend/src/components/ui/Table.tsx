import React from 'react';
import { cn } from '../../utils';
import { useDeviceType } from '../../hooks/useResponsive';

export interface TableColumn<T = Record<string, unknown>> {
  key: string;
  header: React.ReactNode;
  accessor: keyof T | ((row: T) => React.ReactNode);
  sortable?: boolean;
  className?: string;
  mobileLabel?: string;
  hiddenOnMobile?: boolean;
  width?: string;
}

export interface TableProps<T = Record<string, unknown>> {
  data: T[];
  columns: TableColumn<T>[];
  onSort?: (key: string) => void;
  sortKey?: string;
  sortOrder?: 'asc' | 'desc';
  loading?: boolean;
  emptyMessage?: string;
  className?: string;
  mobileCardClassName?: string;
  showMobileCards?: boolean;
  keyExtractor?: (row: T, index: number) => string | number;
}

/**
 * Responsive Table Component
 * Automatically transforms to cards on mobile devices for better UX
 */
function Table<T = Record<string, unknown>>({
  data,
  columns,
  onSort,
  sortKey,
  sortOrder = 'asc',
  loading = false,
  emptyMessage = 'No data available',
  className,
  mobileCardClassName,
  showMobileCards = true,
  keyExtractor = (_row: T, index: number) => index,
}: TableProps<T>) {
  const { isMobile } = useDeviceType();

  // Filter columns for mobile display
  const mobileColumns = columns.filter(col => !col.hiddenOnMobile);
  const visibleColumns = isMobile && showMobileCards ? mobileColumns : columns;

  // Render sort icon
  const renderSortIcon = (columnKey: string) => {
    if (!onSort) return null;

    const isActive = sortKey === columnKey;
    const isAsc = isActive && sortOrder === 'asc';

    return (
      <svg
        className={cn(
          'w-4 h-4 transition-colors duration-200',
          isActive ? 'text-blue-600' : 'text-gray-400'
        )}
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d={isAsc ? 'M5 15l7-7 7 7' : 'M19 9l-7 7-7-7'}
        />
      </svg>
    );
  };

  // Render cell content
  const renderCellContent = (column: TableColumn<T>, row: T) => {
    if (typeof column.accessor === 'function') {
      return column.accessor(row);
    }
    return row[column.accessor] as React.ReactNode;
  };

  // Loading state
  if (loading) {
    return (
      <div
        className={cn(
          'bg-white rounded-lg shadow-sm border border-gray-200',
          className
        )}
      >
        <div className="flex items-center justify-center py-12">
          <div className="flex items-center space-x-2">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600" />
            <span className="text-gray-600">Loading...</span>
          </div>
        </div>
      </div>
    );
  }

  // Empty state
  if (!data || data.length === 0) {
    return (
      <div
        className={cn(
          'bg-white rounded-lg shadow-sm border border-gray-200',
          className
        )}
      >
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <svg
              className="mx-auto h-12 w-12 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            <p className="mt-2 text-sm text-gray-600">{emptyMessage}</p>
          </div>
        </div>
      </div>
    );
  }

  // Mobile card view
  if (isMobile && showMobileCards) {
    return (
      <div className={cn('space-y-4', className)}>
        {data.map((row, index) => (
          <div
            key={keyExtractor(row, index)}
            className={cn(
              'bg-white rounded-lg shadow-sm border border-gray-200 p-4',
              mobileCardClassName
            )}
          >
            {mobileColumns.map((column, colIndex) => {
              const content = renderCellContent(column, row);
              if (!content) return null;

              return (
                <div
                  key={column.key}
                  className={cn(
                    'flex justify-between items-start',
                    colIndex < mobileColumns.length - 1 &&
                      'mb-3 pb-3 border-b border-gray-100'
                  )}
                >
                  <span className="text-sm font-medium text-gray-600 min-w-0 flex-shrink-0 w-1/3">
                    {column.mobileLabel || column.header}
                  </span>
                  <div className="text-sm text-gray-900 text-right min-w-0 flex-1 ml-3">
                    {content}
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    );
  }

  // Desktop table view
  return (
    <div
      className={cn(
        'bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden',
        className
      )}
    >
      <div className="overflow-x-auto responsive-table">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              {visibleColumns.map(column => (
                <th
                  key={column.key}
                  className={cn(
                    'px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider',
                    column.sortable &&
                      onSort &&
                      'cursor-pointer hover:bg-gray-100 transition-colors duration-200',
                    column.className,
                    column.width && `w-[${column.width}]`
                  )}
                  onClick={
                    column.sortable && onSort
                      ? () => onSort(column.key)
                      : undefined
                  }
                >
                  <div className="flex items-center gap-2">
                    {column.header}
                    {column.sortable && renderSortIcon(column.key)}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {data.map((row, index) => (
              <tr
                key={keyExtractor(row, index)}
                className="hover:bg-gray-50 transition-colors duration-200"
              >
                {visibleColumns.map(column => (
                  <td
                    key={column.key}
                    className={cn(
                      'px-6 py-4 text-sm text-gray-900',
                      column.className
                    )}
                  >
                    {renderCellContent(column, row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export { Table };
