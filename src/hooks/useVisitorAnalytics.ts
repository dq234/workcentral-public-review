import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface VisitorAnalytics {
  totalVisitors: number;
  activeVisitors: number;
  todayVisitors: number;
  weeklyVisitors: number;
  monthlyVisitors: number;
  visitorsByType: { type: string; count: number }[];
  visitorsByLocation: { location: string; count: number }[];
  hourlyDistribution: { hour: number; count: number }[];
  dailyTrend: { date: string; count: number }[];
  averageVisitDuration: number;
  badgeUtilization: number;
  topPurposes: { purpose: string; count: number }[];
  hostNotifications: number;
}

export const useVisitorAnalytics = (dateRange?: { start: Date; end: Date }) => {
  const [analytics, setAnalytics] = useState<VisitorAnalytics | null>(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const now = new Date();
      const startDate = dateRange?.start || new Date(now.getFullYear(), now.getMonth(), 1);
      const endDate = dateRange?.end || now;

      // Fetch basic visitor counts
      const { data: visitors, error: visitorsError } = await supabase
        .from('physical_visitors')
        .select('*')
        .gte('check_in_time', startDate.toISOString())
        .lte('check_in_time', endDate.toISOString());

      if (visitorsError) throw visitorsError;

      // Fetch active visitors
      const { data: activeVisitors, error: activeError } = await supabase
        .from('physical_visitors')
        .select('*')
        .eq('status', 'checked_in');

      if (activeError) throw activeError;

      // Fetch badge data
      const { data: badges, error: badgesError } = await supabase
        .from('visitor_badges')
        .select('*');

      if (badgesError) throw badgesError;

      // Fetch host notifications
      const { data: notifications, error: notificationsError } = await supabase
        .from('visitor_host_notifications')
        .select('*')
        .gte('created_at', startDate.toISOString())
        .lte('created_at', endDate.toISOString());

      if (notificationsError) throw notificationsError;

      // Process analytics data
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const thisWeek = new Date();
      thisWeek.setDate(thisWeek.getDate() - 7);
      
      const thisMonth = new Date();
      thisMonth.setDate(1);

      const todayVisitors = visitors?.filter(v => 
        new Date(v.check_in_time) >= today
      ).length || 0;

      const weeklyVisitors = visitors?.filter(v => 
        new Date(v.check_in_time) >= thisWeek
      ).length || 0;

      const monthlyVisitors = visitors?.filter(v => 
        new Date(v.check_in_time) >= thisMonth
      ).length || 0;

      // Visitor types breakdown
      const visitorTypeMap = new Map<string, number>();
      visitors?.forEach(visitor => {
        const type = visitor.visitor_type || 'Unknown';
        visitorTypeMap.set(type, (visitorTypeMap.get(type) || 0) + 1);
      });

      const visitorsByType = Array.from(visitorTypeMap.entries()).map(([type, count]) => ({
        type,
        count
      }));

      // Location breakdown
      const locationMap = new Map<string, number>();
      visitors?.forEach(visitor => {
        let location = 'Unknown';
        if (visitor.location_context && typeof visitor.location_context === 'object') {
          const context = visitor.location_context as any;
          location = context.locationName || context.location_name || 'Unknown';
        }
        locationMap.set(location, (locationMap.get(location) || 0) + 1);
      });

      const visitorsByLocation = Array.from(locationMap.entries()).map(([location, count]) => ({
        location,
        count
      }));

      // Hourly distribution
      const hourlyMap = new Map<number, number>();
      for (let i = 0; i < 24; i++) {
        hourlyMap.set(i, 0);
      }
      
      visitors?.forEach(visitor => {
        const hour = new Date(visitor.check_in_time).getHours();
        hourlyMap.set(hour, (hourlyMap.get(hour) || 0) + 1);
      });

      const hourlyDistribution = Array.from(hourlyMap.entries()).map(([hour, count]) => ({
        hour,
        count
      }));

      // Daily trend (last 30 days)
      const dailyMap = new Map<string, number>();
      const last30Days = new Date();
      last30Days.setDate(last30Days.getDate() - 30);

      for (let d = new Date(last30Days); d <= now; d.setDate(d.getDate() + 1)) {
        const dateStr = d.toISOString().split('T')[0];
        dailyMap.set(dateStr, 0);
      }

      visitors?.forEach(visitor => {
        const dateStr = new Date(visitor.check_in_time).toISOString().split('T')[0];
        if (dailyMap.has(dateStr)) {
          dailyMap.set(dateStr, (dailyMap.get(dateStr) || 0) + 1);
        }
      });

      const dailyTrend = Array.from(dailyMap.entries()).map(([date, count]) => ({
        date,
        count
      }));

      // Purpose of visit breakdown
      const purposeMap = new Map<string, number>();
      visitors?.forEach(visitor => {
        const purpose = visitor.purpose_of_visit || 'Not specified';
        purposeMap.set(purpose, (purposeMap.get(purpose) || 0) + 1);
      });

      const topPurposes = Array.from(purposeMap.entries())
        .map(([purpose, count]) => ({ purpose, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);

      // Calculate average visit duration
      const completedVisits = visitors?.filter(v => v.check_out_time) || [];
      const totalDuration = completedVisits.reduce((sum, visitor) => {
        const checkIn = new Date(visitor.check_in_time);
        const checkOut = new Date(visitor.check_out_time!);
        return sum + (checkOut.getTime() - checkIn.getTime());
      }, 0);

      const averageVisitDuration = completedVisits.length > 0 
        ? Math.round(totalDuration / completedVisits.length / (1000 * 60)) // minutes
        : 0;

      // Badge utilization
      const activeBadges = badges?.filter(b => b.is_active).length || 0;
      const totalBadges = badges?.length || 0;
      const badgeUtilization = totalBadges > 0 ? Math.round((activeBadges / totalBadges) * 100) : 0;

      const analyticsData: VisitorAnalytics = {
        totalVisitors: visitors?.length || 0,
        activeVisitors: activeVisitors?.length || 0,
        todayVisitors,
        weeklyVisitors,
        monthlyVisitors,
        visitorsByType,
        visitorsByLocation,
        hourlyDistribution,
        dailyTrend,
        averageVisitDuration,
        badgeUtilization,
        topPurposes,
        hostNotifications: notifications?.length || 0
      };

      setAnalytics(analyticsData);
    } catch (error) {
      console.error('Error fetching visitor analytics:', error);
      toast({
        title: 'Error',
        description: 'Failed to fetch visitor analytics',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [dateRange]);

  return {
    analytics,
    loading,
    refreshAnalytics: fetchAnalytics
  };
};