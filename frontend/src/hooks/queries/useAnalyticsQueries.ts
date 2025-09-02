import { useQuery } from '@tanstack/react-query';
import { analyticsService } from '@/services/api';
import { queryKeys } from '@/lib/query-config';
import type { AnalyticsQueryParams } from '@/types/api';

/**
 * Hook for getting dashboard analytics
 */
export function useDashboardAnalytics(params: AnalyticsQueryParams = {}) {
  return useQuery({
    queryKey: queryKeys.analytics.dashboard(params as Record<string, unknown>),
    queryFn: () => analyticsService.getDashboardAnalytics(params),
    staleTime: 2 * 60 * 1000, // 2 minutes - analytics data is fairly dynamic
    refetchOnWindowFocus: true, // Always get fresh analytics when user returns
  });
}

/**
 * Hook for getting church analytics statistics
 */
export function useChurchAnalyticsStatistics(churchId: number, enabled = true) {
  return useQuery({
    queryKey: queryKeys.analytics.churchStats(churchId),
    queryFn: () => analyticsService.getChurchStatistics(churchId),
    enabled: enabled && !!churchId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

/**
 * Hook for getting member growth trend
 */
export function useMemberGrowthTrend(params: AnalyticsQueryParams = {}) {
  return useQuery({
    queryKey: queryKeys.analytics.memberGrowth(
      params as Record<string, unknown>
    ),
    queryFn: () => analyticsService.getMemberGrowthTrend(params),
    staleTime: 5 * 60 * 1000,
  });
}

/**
 * Hook for getting gender distribution
 */
export function useGenderDistribution(params: AnalyticsQueryParams = {}) {
  return useQuery({
    queryKey: queryKeys.analytics.genderDistribution(
      params as Record<string, unknown>
    ),
    queryFn: () => analyticsService.getGenderDistribution(params),
    staleTime: 10 * 60 * 1000, // 10 minutes - demographic data changes slowly
  });
}

/**
 * Hook for getting age distribution
 */
export function useAgeDistribution(params: AnalyticsQueryParams = {}) {
  return useQuery({
    queryKey: [...queryKeys.analytics.all(), 'age-distribution', params],
    queryFn: () => analyticsService.getAgeDistribution(params),
    staleTime: 10 * 60 * 1000,
  });
}

/**
 * Hook for getting church analytics performance metrics
 */
export function useChurchAnalyticsPerformance(
  params: AnalyticsQueryParams = {}
) {
  return useQuery({
    queryKey: [...queryKeys.analytics.all(), 'church-performance', params],
    queryFn: () => analyticsService.getChurchPerformance(params),
    staleTime: 5 * 60 * 1000,
  });
}

/**
 * Hook for getting priority actions
 */
export function usePriorityActions(params: AnalyticsQueryParams = {}) {
  return useQuery({
    queryKey: [...queryKeys.analytics.all(), 'priority-actions', params],
    queryFn: () => analyticsService.getPriorityActions(params),
    staleTime: 5 * 60 * 1000,
  });
}

/**
 * Hook for getting engagement metrics
 */
export function useEngagementMetrics(params: AnalyticsQueryParams = {}) {
  return useQuery({
    queryKey: [...queryKeys.analytics.all(), 'engagement', params],
    queryFn: () => analyticsService.getEngagementMetrics(params),
    staleTime: 5 * 60 * 1000,
  });
}

/**
 * Hook for generating custom reports
 */
export function useCustomReport(reportConfig: {
  metrics: string[];
  period: string;
  churches?: number[];
  format: 'pdf' | 'excel' | 'json';
}) {
  return useQuery({
    queryKey: [...queryKeys.analytics.all(), 'custom-report', reportConfig],
    queryFn: () => analyticsService.generateCustomReport(reportConfig),
    staleTime: 2 * 60 * 1000,
    enabled: !!reportConfig.metrics.length,
  });
}

/**
 * Hook for getting weekly summary
 */
export function useWeeklySummary() {
  return useQuery({
    queryKey: [...queryKeys.analytics.all(), 'weekly-summary'],
    queryFn: () => analyticsService.getWeeklySummary(),
    staleTime: 30 * 60 * 1000, // 30 minutes
  });
}

/**
 * Hook for getting monthly summary
 */
export function useMonthlySummary() {
  return useQuery({
    queryKey: [...queryKeys.analytics.all(), 'monthly-summary'],
    queryFn: () => analyticsService.getMonthlySummary(),
    staleTime: 60 * 60 * 1000, // 1 hour
  });
}

/**
 * Hook for getting quarterly summary
 */
export function useQuarterlySummary() {
  return useQuery({
    queryKey: [...queryKeys.analytics.all(), 'quarterly-summary'],
    queryFn: () => analyticsService.getQuarterlySummary(),
    staleTime: 2 * 60 * 60 * 1000, // 2 hours
  });
}

/**
 * Hook for getting yearly summary
 */
export function useYearlySummary() {
  return useQuery({
    queryKey: [...queryKeys.analytics.all(), 'yearly-summary'],
    queryFn: () => analyticsService.getYearlySummary(),
    staleTime: 4 * 60 * 60 * 1000, // 4 hours
  });
}

/**
 * Hook for getting real-time data
 */
export function useRealTimeData() {
  return useQuery({
    queryKey: [...queryKeys.analytics.all(), 'real-time'],
    queryFn: () => analyticsService.getRealTimeData(),
    staleTime: 30 * 1000, // 30 seconds - real-time data
    refetchInterval: 30 * 1000, // Auto-refresh every 30 seconds
  });
}
