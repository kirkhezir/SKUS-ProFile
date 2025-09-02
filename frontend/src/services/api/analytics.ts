import { apiClient } from './client';
import type {
  DashboardAnalytics,
  AnalyticsQueryParams,
  ChurchStatistics,
} from '@/types/api';

/**
 * Analytics service for dashboard metrics and reporting
 */
export class AnalyticsService {
  /**
   * Get dashboard analytics data
   */
  async getDashboardAnalytics(
    params: AnalyticsQueryParams = {}
  ): Promise<DashboardAnalytics> {
    // Filter out undefined values to match API client expectations
    const filteredParams = Object.fromEntries(
      Object.entries(params).filter(([, value]) => value !== undefined)
    ) as Record<string, string | number | boolean>;

    const response = await apiClient.get<DashboardAnalytics>(
      '/analytics/dashboard',
      filteredParams
    );
    return response.data;
  }

  /**
   * Get church statistics
   */
  async getChurchStatistics(churchId: number): Promise<ChurchStatistics> {
    const response = await apiClient.get<ChurchStatistics>(
      `/churches/${churchId}/statistics`
    );
    return response.data;
  }

  /**
   * Get member growth trend data
   */
  async getMemberGrowthTrend(params: AnalyticsQueryParams = {}): Promise<{
    labels: string[];
    data: number[];
  }> {
    const analytics = await this.getDashboardAnalytics(params);
    return analytics.growth_trend;
  }

  /**
   * Get gender distribution data
   */
  async getGenderDistribution(params: AnalyticsQueryParams = {}): Promise<{
    male: number;
    female: number;
  }> {
    const analytics = await this.getDashboardAnalytics(params);
    return analytics.demographics.gender_ratio;
  }

  /**
   * Get age distribution data
   */
  async getAgeDistribution(
    params: AnalyticsQueryParams = {}
  ): Promise<Record<string, number>> {
    const analytics = await this.getDashboardAnalytics(params);
    return analytics.demographics.age_distribution;
  }

  /**
   * Get church performance comparison
   */
  async getChurchPerformance(params: AnalyticsQueryParams = {}): Promise<
    Array<{
      church: { id: number; name: string; location: string };
      total_members: number;
      engagement_rate: number;
      rank: number;
    }>
  > {
    const analytics = await this.getDashboardAnalytics(params);
    return analytics.church_performance;
  }

  /**
   * Get priority actions for dashboard
   */
  async getPriorityActions(params: AnalyticsQueryParams = {}): Promise<{
    at_risk_members: number;
    incomplete_profiles: number;
    needs_welcome: number;
    upcoming_birthdays: number;
  }> {
    const analytics = await this.getDashboardAnalytics(params);
    return analytics.priority_actions;
  }

  /**
   * Get engagement metrics
   */
  async getEngagementMetrics(params: AnalyticsQueryParams = {}): Promise<{
    total_members: number;
    active_members: number;
    engagement_score: number;
    monthly_growth_rate: number;
  }> {
    const analytics = await this.getDashboardAnalytics(params);
    return analytics.overview;
  }

  /**
   * Generate custom report (placeholder for future implementation)
   */
  async generateCustomReport(reportConfig: {
    metrics: string[];
    period: string;
    churches?: number[];
    format: 'pdf' | 'excel' | 'json';
  }): Promise<Blob | object> {
    const response = await apiClient.post<Blob>(
      '/analytics/custom-report',
      reportConfig
    );
    return response.data;
  }

  /**
   * Get weekly summary data
   */
  async getWeeklySummary(): Promise<DashboardAnalytics> {
    return this.getDashboardAnalytics({ period: '7d' });
  }

  /**
   * Get monthly summary data
   */
  async getMonthlySummary(): Promise<DashboardAnalytics> {
    return this.getDashboardAnalytics({ period: '30d' });
  }

  /**
   * Get quarterly summary data
   */
  async getQuarterlySummary(): Promise<DashboardAnalytics> {
    return this.getDashboardAnalytics({ period: '90d' });
  }

  /**
   * Get yearly summary data
   */
  async getYearlySummary(): Promise<DashboardAnalytics> {
    return this.getDashboardAnalytics({ period: '1y' });
  }

  /**
   * Get real-time dashboard data (optimized for frequent updates)
   */
  async getRealTimeData(): Promise<{
    active_users: number;
    recent_activities: Array<{
      type: string;
      description: string;
      timestamp: string;
    }>;
    system_status: 'healthy' | 'warning' | 'error';
  }> {
    const response = await apiClient.get<{
      active_users: number;
      recent_activities: Array<{
        type: string;
        description: string;
        timestamp: string;
      }>;
      system_status: 'healthy' | 'warning' | 'error';
    }>('/analytics/realtime');

    return response.data;
  }
}

// Create and export singleton instance
export const analyticsService = new AnalyticsService();
