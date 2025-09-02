import { StatsCard, GridContainer } from '../index';

interface DashboardStatsProps {
  totalMembers: number;
  activeMembersCount: number;
  engagementScore: number;
  monthlyGrowthRate: number;
  newMembersThisMonth: number;
  retentionRate: number;
}

const UsersIcon = () => (
  <svg
    className="w-6 h-6"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
    />
  </svg>
);

const FireIcon = () => (
  <svg
    className="w-6 h-6"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z"
    />
  </svg>
);

const TrendingUpIcon = () => (
  <svg
    className="w-6 h-6"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
    />
  </svg>
);

const CheckCircleIcon = () => (
  <svg
    className="w-6 h-6"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
    />
  </svg>
);

export function DashboardStats({
  totalMembers,
  activeMembersCount,
  engagementScore,
  monthlyGrowthRate,
  newMembersThisMonth,
  retentionRate,
}: DashboardStatsProps) {
  return (
    <GridContainer cols={4} gap="md" responsive={{ md: 2, lg: 4 }}>
      <StatsCard
        title="Total Members"
        value={totalMembers.toString()}
        subtitle="Registered community members"
        icon={<UsersIcon />}
        iconColor="blue"
      />

      <StatsCard
        title="Active Members"
        value={activeMembersCount.toString()}
        subtitle={`${engagementScore}% engaged`}
        icon={<FireIcon />}
        iconColor="green"
        trend={{
          value: engagementScore,
          direction:
            engagementScore >= 70
              ? 'up'
              : engagementScore >= 50
                ? 'neutral'
                : 'down',
          label: 'engagement rate',
        }}
      />

      <StatsCard
        title="Monthly Growth"
        value={`${monthlyGrowthRate >= 0 ? '+' : ''}${monthlyGrowthRate}%`}
        subtitle={`+${newMembersThisMonth} new members`}
        icon={<TrendingUpIcon />}
        iconColor="purple"
        trend={{
          value: Math.abs(monthlyGrowthRate),
          direction: monthlyGrowthRate >= 0 ? 'up' : 'down',
          label: 'from last month',
        }}
      />

      <StatsCard
        title="Retention Rate"
        value={`${retentionRate}%`}
        subtitle="Member activity"
        icon={<CheckCircleIcon />}
        iconColor="orange"
      />
    </GridContainer>
  );
}
