import { useEffect, useState, useMemo } from 'react';
// @ts-expect-error - Legacy API module without types
import { api } from '../services/api';
import { 
  DashboardStats, 
  DashboardCharts, 
  DashboardHeader, 
  DashboardLoading 
} from '../components/dashboard';
import { Container } from '../components/layout';
import { CHURCHES, sampleMembers, type Member } from '../types/dashboard';

export default function Dashboard() {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('members/')
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .then((res: any) => {
        if (res.data && res.data.length > 0) {
          setMembers(res.data);
        } else {
          setMembers(sampleMembers);
        }
        setLoading(false);
      })
      .catch(() => {
        // If API fails, show UI with sample data
        setMembers(sampleMembers);
        setLoading(false);
      });
  }, []);

  // Dashboard stats calculations
  const totalMembers = members.length;
  const maleCount = members.filter(m => m.gender === 'Male').length;
  const femaleCount = members.filter(m => m.gender === 'Female').length;
  const activeMembersCount = members.filter(m => m.contributions > 0).length;

  // Monthly growth calculation
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const newMembersThisMonth = members.filter(m => {
    const d = new Date(m.created_at);
    return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
  });

  const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
  const lastMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear;
  const newMembersLastMonth = members.filter(m => {
    const d = new Date(m.created_at);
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
    members.length > 0
      ? Math.round((activeMembersCount / members.length) * 100)
      : 0;

  // Retention rate (simplified calculation)
  const retentionRate = engagementScore; // Using engagement as proxy for retention

  // Chart data preparation
  const growthData = useMemo(() => {
    const byMonth: Record<string, number> = {};
    members.forEach(m => {
      if (m.created_at) {
        const month = new Date(m.created_at).toLocaleString('default', {
          month: 'short',
          year: 'numeric',
        });
        byMonth[month] = (byMonth[month] || 0) + 1;
      }
    });
    return Object.entries(byMonth).sort(
      (a, b) => new Date(a[0]).getTime() - new Date(b[0]).getTime()
    );
  }, [members]);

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

  const ageGroups = ['18-25', '26-35', '36-45', '46+'];
  const ageGroupCounts = [
    members.filter(m => m.age >= 18 && m.age <= 25).length,
    members.filter(m => m.age >= 26 && m.age <= 35).length,
    members.filter(m => m.age >= 36 && m.age <= 45).length,
    members.filter(m => m.age >= 46).length,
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

  // Count members per church
  const churchCounts = CHURCHES.map(church => ({
    name: church,
    count: members.filter(m => m.church === church).length,
  }));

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
      ['Name', 'Church', 'Gender', 'Email', 'Contributions'],
      ...members.map(m => [
        `${m.first_name} ${m.last_name}`,
        m.church,
        m.gender,
        m.email,
        m.contributions || 0,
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
    // TODO: Implement add member functionality
    console.log('Add member clicked');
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
