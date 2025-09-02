import { ChartWidget, GridContainer } from '../index';

interface DashboardChartsProps {
  memberGrowthChartData: {
    labels: string[];
    datasets: Array<{
      label: string;
      data: number[];
      backgroundColor: string;
    }>;
  };
  genderRatioChartData: {
    labels: string[];
    datasets: Array<{
      label: string;
      data: number[];
      backgroundColor: string[];
    }>;
  };
  ageDistributionChartData: {
    labels: string[];
    datasets: Array<{
      label: string;
      data: number[];
      backgroundColor: string[];
    }>;
  };
  membersByChurchChartData: {
    labels: string[];
    datasets: Array<{
      label: string;
      data: number[];
      backgroundColor: string[];
    }>;
  };
}

export function DashboardCharts({
  memberGrowthChartData,
  genderRatioChartData,
  ageDistributionChartData,
  membersByChurchChartData,
}: DashboardChartsProps) {
  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-gray-900">
        Analytics & Insights
      </h2>

      <GridContainer cols={2} gap="lg" responsive={{ md: 1, lg: 2 }}>
        <ChartWidget
          title="Member Growth Trend"
          subtitle="Monthly new member registrations"
          type="bar"
          data={memberGrowthChartData}
          height={300}
          options={{
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { display: false },
              tooltip: {
                backgroundColor: 'rgba(0, 0, 0, 0.8)',
                titleColor: 'white',
                bodyColor: 'white',
                cornerRadius: 6,
              },
            },
            scales: {
              x: {
                title: {
                  display: true,
                  text: 'Month',
                  font: { size: 12 },
                },
                grid: { display: false },
                ticks: { font: { size: 10 } },
              },
              y: {
                title: {
                  display: true,
                  text: 'New Members',
                  font: { size: 12 },
                },
                beginAtZero: true,
                ticks: { stepSize: 1, font: { size: 10 } },
              },
            },
          }}
        />

        <ChartWidget
          title="Gender Distribution"
          subtitle="Member demographics overview"
          type="doughnut"
          data={genderRatioChartData}
          height={300}
          options={{
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: {
                position: 'bottom' as const,
                labels: { usePointStyle: true, padding: 20 },
              },
              tooltip: {
                backgroundColor: 'rgba(0, 0, 0, 0.8)',
                titleColor: 'white',
                bodyColor: 'white',
                cornerRadius: 8,
              },
            },
          }}
        />

        <ChartWidget
          title="Age Distribution"
          subtitle="Member age group breakdown"
          type="bar"
          data={ageDistributionChartData}
          height={300}
          options={{
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { display: false },
              tooltip: {
                backgroundColor: 'rgba(0, 0, 0, 0.8)',
                titleColor: 'white',
                bodyColor: 'white',
                cornerRadius: 8,
              },
            },
            scales: {
              x: {
                title: {
                  display: true,
                  text: 'Age Group',
                  font: { size: 11 },
                },
                grid: { display: false },
                ticks: { font: { size: 10 } },
              },
              y: {
                title: {
                  display: true,
                  text: 'Members',
                  font: { size: 11 },
                },
                beginAtZero: true,
                ticks: { stepSize: 1, font: { size: 10 } },
              },
            },
          }}
        />

        <ChartWidget
          title="Members by Church"
          subtitle="Distribution across locations"
          type="pie"
          data={membersByChurchChartData}
          height={300}
          options={{
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: {
                position: 'bottom' as const,
                labels: { usePointStyle: true, padding: 15 },
              },
              tooltip: {
                backgroundColor: 'rgba(0, 0, 0, 0.8)',
                titleColor: 'white',
                bodyColor: 'white',
                cornerRadius: 8,
              },
            },
          }}
        />
      </GridContainer>
    </div>
  );
}
