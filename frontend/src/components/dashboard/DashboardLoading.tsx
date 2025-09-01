import { Spinner } from '../index';

export function DashboardLoading() {
  return (
    <div className="flex items-center justify-center h-96">
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-full shadow-lg mb-4">
          <Spinner size="lg" variant="primary" />
        </div>
        <p className="text-lg font-medium text-gray-900 mb-2">
          Loading Dashboard
        </p>
        <p className="text-sm text-gray-600">
          Gathering your latest member insights...
        </p>
      </div>
    </div>
  );
}
