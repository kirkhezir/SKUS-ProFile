import { useEffect, useMemo } from 'react';
import {
  DashboardStats,
  DashboardCharts,
  DashboardHeader,
  DashboardLoading,
} from '../components/dashboard';
import { Container } from '../components/layout';
import {
  useDashboardAnalytics,
  useMemberGrowthTrend,
  useGenderDistribution,
  useAgeDistribution,
  useMembers,
} from '../hooks/queries';
import { useUIActions } from '../store';

export default function Dashboard() {
  // Get UI actions
  const { addNotification } = useUIActions();

  // Fetch real analytics data from API
  const {
    data: dashboardData,
    isLoading: isDashboardLoading,
    error: dashboardError,
  } = useDashboardAnalytics();

  const { data: memberGrowthData, isLoading: isGrowthLoading } =
    useMemberGrowthTrend();

  const { data: genderData, isLoading: isGenderLoading } =
    useGenderDistribution();

  const { data: ageData, isLoading: isAgeLoading } = useAgeDistribution();

  const { data: membersResponse, isLoading: isMembersLoading } = useMembers();

  // Combined loading state
  const loading =
    isDashboardLoading ||
    isGrowthLoading ||
    isGenderLoading ||
    isAgeLoading ||
    isMembersLoading;

  // Handle errors with notifications
  useEffect(() => {
    if (dashboardError) {
      console.error('Failed to load dashboard data:', dashboardError);
      addNotification({
        type: 'error',
        title: 'Loading Error',
        message: 'Failed to load dashboard data',
        duration: 5000,
      });
    }
  }, [dashboardError, addNotification]);

  // Show success notification when data loads
  useEffect(() => {
    if (dashboardData && !loading) {
      addNotification({
        type: 'success',
        title: 'Dashboard Loaded',
        message: 'Dashboard data has been loaded successfully',
        duration: 3000,
      });
    }
  }, [dashboardData, loading, addNotification]);

  // Extract real data from API responses
  const totalMembers = dashboardData?.overview.total_members || 0;
  const activeMembersCount = dashboardData?.overview.active_members || 0;
  const monthlyGrowthRate = dashboardData?.overview.monthly_growth_rate || 0;
  const engagementScore = dashboardData?.overview.engagement_score || 0;
  const retentionRate = engagementScore; // Use engagement score as proxy for retention

  // Chart data from real API responses
  const memberGrowthChartData = useMemo(() => {
    if (!memberGrowthData) {
      return {
        labels: [],
        datasets: [
          {
            label: 'New Members',
            data: [],
            backgroundColor: '#3b82f6',
          },
        ],
      };
    }

    return {
      labels: memberGrowthData.labels || [],
      datasets: [
        {
          label: 'New Members',
          data: memberGrowthData.data || [],
          backgroundColor: '#3b82f6',
        },
      ],
    };
  }, [memberGrowthData]);

  const genderRatioChartData = useMemo(() => {
    if (!genderData) {
      return {
        labels: ['Male', 'Female'],
        datasets: [
          {
            label: 'Gender Ratio',
            data: [0, 0],
            backgroundColor: ['#3b82f6', '#f59e42'],
          },
        ],
      };
    }

    return {
      labels: ['Male', 'Female'],
      datasets: [
        {
          label: 'Gender Ratio',
          data: [genderData.male || 0, genderData.female || 0],
          backgroundColor: ['#3b82f6', '#f59e42'],
        },
      ],
    };
  }, [genderData]);

  const ageDistributionChartData = useMemo(() => {
    if (!ageData) {
      return {
        labels: [],
        datasets: [
          {
            label: 'Age Distribution',
            data: [],
            backgroundColor: ['#34d399', '#3b82f6', '#f59e42', '#f87171'],
          },
        ],
      };
    }

    const labels = Object.keys(ageData);
    const data = Object.values(ageData);

    return {
      labels,
      datasets: [
        {
          label: 'Age Distribution',
          data,
          backgroundColor: ['#34d399', '#3b82f6', '#f59e42', '#f87171'],
        },
      ],
    };
  }, [ageData]);

  // Church distribution from dashboard analytics
  const churchDistributionChartData = useMemo(() => {
    if (!dashboardData?.church_performance) {
      return {
        labels: [],
        datasets: [
          {
            label: 'Members by Church',
            data: [],
            backgroundColor: ['#3b82f6', '#f59e42', '#34d399', '#f87171'],
          },
        ],
      };
    }

    const churches = dashboardData.church_performance;
    return {
      labels: churches.map(c => c.church.name),
      datasets: [
        {
          label: 'Members by Church',
          data: churches.map(c => c.total_members),
          backgroundColor: ['#3b82f6', '#f59e42', '#34d399', '#f87171'],
        },
      ],
    };
  }, [dashboardData]);

  // Export functionality
  const handleExport = () => {
    if (!membersResponse?.data) return;

    const csv = [
      ['Name', 'Church', 'Email', 'Status', 'Join Date'],
      ...membersResponse.data.map(m => [
        `${m.first_name} ${m.last_name}`,
        m.church?.name || 'Unknown',
        m.email || '',
        m.status || 'ACTIVE',
        m.join_date || '',
      ]),
    ]
      .map(row => row.join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'member-report.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleAddMember = () => {
    // Open add member modal (would need to implement modal system)
    console.log('Add member functionality triggered');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardHeader
        loading={loading}
        onExport={handleExport}
        onAddMember={handleAddMember}
      />

      <Container size="xl" padding="lg">
        {loading ? (
          <DashboardLoading />
        ) : (
          <div className="space-y-8">
            <DashboardStats
              totalMembers={totalMembers}
              activeMembersCount={activeMembersCount}
              engagementScore={engagementScore}
              monthlyGrowthRate={monthlyGrowthRate}
              newMembersThisMonth={
                dashboardData?.priority_actions?.needs_welcome || 0
              }
              retentionRate={retentionRate}
            />

            <DashboardCharts
              memberGrowthChartData={memberGrowthChartData}
              genderRatioChartData={genderRatioChartData}
              ageDistributionChartData={ageDistributionChartData}
              membersByChurchChartData={churchDistributionChartData}
            />

            {/* TODO: Add remaining sections using component library */}
            {/* - Priority Actions component */}
            {/* - Member List Table component */}
            {/* - Recent Activity component */}
          </div>
        )}
      </Container>
    </div>
  );
}
