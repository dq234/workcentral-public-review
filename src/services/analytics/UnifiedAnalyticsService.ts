
import { supabase } from '@/integrations/supabase/client';

export interface AnalyticsMetrics {
  revenue: {
    total: number;
    monthly: number;
    growth_rate: number;
  };
  bookings: {
    total: number;
    monthly: number;
    conversion_rate: number;
  };
  services: {
    most_popular: string;
    utilization_rate: number;
    customer_satisfaction: number;
  };
  customers: {
    total: number;
    active: number;
    retention_rate: number;
  };
}

export class UnifiedAnalyticsService {
  static async getBusinessMetrics(
    workspaceId: string,
    dateRange: { start: string; end: string }
  ): Promise<AnalyticsMetrics> {
    try {
      // SSOT: use resource_bookings instead of legacy unified_bookings
      const { data: bookings } = await supabase
        .from('resource_bookings')
        .select('*')
        .gte('created_at', dateRange.start)
        .lte('created_at', dateRange.end);

      // Get previous period for comparison
      const prevStart = new Date(dateRange.start);
      prevStart.setMonth(prevStart.getMonth() - 1);
      const { data: prevBookings } = await supabase
        .from('resource_bookings')
        .select('*')
        .gte('created_at', prevStart.toISOString())
        .lt('created_at', dateRange.start);

      const metrics = this.calculateMetrics(bookings || [], prevBookings || []);
      
      return metrics;
    } catch (error) {
      console.error('Error fetching analytics metrics:', error);
      throw error;
    }
  }

  private static calculateMetrics(
    currentBookings: any[],
    previousBookings: any[]
  ): AnalyticsMetrics {
    // Calculate revenue metrics
    const currentRevenue = currentBookings.reduce(
      (sum, booking) => sum + (booking.total_amount || 0), 0
    );
    const previousRevenue = previousBookings.reduce(
      (sum, booking) => sum + (booking.total_amount || 0), 0
    );
    const revenueGrowth = previousRevenue > 0 
      ? ((currentRevenue - previousRevenue) / previousRevenue) * 100 
      : 0;

    // Calculate booking metrics
    const totalBookings = currentBookings.length;
    const confirmedBookings = currentBookings.filter(b => b.status === 'confirmed').length;
    const conversionRate = totalBookings > 0 ? (confirmedBookings / totalBookings) * 100 : 0;

    // Find most popular service
    const serviceCounts = currentBookings.reduce((acc, booking) => {
      acc[booking.service_type] = (acc[booking.service_type] || 0) + 1;
      return acc;
    }, {});
    const mostPopular = Object.keys(serviceCounts).reduce((a, b) => 
      serviceCounts[a] > serviceCounts[b] ? a : b, ''
    );

    // Calculate utilization (simplified)
    const utilizationRate = Math.min((totalBookings / 100) * 100, 100); // Assuming 100 is capacity

    // Customer metrics (simplified)
    const uniqueCustomers = new Set(currentBookings.map(b => b.customer_email)).size;
    const activeCustomers = confirmedBookings;
    const retentionRate = 85; // Mock retention rate

    return {
      revenue: {
        total: currentRevenue,
        monthly: currentRevenue,
        growth_rate: revenueGrowth
      },
      bookings: {
        total: totalBookings,
        monthly: totalBookings,
        conversion_rate: conversionRate
      },
      services: {
        most_popular: mostPopular || 'meeting-room',
        utilization_rate: utilizationRate,
        customer_satisfaction: 4.5 // Mock satisfaction score
      },
      customers: {
        total: uniqueCustomers,
        active: activeCustomers,
        retention_rate: retentionRate
      }
    };
  }

  static async trackEvent(
    eventType: string,
    eventData: any,
    userId?: string,
    workspaceId?: string
  ): Promise<void> {
    try {
      await supabase
        .from('analytics_events')
        .insert({
          event_type: eventType,
          event_data: eventData,
          workspace_id: workspaceId,
          created_at: new Date().toISOString()
        });
    } catch (error) {
      console.error('Error tracking analytics event:', error);
    }
  }

  static async generateReport(
    workspaceId: string,
    reportType: 'revenue' | 'bookings' | 'services' | 'customers',
    dateRange: { start: string; end: string }
  ): Promise<any> {
    try {
      const metrics = await this.getBusinessMetrics(workspaceId, dateRange);
      
      switch (reportType) {
        case 'revenue':
          return this.generateRevenueReport(metrics, dateRange);
        case 'bookings':
          return this.generateBookingsReport(metrics, dateRange);
        case 'services':
          return this.generateServicesReport(metrics, dateRange);
        case 'customers':
          return this.generateCustomersReport(metrics, dateRange);
        default:
          throw new Error('Invalid report type');
      }
    } catch (error) {
      console.error('Error generating report:', error);
      throw error;
    }
  }

  private static generateRevenueReport(metrics: AnalyticsMetrics, dateRange: any) {
    return {
      title: 'Revenue Report',
      period: dateRange,
      summary: {
        total_revenue: metrics.revenue.total,
        growth_rate: metrics.revenue.growth_rate,
        average_booking_value: metrics.bookings.total > 0 
          ? metrics.revenue.total / metrics.bookings.total 
          : 0
      },
      recommendations: [
        'Focus on high-value services to increase revenue',
        'Consider promotional offers for low-performing periods',
        'Analyze customer segments for targeted pricing'
      ]
    };
  }

  private static generateBookingsReport(metrics: AnalyticsMetrics, dateRange: any) {
    return {
      title: 'Bookings Report',
      period: dateRange,
      summary: {
        total_bookings: metrics.bookings.total,
        conversion_rate: metrics.bookings.conversion_rate,
        most_popular_service: metrics.services.most_popular
      },
      recommendations: [
        'Optimize booking flow to improve conversion',
        'Promote popular services during peak times',
        'Implement booking reminders to reduce no-shows'
      ]
    };
  }

  private static generateServicesReport(metrics: AnalyticsMetrics, dateRange: any) {
    return {
      title: 'Services Report',
      period: dateRange,
      summary: {
        utilization_rate: metrics.services.utilization_rate,
        most_popular: metrics.services.most_popular,
        satisfaction: metrics.services.customer_satisfaction
      },
      recommendations: [
        'Expand capacity for popular services',
        'Improve underutilized services based on feedback',
        'Consider bundling complementary services'
      ]
    };
  }

  private static generateCustomersReport(metrics: AnalyticsMetrics, dateRange: any) {
    return {
      title: 'Customers Report',
      period: dateRange,
      summary: {
        total_customers: metrics.customers.total,
        active_customers: metrics.customers.active,
        retention_rate: metrics.customers.retention_rate
      },
      recommendations: [
        'Implement loyalty program for repeat customers',
        'Follow up with inactive customers',
        'Collect feedback to improve customer experience'
      ]
    };
  }
}
