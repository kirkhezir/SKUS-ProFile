import React, { useState, useMemo } from 'react';
import { Table, TableColumn } from './Table';
import { Input } from './Input';
import { Button } from './Button';
import { cn } from '../../utils';
import { useDeviceType } from '../../hooks/useResponsive';

export interface DataTableProps<T = Record<string, unknown>> {
  data: T[];
  columns: TableColumn<T>[];
  searchable?: boolean;
  searchPlaceholder?: string;
  searchFields?: (keyof T)[];
  sortable?: boolean;
  paginated?: boolean;
  pageSize?: number;
  loading?: boolean;
  emptyMessage?: string;
  className?: string;
  actions?: React.ReactNode;
  onRowClick?: (row: T, index: number) => void;
  keyExtractor?: (row: T, index: number) => string | number;
}

/**
 * Enhanced DataTable Component
 * Responsive table with search, sort, and pagination features
 */
function DataTable<T = Record<string, unknown>>({
  data,
  columns,
  searchable = false,
  searchPlaceholder = 'Search...',
  searchFields,
  sortable = true,
  paginated = false,
  pageSize = 10,
  loading = false,
  emptyMessage = 'No data available',
  className,
  actions,
  onRowClick: _onRowClick,
  keyExtractor,
}: DataTableProps<T>) {
  const { isMobile } = useDeviceType();
  const [searchTerm, setSearchTerm] = useState('');
  const [sortKey, setSortKey] = useState<string>('');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [currentPage, setCurrentPage] = useState(1);

  // Filter data based on search term
  const filteredData = useMemo(() => {
    if (!searchable || !searchTerm.trim()) return data;

    const searchLower = searchTerm.toLowerCase();
    return data.filter(row => {
      if (searchFields) {
        return searchFields.some(field => {
          const value = row[field];
          return value?.toString().toLowerCase().includes(searchLower);
        });
      }

      // Search all string values if no specific fields provided
      return Object.values(row as Record<string, unknown>).some(value =>
        value?.toString().toLowerCase().includes(searchLower)
      );
    });
  }, [data, searchTerm, searchable, searchFields]);

  // Sort filtered data
  const sortedData = useMemo(() => {
    if (!sortable || !sortKey) return filteredData;

    return [...filteredData].sort((a, b) => {
      const column = columns.find(col => col.key === sortKey);
      if (!column) return 0;

      let aValue: unknown;
      let bValue: unknown;

      if (typeof column.accessor === 'function') {
        // For function accessors, we need to get the raw value for sorting
        // This is a limitation - ideally functions should return sortable values
        aValue = a[sortKey as keyof T];
        bValue = b[sortKey as keyof T];
      } else {
        aValue = a[column.accessor];
        bValue = b[column.accessor];
      }

      // Convert to strings for comparison
      const aStr = String(aValue || '');
      const bStr = String(bValue || '');

      const result = aStr.localeCompare(bStr, undefined, { numeric: true });
      return sortOrder === 'asc' ? result : -result;
    });
  }, [filteredData, sortKey, sortOrder, sortable, columns]);

  // Paginate sorted data
  const paginatedData = useMemo(() => {
    if (!paginated) return sortedData;

    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return sortedData.slice(startIndex, endIndex);
  }, [sortedData, paginated, currentPage, pageSize]);

  // Calculate pagination info
  const totalPages = Math.ceil(sortedData.length / pageSize);

  // Handle sorting
  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortOrder('asc');
    }
  };

  // Handle search
  const handleSearch = (value: string) => {
    setSearchTerm(value);
    setCurrentPage(1); // Reset to first page when searching
  };

  // Pagination controls
  const renderPagination = () => {
    if (!paginated || totalPages <= 1) return null;

    const startItem = (currentPage - 1) * pageSize + 1;
    const endItem = Math.min(currentPage * pageSize, sortedData.length);

    return (
      <div className="flex items-center justify-between px-4 py-3 bg-white border-t border-gray-200">
        <div className="flex items-center justify-between w-full">
          <div className="text-sm text-gray-700">
            Showing <span className="font-medium">{startItem}</span> to{' '}
            <span className="font-medium">{endItem}</span> of{' '}
            <span className="font-medium">{sortedData.length}</span> results
          </div>

          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size={isMobile ? 'sm' : 'md'}
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(currentPage - 1)}
            >
              Previous
            </Button>

            {/* Page numbers for desktop */}
            {!isMobile && (
              <div className="flex space-x-1">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  const pageNum = i + 1;
                  return (
                    <Button
                      key={pageNum}
                      variant={currentPage === pageNum ? 'primary' : 'outline'}
                      size="sm"
                      onClick={() => setCurrentPage(pageNum)}
                    >
                      {pageNum}
                    </Button>
                  );
                })}
              </div>
            )}

            {/* Current page indicator for mobile */}
            {isMobile && (
              <span className="text-sm text-gray-700">
                {currentPage} of {totalPages}
              </span>
            )}

            <Button
              variant="outline"
              size={isMobile ? 'sm' : 'md'}
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(currentPage + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className={cn('space-y-4', className)}>
      {/* Search and Actions Header */}
      {(searchable || actions) && (
        <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
          {searchable && (
            <div className="w-full sm:max-w-xs">
              <Input
                placeholder={searchPlaceholder}
                value={searchTerm}
                onChange={e => handleSearch(e.target.value)}
                leftIcon={
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                }
              />
            </div>
          )}

          {actions && (
            <div className="flex flex-wrap gap-2 w-full sm:w-auto justify-end">
              {actions}
            </div>
          )}
        </div>
      )}

      {/* Data Table */}
      <Table
        data={paginatedData}
        columns={columns}
        onSort={sortable ? handleSort : undefined}
        sortKey={sortKey}
        sortOrder={sortOrder}
        loading={loading}
        emptyMessage={
          searchTerm ? `No results found for "${searchTerm}"` : emptyMessage
        }
        keyExtractor={keyExtractor}
      />

      {/* Pagination */}
      {renderPagination()}
    </div>
  );
}

export { DataTable };
