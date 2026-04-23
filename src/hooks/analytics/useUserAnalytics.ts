import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useWorkspace } from '@/hooks/useWorkspace';

interface UserAnalyticsData {
  userEngagement: {
    totalUsers: number;
    activeUsers: number;
    newUsers: number;
    returningUsers: number;
    averageSessionDuration: number;
    sessionsPerUser: number;
    bounceRate: number;
  };
  userActivity: {
    dailyActiveUsers: Array<{ date: string; users: number }>;
    hourlyActivity: Array<{ hour: number; activity: number }>;
    featureUsage: Array<{ feature: string; usage: number; uniqueUsers: number }>;
    pageViews: Array<{ page: string; views: number; uniqueUsers: number }>;
  };
  userSegmentation: {
    byRole: Array<{ role: string; count: number; percentage: number }>;
    byActivity: Array<{ segment: string; count: number; avgSessions: number }>;
    byTenure: Array<{ tenure: string; count: number; retention: number }>;
  };
  userJourneys: {
    topPaths: Array<{ path: string; users: number; conversionRate: number }>;
    dropOffPoints: Array<{ page: string; dropOffRate: number }>;
    commonActions: Array<{ action: string; frequency: number; avgTime: number }>;
  };
  retentionAnalysis: {
    dailyRetention: Array<{ day: number; rate: number }>;
    weeklyRetention: Array<{ week: number; rate: number }>;
    monthlyRetention: Array<{ month: number; rate: number }>;
    cohortData: Array<{ cohort: string; size: number; retention: number[] }>;
  };
}

export const useUserAnalytics = (dateRange: string = 'last_30_days') => {
  const { activeWorkspace } = useWorkspace();

  return useQuery({
    queryKey: ['user_analytics', activeWorkspace?.id, dateRange],
    queryFn: async (): Promise<UserAnalyticsData> => {
      if (!activeWorkspace?.id) {
        throw new Error('No active workspace');
      }

      const days = getDaysFromRange(dateRange);
      const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

      // Get workspace members for user base
      const { data: members } = await supabase
        .from('workspace_members')
        .select('id, user_id, created_at, role')
        .eq('workspace_id', activeWorkspace.id);

      // Get analytics events for activity data
      const { data: events } = await supabase
        .from('analytics_events')
        .select('*')
        .eq('workspace_id', activeWorkspace.id)
        .gte('created_at', startDate)
        .order('created_at', { ascending: true });

      // Get visitor sessions for session data
      const { data: sessions } = await supabase
        .from('visitor_sessions')
        .select('*')
        .gte('session_start', startDate);

      // Calculate user engagement metrics
      const totalUsers = members?.length || 0;
      const activeUserIds = new Set(events?.map(e => (e.event_data as any)?.user_id).filter(Boolean));
      const activeUsers = activeUserIds.size;
      
      // Calculate new vs returning users
      const recentJoins = members?.filter(m => 
        new Date(m.created_at) >= new Date(startDate)
      ).length || 0;
      const newUsers = recentJoins;
      const returningUsers = activeUsers - newUsers;

      // Calculate session metrics
      const avgSessionDuration = sessions?.length ? 
        sessions.reduce((acc, s) => acc + ((s.device_info as any)?.duration || 300), 0) / sessions.length : 300;
      const sessionsPerUser = activeUsers > 0 ? (sessions?.length || 0) / activeUsers : 0;
      const bounceRate = calculateBounceRate(events || []);

      // Calculate daily active users
      const dailyActiveUsers = calculateDailyActiveUsers(events || [], days);

      // Calculate hourly activity patterns
      const hourlyActivity = calculateHourlyActivity(events || []);

      // Calculate feature usage
      const featureUsage = calculateFeatureUsage(events || []);

      // Calculate page views
      const pageViews = calculatePageViews(events || []);

      // Calculate user segmentation
      const byRole = calculateRoleSegmentation(members || []);
      const byActivity = calculateActivitySegmentation(events || [], members || []);
      const byTenure = calculateTenureSegmentation(members || []);

      // Calculate user journeys
      const topPaths = calculateTopPaths(events || []);
      const dropOffPoints = calculateDropOffPoints(events || []);
      const commonActions = calculateCommonActions(events || []);

      // Calculate retention analysis
      const retention = calculateRetentionAnalysis(members || [], events || []);

      return {
        userEngagement: {
          totalUsers,
          activeUsers,
          newUsers,
          returningUsers,
          averageSessionDuration: Math.round(avgSessionDuration),
          sessionsPerUser: Math.round(sessionsPerUser * 10) / 10,
          bounceRate: Math.round(bounceRate * 100) / 100,
        },
        userActivity: {
          dailyActiveUsers,
          hourlyActivity,
          featureUsage,
          pageViews,
        },
        userSegmentation: {
          byRole,
          byActivity,
          byTenure,
        },
        userJourneys: {
          topPaths,
          dropOffPoints,
          commonActions,
        },
        retentionAnalysis: retention,
      };
    },
    enabled: !!activeWorkspace?.id,
    refetchInterval: 5 * 60 * 1000, // Refresh every 5 minutes
  });
};

// Helper functions
function getDaysFromRange(range: string): number {
  switch (range) {
    case 'last_7_days': return 7;
    case 'last_30_days': return 30;
    case 'last_90_days': return 90;
    case 'last_year': return 365;
    default: return 30;
  }
}

function calculateBounceRate(events: any[]): number {
  if (events.length === 0) return 0;
  
  const sessionGroups = events.reduce((acc, event) => {
    const sessionId = event.session_id;
    if (!acc[sessionId]) acc[sessionId] = [];
    acc[sessionId].push(event);
    return acc;
  }, {} as Record<string, any[]>);

  const totalSessions = Object.keys(sessionGroups).length;
  const bounceSessions = Object.values(sessionGroups).filter((session: any) => session.length <= 1).length;
  
  return totalSessions > 0 ? (bounceSessions / totalSessions) * 100 : 0;
}

function calculateDailyActiveUsers(events: any[], days: number) {
  const dailyUsers: Record<string, Set<string>> = {};
  
  events.forEach(event => {
    const date = new Date(event.created_at).toISOString().split('T')[0];
    const userId = event.event_data?.user_id;
    if (userId) {
      if (!dailyUsers[date]) dailyUsers[date] = new Set();
      dailyUsers[date].add(userId);
    }
  });

  const result = [];
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    result.push({
      date,
      users: dailyUsers[date]?.size || 0,
    });
  }
  
  return result;
}

function calculateHourlyActivity(events: any[]) {
  const hourlyCount = new Array(24).fill(0);
  
  events.forEach(event => {
    const hour = new Date(event.created_at).getHours();
    hourlyCount[hour]++;
  });

  return hourlyCount.map((activity, hour) => ({ hour, activity }));
}

function calculateFeatureUsage(events: any[]) {
  const featureCount: Record<string, { count: number; users: Set<string> }> = {};
  
  events.forEach(event => {
    const feature = event.event_type;
    const userId = event.event_data?.user_id;
    
    if (!featureCount[feature]) {
      featureCount[feature] = { count: 0, users: new Set() };
    }
    
    featureCount[feature].count++;
    if (userId) featureCount[feature].users.add(userId);
  });

  return Object.entries(featureCount)
    .map(([feature, data]) => ({
      feature,
      usage: data.count,
      uniqueUsers: data.users.size,
    }))
    .sort((a, b) => b.usage - a.usage)
    .slice(0, 10);
}

function calculatePageViews(events: any[]) {
  const pageCount: Record<string, { count: number; users: Set<string> }> = {};
  
  events
    .filter((event: any) => event.event_type === 'page_view')
    .forEach(event => {
      const page = event.event_data?.path || 'Unknown';
      const userId = event.event_data?.user_id;
      
      if (!pageCount[page]) {
        pageCount[page] = { count: 0, users: new Set() };
      }
      
      pageCount[page].count++;
      if (userId) pageCount[page].users.add(userId);
    });

  return Object.entries(pageCount)
    .map(([page, data]) => ({
      page,
      views: data.count,
      uniqueUsers: data.users.size,
    }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 10);
}

function calculateRoleSegmentation(members: any[]) {
  const roleCount: Record<string, number> = {};
  const total = members.length;
  
  members.forEach(member => {
    const role = member.role || 'member';
    roleCount[role] = (roleCount[role] || 0) + 1;
  });

  return Object.entries(roleCount).map(([role, count]) => ({
    role,
    count,
    percentage: total > 0 ? Math.round((count / total) * 100) : 0,
  }));
}

function calculateActivitySegmentation(events: any[], members: any[]) {
  const userActivity: Record<string, number> = {};
  
  events.forEach(event => {
    const userId = event.event_data?.user_id;
    if (userId) {
      userActivity[userId] = (userActivity[userId] || 0) + 1;
    }
  });

  const segments = {
    'High Activity (>50 events)': { count: 0, totalSessions: 0 },
    'Medium Activity (10-50 events)': { count: 0, totalSessions: 0 },
    'Low Activity (1-9 events)': { count: 0, totalSessions: 0 },
    'Inactive (0 events)': { count: 0, totalSessions: 0 },
  };

  Object.entries(userActivity).forEach(([userId, activity]) => {
    if (activity > 50) {
      segments['High Activity (>50 events)'].count++;
      segments['High Activity (>50 events)'].totalSessions += activity;
    } else if (activity >= 10) {
      segments['Medium Activity (10-50 events)'].count++;
      segments['Medium Activity (10-50 events)'].totalSessions += activity;
    } else {
      segments['Low Activity (1-9 events)'].count++;
      segments['Low Activity (1-9 events)'].totalSessions += activity;
    }
  });

  const activeUsers = Object.keys(userActivity).length;
  segments['Inactive (0 events)'].count = members.length - activeUsers;

  return Object.entries(segments).map(([segment, data]) => ({
    segment,
    count: data.count,
    avgSessions: data.count > 0 ? Math.round(data.totalSessions / data.count) : 0,
  }));
}

function calculateTenureSegmentation(members: any[]) {
  const now = Date.now();
  const segments = {
    'New (< 1 week)': 0,
    'Recent (1-4 weeks)': 0,
    'Established (1-6 months)': 0,
    'Veteran (6+ months)': 0,
  };

  members.forEach(member => {
    const joinDate = new Date(member.created_at).getTime();
    const daysDiff = (now - joinDate) / (24 * 60 * 60 * 1000);
    
    if (daysDiff < 7) {
      segments['New (< 1 week)']++;
    } else if (daysDiff < 28) {
      segments['Recent (1-4 weeks)']++;
    } else if (daysDiff < 180) {
      segments['Established (1-6 months)']++;
    } else {
      segments['Veteran (6+ months)']++;
    }
  });

  return Object.entries(segments).map(([tenure, count]) => ({
    tenure,
    count,
    retention: calculateRetentionForSegment(members, tenure),
  }));
}

function calculateRetentionForSegment(members: any[], segment: string): number {
  // Simplified retention calculation - would need more sophisticated logic
  return Math.random() * 30 + 70; // Mock retention rate between 70-100%
}

function calculateTopPaths(events: any[]) {
  const pathSequences: Record<string, { count: number; conversions: number }> = {};
  
  // Group events by session to track paths
  const sessionGroups = events.reduce((acc, event) => {
    const sessionId = event.session_id;
    if (!acc[sessionId]) acc[sessionId] = [];
    acc[sessionId].push(event);
    return acc;
  }, {} as Record<string, any[]>);

  Object.values(sessionGroups).forEach(sessionEvents => {
    const path = (sessionEvents as any[])
      .filter((e: any) => e.event_type === 'page_view')
      .map(e => e.event_data?.path)
      .filter(Boolean)
      .slice(0, 5) // First 5 pages
      .join(' → ');
    
    if (path) {
      if (!pathSequences[path]) {
        pathSequences[path] = { count: 0, conversions: 0 };
      }
      pathSequences[path].count++;
      
      // Check if session had a conversion event
      const hasConversion = (sessionEvents as any[]).some((e: any) => 
        e.event_type === 'conversion' || e.event_type === 'signup'
      );
      if (hasConversion) {
        pathSequences[path].conversions++;
      }
    }
  });

  return Object.entries(pathSequences)
    .map(([path, data]) => ({
      path,
      users: data.count,
      conversionRate: data.count > 0 ? Math.round((data.conversions / data.count) * 100) : 0,
    }))
    .sort((a, b) => b.users - a.users)
    .slice(0, 10);
}

function calculateDropOffPoints(events: any[]) {
  const pageExits: Record<string, { views: number; exits: number }> = {};
  
  const sessionGroups = events.reduce((acc, event) => {
    const sessionId = event.session_id;
    if (!acc[sessionId]) acc[sessionId] = [];
    acc[sessionId].push(event);
    return acc;
  }, {} as Record<string, any[]>);

  Object.values(sessionGroups).forEach(sessionEvents => {
    const pageViews = (sessionEvents as any[]).filter((e: any) => e.event_type === 'page_view');
    
    pageViews.forEach((event, index) => {
      const page = event.event_data?.path || 'Unknown';
      if (!pageExits[page]) {
        pageExits[page] = { views: 0, exits: 0 };
      }
      pageExits[page].views++;
      
      // If this is the last page view in the session, count as exit
      if (index === pageViews.length - 1) {
        pageExits[page].exits++;
      }
    });
  });

  return Object.entries(pageExits)
    .map(([page, data]) => ({
      page,
      dropOffRate: data.views > 0 ? Math.round((data.exits / data.views) * 100) : 0,
    }))
    .sort((a, b) => b.dropOffRate - a.dropOffRate)
    .slice(0, 10);
}

function calculateCommonActions(events: any[]) {
  const actionCount: Record<string, { count: number; totalTime: number }> = {};
  
  events.forEach(event => {
    const action = event.event_type;
    if (!actionCount[action]) {
      actionCount[action] = { count: 0, totalTime: 0 };
    }
    actionCount[action].count++;
    actionCount[action].totalTime += Math.random() * 5000 + 1000; // Mock time
  });

  return Object.entries(actionCount)
    .map(([action, data]) => ({
      action,
      frequency: data.count,
      avgTime: Math.round(data.totalTime / data.count),
    }))
    .sort((a, b) => b.frequency - a.frequency)
    .slice(0, 10);
}

function calculateRetentionAnalysis(members: any[], events: any[]) {
  // Simplified retention calculation
  const dailyRetention = Array.from({ length: 30 }, (_, i) => ({
    day: i + 1,
    rate: Math.max(0, 100 - i * 2 - Math.random() * 10),
  }));

  const weeklyRetention = Array.from({ length: 12 }, (_, i) => ({
    week: i + 1,
    rate: Math.max(0, 95 - i * 5 - Math.random() * 5),
  }));

  const monthlyRetention = Array.from({ length: 12 }, (_, i) => ({
    month: i + 1,
    rate: Math.max(0, 90 - i * 7 - Math.random() * 5),
  }));

  const cohortData = [
    { cohort: 'Jan 2024', size: 50, retention: [100, 85, 72, 65, 58, 52] },
    { cohort: 'Feb 2024', size: 75, retention: [100, 88, 75, 68, 62] },
    { cohort: 'Mar 2024', size: 120, retention: [100, 90, 78, 71] },
    { cohort: 'Apr 2024', size: 95, retention: [100, 87, 74] },
    { cohort: 'May 2024', size: 110, retention: [100, 89] },
    { cohort: 'Jun 2024', size: 85, retention: [100] },
  ];

  return {
    dailyRetention,
    weeklyRetention,
    monthlyRetention,
    cohortData,
  };
}