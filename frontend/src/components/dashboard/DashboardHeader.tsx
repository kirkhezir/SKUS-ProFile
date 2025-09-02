import { PageHeader, Button } from '../index';

interface DashboardHeaderProps {
  loading: boolean;
  onExport: () => void;
  onAddMember: () => void;
}

const DownloadIcon = () => (
  <svg
    className="w-4 h-4"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
    />
  </svg>
);

const PlusIcon = () => (
  <svg
    className="w-4 h-4"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M12 6v6m0 0v6m0-6h6m-6 0H6"
    />
  </svg>
);

export function DashboardHeader({
  loading,
  onExport,
  onAddMember,
}: DashboardHeaderProps) {
  if (loading) {
    return null;
  }

  return (
    <PageHeader
      title="Dashboard"
      description="Monitor your community's growth and engagement"
      actions={
        <div className="flex items-center space-x-3">
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<DownloadIcon />}
            onClick={onExport}
          >
            <span className="hidden sm:inline">Export</span>
          </Button>

          <Button
            variant="primary"
            size="sm"
            leftIcon={<PlusIcon />}
            onClick={onAddMember}
          >
            <span className="hidden sm:inline">Add Member</span>
            <span className="sm:hidden">Add</span>
          </Button>
        </div>
      }
    />
  );
}
