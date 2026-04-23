import { supabase } from "@/integrations/supabase/client";

export interface SubscriptionMetrics {
  mrr: number;
  arr: number;
  customerCount: number;
  trialCustomers: number;
  paidCustomers: number;
  churnRate: number;
  trialConversionRate: number;
  ltv: number;
  cac: number;
}

export interface TrialAnalytics {
  totalTrials: number;
  activeTrials: number;
  conversions: number;
  conversionRate: number;
  dropOffStages: Record<string, number>;
  averageTimeToConversion: number;
}

export class SubscriptionAnalyticsService {
  async getSubscriptionMetrics(workspaceId: string): Promise<SubscriptionMetrics> {
    // Use existing revenue_analytics table structure
    const { data: revenueData } = await supabase
      .from("revenue_analytics")
      .select("*")
      .eq("workspace_id", workspaceId)
      .order("revenue_date", { ascending: false })
      .limit(1)
      .maybeSingle();

    const { data: analyticsData } = await supabase
      .from("subscription_analytics")
      .select("*")
      .eq("workspace_id", workspaceId)
      .gte("period_start", new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString());

    // Calculate metrics from data
    const metrics = analyticsData?.reduce((acc, record) => {
      acc[record.metric_type] = record.metric_value;
      return acc;
    }, {} as Record<string, number>) || {};

    // Calculate MRR/ARR from revenue data amount
    const monthlyRevenue = revenueData?.amount || 0;
    const mrr = revenueData?.plan_type === 'monthly' ? monthlyRevenue : monthlyRevenue / 12;
    const arr = mrr * 12;

    return {
      mrr,
      arr,
      customerCount: metrics.customer_count || 1,
      trialCustomers: metrics.trial_customers || 0,
      paidCustomers: metrics.paid_customers || 1,
      churnRate: metrics.churn_rate || 0,
      trialConversionRate: metrics.trial_conversion || 25,
      ltv: metrics.ltv || monthlyRevenue * 12,
      cac: metrics.cac || monthlyRevenue * 0.3,
    };
  }

  async getTrialAnalytics(workspaceId: string): Promise<TrialAnalytics> {
    const { data: trials } = await supabase
      .from("trial_tracking")
      .select("*")
      .eq("workspace_id", workspaceId);

    if (!trials) return this.getEmptyTrialAnalytics();

    const totalTrials = trials.length;
    const activeTrials = trials.filter(t => !t.conversion_date && new Date(t.trial_ends_at) > new Date()).length;
    const conversions = trials.filter(t => t.conversion_date).length;
    const conversionRate = totalTrials > 0 ? (conversions / totalTrials) * 100 : 0;

    const dropOffStages = trials.reduce((acc, trial) => {
      if (trial.drop_off_stage) {
        acc[trial.drop_off_stage] = (acc[trial.drop_off_stage] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>);

    const convertedTrials = trials.filter(t => t.conversion_date);
    const averageTimeToConversion = convertedTrials.length > 0
      ? convertedTrials.reduce((sum, trial) => {
          const start = new Date(trial.trial_started_at).getTime();
          const conversion = new Date(trial.conversion_date!).getTime();
          return sum + (conversion - start);
        }, 0) / convertedTrials.length / (1000 * 60 * 60 * 24) // Convert to days
      : 0;

    return {
      totalTrials,
      activeTrials,
      conversions,
      conversionRate,
      dropOffStages,
      averageTimeToConversion,
    };
  }

  async trackTrialConversion(userId: string, planId: string): Promise<void> {
    await supabase
      .from("trial_tracking")
      .update({
        conversion_date: new Date().toISOString(),
        conversion_plan_id: planId,
      })
      .eq("user_id", userId)
      .is("conversion_date", null);
  }

  async trackTrialDropOff(userId: string, stage: string): Promise<void> {
    await supabase
      .from("trial_tracking")
      .update({ drop_off_stage: stage })
      .eq("user_id", userId);
  }

  async calculateMRRTrend(workspaceId: string, months: number = 12): Promise<Array<{ date: string; mrr: number; arr: number }>> {
    const { data } = await supabase
      .from("revenue_analytics")
      .select("revenue_date, amount, plan_type")
      .eq("workspace_id", workspaceId)
      .gte("revenue_date", new Date(Date.now() - months * 30 * 24 * 60 * 60 * 1000).toISOString())
      .order("revenue_date", { ascending: true });

    return data?.map(row => {
      const mrr = row.plan_type === 'monthly' ? row.amount : row.amount / 12;
      return {
        date: row.revenue_date,
        mrr,
        arr: mrr * 12,
      };
    }) || [];
  }

  private getEmptyTrialAnalytics(): TrialAnalytics {
    return {
      totalTrials: 0,
      activeTrials: 0,
      conversions: 0,
      conversionRate: 0,
      dropOffStages: {},
      averageTimeToConversion: 0,
    };
  }
}

export const subscriptionAnalytics = new SubscriptionAnalyticsService();