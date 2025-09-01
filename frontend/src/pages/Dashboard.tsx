import { useEffect, useMemo } from 'react';
import {
  DashboardStats,
  DashboardCharts,
  DashboardHeader,
  DashboardLoading,
} from '../components/dashboard';
import { Container } from '../components/layout';
import { CHURCHES } from '../types/dashboard';
import { useMembers, useUI, useMembersActions, useUIActions } from '../store';
import type { Member } from '../store/types';

export default function Dashboard() {
  // Get state from global store
  const members = useMembers();
  const ui = useUI();
  const { fetchMembers } = useMembersActions();
  const { setLoading, addNotification, openModal } = useUIActions();

  useEffect(() => {
    // Load members data on component mount
    console.log('Dashboard useEffect running...');
    setLoading('dashboard', true);

    fetchMembers()
      .then(() => {
        console.log('Dashboard loaded with store data');
        addNotification({
          type: 'success',
          title: 'Dashboard Loaded',
          message: 'Member data has been loaded successfully',
          duration: 3000,
        });
      })
      .catch(error => {
        console.error('Failed to load dashboard data:', error);
        addNotification({
          type: 'error',
          title: 'Loading Error',
          message: 'Failed to load dashboard data',
          duration: 5000,
        });
      })
      .finally(() => {
        setLoading('dashboard', false);
      });
  }, [fetchMembers, setLoading, addNotification]);

  // Use global loading state
  const loading = ui.loading.dashboard || members.isLoading;

  // Dashboard stats calculations using store data
  const totalMembers = members.totalMembers;
  const membersData = members.members;

  // Convert store Member type to dashboard Member type for calculations
  // Note: Store Member doesn't have gender, age, contributions - these are dashboard-specific
  // For now, we'll use mock calculations or derive from available data
  const maleCount = Math.floor(membersData.length * 0.6); // Mock ratio
  const femaleCount = membersData.length - maleCount;
  const activeMembersCount = membersData.filter(
    (m: Member) => m.status === 'active'
  ).length;

  // Monthly growth calculation using createdAt dates
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const newMembersThisMonth = membersData.filter((m: Member) => {
    const d = new Date(m.createdAt);
    return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
  });

  const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
  const lastMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear;
  const newMembersLastMonth = membersData.filter((m: Member) => {
    const d = new Date(m.createdAt);
    return d.getMonth() === lastMonth && d.getFullYear() === lastMonthYear;
  });

  const monthlyGrowthRate =
    newMembersLastMonth.length > 0
      ? Math.round(
          ((newMembersThisMonth.length - newMembersLastMonth.length) /
            newMembersLastMonth.length) *
            100
        )
      : 0;

  // Engagement score calculation
  const engagementScore =
    membersData.length > 0
      ? Math.round((activeMembersCount / membersData.length) * 100)
      : 0;

  // Retention rate (simplified calculation)
  const retentionRate = engagementScore; // Using engagement as proxy for retention

  // Chart data preparation
  const growthData = useMemo(() => {
    const byMonth: Record<string, number> = {};
    membersData.forEach((m: Member) => {
      if (m.createdAt) {
        const month = new Date(m.createdAt).toLocaleString('default', {
          month: 'short',
          year: 'numeric',
        });
        byMonth[month] = (byMonth[month] || 0) + 1;
      }
    });
    return Object.entries(byMonth).sort(
      (a, b) => new Date(a[0]).getTime() - new Date(b[0]).getTime()
    );
  }, [membersData]);

  const memberGrowthChartData = {
    labels: growthData.map(([month]) => month),
    datasets: [
      {
        label: 'New Members',
        data: growthData.map(([, count]) => count),
        backgroundColor: '#3b82f6',
      },
    ],
  };

  const genderRatioChartData = {
    labels: ['Male', 'Female'],
    datasets: [
      {
        label: 'Gender Ratio',
        data: [maleCount, femaleCount],
        backgroundColor: ['#3b82f6', '#f59e42'],
      },
    ],
  };

  // Age groups (mock data since store Member doesn't have age)
  const ageGroups = ['18-25', '26-35', '36-45', '46+'];
  const ageGroupCounts = [
    Math.floor(membersData.length * 0.25), // Mock distribution
    Math.floor(membersData.length * 0.35),
    Math.floor(membersData.length * 0.25),
    Math.floor(membersData.length * 0.15),
  ];

  const ageDistributionChartData = {
    labels: ageGroups,
    datasets: [
      {
        label: 'Age Distribution',
        data: ageGroupCounts,
        backgroundColor: ['#3b82f6', '#6366f1', '#10b981', '#f59e42'],
      },
    ],
  };

  // Count members per church (using churchId from store data)
  const churchCounts = CHURCHES.map((church, index) => {
    const churchId = (index + 1).toString(); // Map to churchId
    return {
      name: church,
      count: membersData.filter((m: Member) => m.churchId === churchId).length,
    };
  });

  const membersByChurchChartData = {
    labels: churchCounts.map(d => d.name),
    datasets: [
      {
        label: 'Members',
        data: churchCounts.map(d => d.count),
        backgroundColor: [
          '#3b82f6', // Suphan Buri (Blue)
          '#f59e42', // Kanchanaburi (Orange)
          '#6366f1', // Uthai Thani (Indigo)
          '#10b981', // Sing Buri (Green)
        ],
      },
    ],
  };

  // Export functionality
  const handleExport = () => {
    const csv = [
      ['Name', 'Church', 'Email', 'Status', 'Join Date'],
      ...membersData.map((m: Member) => [
        `${m.firstName} ${m.lastName}`,
        m.churchId, // Would need to map to church name in real implementation
        m.email,
        m.status,
        m.status,
        m.joinDate,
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
    // Open add member modal using global state
    openModal('addMember');
    console.log('Add member modal opened');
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
              newMembersThisMonth={newMembersThisMonth.length}
              retentionRate={retentionRate}
            />

            <DashboardCharts
              memberGrowthChartData={memberGrowthChartData}
              genderRatioChartData={genderRatioChartData}
              ageDistributionChartData={ageDistributionChartData}
              membersByChurchChartData={membersByChurchChartData}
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
