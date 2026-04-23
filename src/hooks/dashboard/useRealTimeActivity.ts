import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface ActivityMetrics {
  activeUsers: number;
  liveSessions: number;
  userGrowth: number;
  avgSessionTime: number;
  geoDistribution: Array<{ name: string; value: number }>;
}

interface UserSession {
  id: string;
  userEmail: string;
  currentPage: string;
  location: string;
  duration: number;
  actions: number;
  lastActivity: string;
}

interface ActivityData {
  timestamp: string;
  activeUsers: number;
  pageViews: number;
  sessions: number;
}

export const useRealTimeActivity = (refreshInterval: number = 5000) => {
  const [activity, setActivity] = useState<ActivityData[]>([]);
  const [metrics, setMetrics] = useState<ActivityMetrics | null>(null);
  const [userSessions, setUserSessions] = useState<UserSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const generateMockActivity = useCallback((): ActivityData[] => {
    const now = new Date();
    const data: ActivityData[] = [];
    
    for (let i = 59; i >= 0; i--) {
      const timestamp = new Date(now.getTime() - i * 60000).toISOString();
      data.push({
        timestamp,
        activeUsers: Math.floor(Math.random() * 50) + 20,
        pageViews: Math.floor(Math.random() * 200) + 100,
        sessions: Math.floor(Math.random() * 30) + 15,
      });
    }
    
    return data;
  }, []);

  const generateMockMetrics = useCallback((): ActivityMetrics => {
    return {
      activeUsers: Math.floor(Math.random() * 100) + 50,
      liveSessions: Math.floor(Math.random() * 80) + 30,
      userGrowth: Math.floor(Math.random() * 20) + 5,
      avgSessionTime: Math.floor(Math.random() * 30) + 15,
      geoDistribution: [
        { name: 'Nigeria', value: 45 },
        { name: 'Ghana', value: 25 },
        { name: 'Kenya', value: 15 },
        { name: 'South Africa', value: 10 },
        { name: 'Others', value: 5 },
      ],
    };
  }, []);

  const generateMockSessions = useCallback((): UserSession[] => {
    const sessions: UserSession[] = [];
    const locations = ['Lagos, Nigeria', 'Accra, Ghana', 'Nairobi, Kenya', 'Cape Town, SA'];
    const pages = ['/dashboard', '/services', '/booking', '/profile', '/virtual-office'];
    
    for (let i = 0; i < 15; i++) {
      sessions.push({
        id: `session-${i}`,
        userEmail: `user${i}@example.com`,
        currentPage: pages[Math.floor(Math.random() * pages.length)],
        location: locations[Math.floor(Math.random() * locations.length)],
        duration: Math.floor(Math.random() * 120) + 5,
        actions: Math.floor(Math.random() * 50) + 5,
        lastActivity: new Date(Date.now() - Math.random() * 300000).toISOString(),
      });
    }
    
    return sessions;
  }, []);

  const fetchRealTimeData = useCallback(async () => {
    try {
      setIsLoading(true);

      // Check if we have real data from analytics_events table
      const { data: analyticsData, error } = await supabase
        .from('analytics_events')
        .select('*')
        .gte('created_at', new Date(Date.now() - 3600000).toISOString()) // Last hour
        .order('created_at', { ascending: false });

      if (error) {
        console.warn('Analytics data not available, using mock data:', error);
      }

      // For now, use mock data since we're building the foundation
      const activityData = generateMockActivity();
      const metricsData = generateMockMetrics();
      const sessionsData = generateMockSessions();

      setActivity(activityData);
      setMetrics(metricsData);
      setUserSessions(sessionsData);

    } catch (error) {
      console.error('Error fetching real-time activity:', error);
      // Fallback to mock data
      setActivity(generateMockActivity());
      setMetrics(generateMockMetrics());
      setUserSessions(generateMockSessions());
    } finally {
      setIsLoading(false);
    }
  }, [generateMockActivity, generateMockMetrics, generateMockSessions]);

  const refresh = useCallback(() => {
    fetchRealTimeData();
  }, [fetchRealTimeData]);

  useEffect(() => {
    fetchRealTimeData();

    // Set up real-time subscription for analytics events
    const channel = supabase
      .channel('analytics-realtime')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'analytics_events'
        },
        () => {
          // Refresh data when new analytics events come in
          fetchRealTimeData();
        }
      )
      .subscribe();

    // Set up periodic refresh
    const interval = setInterval(fetchRealTimeData, refreshInterval);

    return () => {
      clearInterval(interval);
      supabase.removeChannel(channel);
    };
  }, [refreshInterval, fetchRealTimeData]);

  return {
    activity,
    metrics,
    userSessions,
    isLoading,
    refresh,
  };
};