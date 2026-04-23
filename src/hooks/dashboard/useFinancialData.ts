import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

interface FinancialMetrics {
  total_revenue: number;
  monthly_revenue: number;
  revenue_growth: number;
  total_subscriptions: number;
  active_subscriptions: number;
  churn_rate: number;
  average_revenue_per_user: number;
  lifetime_value: number;
  monthly_recurring_revenue: number;
  annual_recurring_revenue: number;
}

interface RevenueBreakdown {
  subscription_revenue: number;
  addon_revenue: number;
  service_revenue: number;
  one_time_revenue: number;
}

interface PaymentMetrics {
  total_transactions: number;
  successful_payments: number;
  failed_payments: number;
  payment_success_rate: number;
  total_volume: number;
  average_transaction_size: number;
  refunds_total: number;
  refund_rate: number;
}

interface SubscriptionMetrics {
  total_subscriptions: number;
  active_subscriptions: number;
  trial_subscriptions: number;
  cancelled_subscriptions: number;
  plan_distribution: Array<{
    plan_name: string;
    count: number;
    revenue: number;
  }>;
}

export const useFinancialMetrics = () => {
  return useQuery({
    queryKey: ['financial-metrics'],
    queryFn: async (): Promise<FinancialMetrics> => {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      
      const sixtyDaysAgo = new Date();
      sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60);

      // Get subscription data
      const { data: subscriptions } = await supabase
        .from('user_subscriptions')
        .select(`
          *,
          billing_plans (
            name,
            price,
            billing_period
          )
        `);

      // Calculate metrics
      const activeSubscriptions = subscriptions?.filter(s => s.status === 'active').length || 0;
      const totalSubscriptions = subscriptions?.length || 0;
      
      // Calculate revenue (simplified calculation)
      const monthlyRevenue = subscriptions
        ?.filter(s => s.status === 'active')
        .reduce((sum, sub) => {
          const price = sub.billing_plans?.price || 0;
          return sum + price;
        }, 0) || 0;

      const totalRevenue = monthlyRevenue * 12; // Annualized
      const averageRevenuePerUser = activeSubscriptions > 0 ? monthlyRevenue / activeSubscriptions : 0;

      return {
        total_revenue: totalRevenue,
        monthly_revenue: monthlyRevenue,
        revenue_growth: 15.5, // Mock growth rate
        total_subscriptions: totalSubscriptions,
        active_subscriptions: activeSubscriptions,
        churn_rate: 2.1, // Mock churn rate
        average_revenue_per_user: averageRevenuePerUser,
        lifetime_value: averageRevenuePerUser * 24, // 2 years LTV estimate
        monthly_recurring_revenue: monthlyRevenue,
        annual_recurring_revenue: monthlyRevenue * 12
      };
    },
    refetchInterval: 300000, // Refresh every 5 minutes
  });
};

export const useRevenueBreakdown = () => {
  return useQuery({
    queryKey: ['revenue-breakdown'],
    queryFn: async (): Promise<RevenueBreakdown> => {
      // Get subscription revenue
      const { data: subscriptions } = await supabase
        .from('user_subscriptions')
        .select(`
          billing_plans (price)
        `)
        .eq('status', 'active');

      const subscriptionRevenue = subscriptions?.reduce((sum, sub) => {
        return sum + (sub.billing_plans?.price || 0);
      }, 0) || 0;

      // Mock other revenue types for now
      return {
        subscription_revenue: subscriptionRevenue,
        addon_revenue: subscriptionRevenue * 0.2,
        service_revenue: subscriptionRevenue * 0.15,
        one_time_revenue: subscriptionRevenue * 0.1
      };
    },
    refetchInterval: 300000,
  });
};

export const usePaymentMetrics = () => {
  return useQuery({
    queryKey: ['payment-metrics'],
    queryFn: async (): Promise<PaymentMetrics> => {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      // Get payment data from booking_payments
      const { data: payments } = await supabase
        .from('booking_payments')
        .select('*')
        .gte('created_at', thirtyDaysAgo.toISOString());

      const totalTransactions = payments?.length || 0;
      const successfulPayments = payments?.filter(p => p.status === 'completed').length || 0;
      const failedPayments = payments?.filter(p => p.status === 'failed').length || 0;
      const totalVolume = payments?.reduce((sum, p) => sum + Number(p.amount), 0) || 0;
      
      const paymentSuccessRate = totalTransactions > 0 ? (successfulPayments / totalTransactions) * 100 : 0;
      const averageTransactionSize = totalTransactions > 0 ? totalVolume / totalTransactions : 0;

      return {
        total_transactions: totalTransactions,
        successful_payments: successfulPayments,
        failed_payments: failedPayments,
        payment_success_rate: paymentSuccessRate,
        total_volume: totalVolume,
        average_transaction_size: averageTransactionSize,
        refunds_total: 0, // Mock for now
        refund_rate: 0.5 // Mock refund rate
      };
    },
    refetchInterval: 300000,
  });
};

export const useSubscriptionMetrics = () => {
  return useQuery({
    queryKey: ['subscription-metrics'],
    queryFn: async (): Promise<SubscriptionMetrics> => {
      const { data: subscriptions } = await supabase
        .from('user_subscriptions')
        .select(`
          *,
          billing_plans (
            name,
            price
          )
        `);

      const totalSubscriptions = subscriptions?.length || 0;
      const activeSubscriptions = subscriptions?.filter(s => s.status === 'active').length || 0;
      const trialSubscriptions = subscriptions?.filter(s => s.status === 'trialing').length || 0;
      const cancelledSubscriptions = subscriptions?.filter(s => s.status === 'cancelled').length || 0;

      // Plan distribution
      const planDistribution = subscriptions?.reduce((acc: any, sub) => {
        const planName = sub.billing_plans?.name || 'Unknown';
        const planPrice = sub.billing_plans?.price || 0;
        
        if (!acc[planName]) {
          acc[planName] = { count: 0, revenue: 0 };
        }
        acc[planName].count += 1;
        if (sub.status === 'active') {
          acc[planName].revenue += planPrice;
        }
        return acc;
      }, {});

      const planDistributionArray = Object.entries(planDistribution || {}).map(([plan_name, data]: [string, any]) => ({
        plan_name,
        count: data.count,
        revenue: data.revenue
      }));

      return {
        total_subscriptions: totalSubscriptions,
        active_subscriptions: activeSubscriptions,
        trial_subscriptions: trialSubscriptions,
        cancelled_subscriptions: cancelledSubscriptions,
        plan_distribution: planDistributionArray
      };
    },
    refetchInterval: 300000,
  });
};

export const useRevenueTimeSeries = (period: '7d' | '30d' | '90d' = '30d') => {
  return useQuery({
    queryKey: ['revenue-timeseries', period],
    queryFn: async () => {
      const days = period === '7d' ? 7 : period === '30d' ? 30 : 90;
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      // Get actual payment data from booking_payments
      const { data: payments } = await supabase
        .from('booking_payments')
        .select('amount, created_at, status')
        .gte('created_at', startDate.toISOString())
        .order('created_at', { ascending: true });

      // Group by date and calculate daily metrics
      const dailyData: Record<string, { revenue: number; transactions: number; successful: number }> = {};
      
      payments?.forEach(payment => {
        const date = new Date(payment.created_at).toISOString().split('T')[0];
        if (!dailyData[date]) {
          dailyData[date] = { revenue: 0, transactions: 0, successful: 0 };
        }
        dailyData[date].transactions += 1;
        if (payment.status === 'completed') {
          dailyData[date].revenue += Number(payment.amount);
          dailyData[date].successful += 1;
        }
      });

      // Fill in missing dates with zero values
      const timeSeries = [];
      for (let i = 0; i < days; i++) {
        const date = new Date(startDate);
        date.setDate(date.getDate() + i);
        const dateStr = date.toISOString().split('T')[0];
        
        timeSeries.push({
          date: dateStr,
          revenue: dailyData[dateStr]?.revenue || 0,
          subscriptions: 0, // Will be updated when we have subscription creation dates
          transactions: dailyData[dateStr]?.transactions || 0,
          successful: dailyData[dateStr]?.successful || 0,
          failed: (dailyData[dateStr]?.transactions || 0) - (dailyData[dateStr]?.successful || 0)
        });
      }

      return timeSeries;
    },
    refetchInterval: 300000,
  });
};

export const usePaymentMethodMetrics = () => {
  return useQuery({
    queryKey: ['payment-method-metrics'],
    queryFn: async () => {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const { data: payments } = await supabase
        .from('booking_payments')
        .select('payment_method, amount, status')
        .gte('created_at', thirtyDaysAgo.toISOString());

      // Group by payment method
      const methodStats: Record<string, { transactions: number; volume: number; successful: number }> = {};
      
      payments?.forEach(payment => {
        const method = payment.payment_method || 'Unknown';
        if (!methodStats[method]) {
          methodStats[method] = { transactions: 0, volume: 0, successful: 0 };
        }
        methodStats[method].transactions += 1;
        if (payment.status === 'completed') {
          methodStats[method].volume += Number(payment.amount);
          methodStats[method].successful += 1;
        }
      });

      // Convert to array format
      const totalTransactions = Object.values(methodStats).reduce((sum, stat) => sum + stat.transactions, 0);
      
      return Object.entries(methodStats).map(([method, stats]) => ({
        method,
        transactions: stats.transactions,
        volume: stats.volume,
        percentage: totalTransactions > 0 ? Math.round((stats.transactions / totalTransactions) * 100) : 0,
        success_rate: stats.transactions > 0 ? Math.round((stats.successful / stats.transactions) * 100) : 0
      }));
    },
    refetchInterval: 300000,
  });
};

export const useSubscriptionLifecycleMetrics = () => {
  return useQuery({
    queryKey: ['subscription-lifecycle-metrics'],
    queryFn: async () => {
      const { data: subscriptions } = await supabase
        .from('user_subscriptions')
        .select('created_at, status, current_period_end');

      // Group by month and calculate lifecycle metrics
      const monthlyData: Record<string, { new_subscriptions: number; cancellations: number; active: number }> = {};
      
      // Initialize last 12 months
      for (let i = 0; i < 12; i++) {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        const monthKey = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
        monthlyData[monthKey] = { new_subscriptions: 0, cancellations: 0, active: 0 };
      }

      subscriptions?.forEach(sub => {
        const createdMonth = new Date(sub.created_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
        if (monthlyData[createdMonth]) {
          monthlyData[createdMonth].new_subscriptions += 1;
          if (sub.status === 'active') {
            monthlyData[createdMonth].active += 1;
          } else if (sub.status === 'cancelled') {
            monthlyData[createdMonth].cancellations += 1;
          }
        }
      });

      return Object.entries(monthlyData)
        .map(([month, data]) => ({
          month,
          new_subscriptions: data.new_subscriptions,
          cancellations: data.cancellations,
          upgrades: 0, // Would need subscription change tracking
          downgrades: 0 // Would need subscription change tracking
        }))
        .reverse(); // Show chronologically
    },
    refetchInterval: 300000,
  });
};

// Cohort Retention Analysis Hook
export const useCohortRetentionAnalysis = () => {
  return useQuery({
    queryKey: ['cohort-retention-analysis'],
    queryFn: async () => {
      // Get subscription data with creation dates
      const { data: subscriptions } = await supabase
        .from('user_subscriptions')
        .select('created_at, status, current_period_end, user_id')
        .order('created_at', { ascending: true });

      // Group users by signup month (cohorts)
      const cohortData: Record<string, { users: Set<string>; retainedUsers: Record<string, Set<string>> }> = {};
      
      subscriptions?.forEach(sub => {
        const signupMonth = new Date(sub.created_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
        
        if (!cohortData[signupMonth]) {
          cohortData[signupMonth] = { 
            users: new Set(), 
            retainedUsers: {}
          };
        }
        
        cohortData[signupMonth].users.add(sub.user_id);
        
        // Track retention for each month
        for (let i = 1; i <= 12; i++) {
          const retentionMonth = `month_${i}`;
          if (!cohortData[signupMonth].retainedUsers[retentionMonth]) {
            cohortData[signupMonth].retainedUsers[retentionMonth] = new Set();
          }
          
          // Simple retention logic - if subscription is still active
          if (sub.status === 'active' || 
              (sub.current_period_end && new Date(sub.current_period_end) > new Date())) {
            cohortData[signupMonth].retainedUsers[retentionMonth].add(sub.user_id);
          }
        }
      });

      // Convert to percentage retention rates
      return Object.entries(cohortData).map(([cohort, data]) => {
        const totalUsers = data.users.size;
        const retentionRates: Record<string, number> = {};
        
        for (let i = 1; i <= 12; i++) {
          const monthKey = `month_${i}`;
          const retainedCount = data.retainedUsers[monthKey]?.size || 0;
          retentionRates[monthKey] = totalUsers > 0 ? Math.round((retainedCount / totalUsers) * 100) : 0;
        }
        
        return {
          cohort,
          total_users: totalUsers,
          ...retentionRates
        };
      }).slice(-6); // Last 6 cohorts
    },
    refetchInterval: 300000,
  });
};

// Plan Performance Details Hook
export const usePlanPerformanceDetails = () => {
  return useQuery({
    queryKey: ['plan-performance-details'],
    queryFn: async () => {
      const { data: subscriptions } = await supabase
        .from('user_subscriptions')
        .select(`
          *,
          billing_plans (
            id,
            name,
            price,
            billing_period,
            features
          )
        `);

      // Calculate detailed metrics per plan
      const planMetrics: Record<string, any> = {};
      
      subscriptions?.forEach(sub => {
        const planId = sub.billing_plan_id;
        const planName = sub.billing_plans?.name || 'Unknown Plan';
        const planPrice = sub.billing_plans?.price || 0;
        
        if (!planMetrics[planId]) {
          planMetrics[planId] = {
            plan_id: planId,
            plan_name: planName,
            price: planPrice,
            billing_period: sub.billing_plans?.billing_period || 'monthly',
            total_subscriptions: 0,
            active_subscriptions: 0,
            trial_subscriptions: 0,
            cancelled_subscriptions: 0,
            total_revenue: 0,
            churn_rate: 0,
            conversion_rate: 0,
            average_lifetime: 0
          };
        }
        
        planMetrics[planId].total_subscriptions += 1;
        
        switch (sub.status) {
          case 'active':
            planMetrics[planId].active_subscriptions += 1;
            planMetrics[planId].total_revenue += planPrice;
            break;
          case 'trialing':
            planMetrics[planId].trial_subscriptions += 1;
            break;
          case 'cancelled':
            planMetrics[planId].cancelled_subscriptions += 1;
            break;
        }
      });

      // Calculate derived metrics
      Object.values(planMetrics).forEach((plan: any) => {
        plan.churn_rate = plan.total_subscriptions > 0 
          ? Math.round((plan.cancelled_subscriptions / plan.total_subscriptions) * 100) 
          : 0;
        plan.conversion_rate = plan.trial_subscriptions > 0 
          ? Math.round((plan.active_subscriptions / (plan.trial_subscriptions + plan.active_subscriptions)) * 100) 
          : 100;
        plan.average_lifetime = 24; // Mock average lifetime in months
      });

      return Object.values(planMetrics);
    },
    refetchInterval: 300000,
  });
};