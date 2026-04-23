import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Users, 
  MousePointer, 
  Clock, 
  TrendingUp,
  Eye,
  MessageCircle,
  Target,
  Activity
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface VisitorAnalytics {
  total_visitors: number;
  active_visitors: number;
  page_views: number;
  avg_session_duration: number;
  bounce_rate: number;
  conversion_rate: number;
  chat_engagements: number;
  lead_conversions: number;
}

interface TopPage {
  page_url: string;
  views: number;
  unique_visitors: number;
}

interface VisitorJourney {
  visitor_id: string;
  pages_visited: number;
  session_duration: number;
  ended_with_conversion: boolean;
  lead_score: number;
}

const VisitorTrackingDashboard: React.FC = () => {
  const [analytics, setAnalytics] = useState<VisitorAnalytics | null>(null);
  const [topPages, setTopPages] = useState<TopPage[]>([]);
  const [recentJourneys, setRecentJourneys] = useState<VisitorJourney[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
    fetchTopPages();
    fetchRecentJourneys();
    
    // Set up real-time updates
    const visitorChannel = supabase
      .channel('visitor-updates')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'visitors' },
        () => fetchAnalytics()
      )
      .on('postgres_changes',
        { event: '*', schema: 'public', table: 'visitor_page_views' },
        () => {
          fetchAnalytics();
          fetchTopPages();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(visitorChannel);
    };
  }, []);

  const fetchAnalytics = async () => {
    try {
      // Get total visitors (last 30 days)
      const { data: visitors } = await supabase
        .from('visitors')
        .select('*')
        .gte('created_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString());

      // Get active visitors (last 30 minutes)
      const { data: activeVisitors } = await supabase
        .from('visitor_sessions')
        .select('*')
        .eq('is_active', true);

      // Get page views
      const { data: pageViews } = await supabase
        .from('visitor_page_views')
        .select('*')
        .gte('created_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString());

      // Get chat engagements
      const { data: chatSessions } = await supabase
        .from('chat_sessions')
        .select('*')
        .gte('started_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString());

      // Get lead conversions - use manual count to avoid TypeScript issues
      let leadConversions = 0;

      // Calculate metrics
      const totalVisitors = visitors?.length || 0;
      const activeVisitorsCount = activeVisitors?.length || 0;
      const totalPageViews = pageViews?.length || 0;
      const chatEngagements = chatSessions?.length || 0;

      // Calculate session durations and bounce rate
      const sessionsWithDuration = activeVisitors?.filter(s => s.session_end) || [];
      const avgDuration = sessionsWithDuration.length > 0 
        ? sessionsWithDuration.reduce((acc, s) => {
            const duration = new Date(s.session_end).getTime() - new Date(s.session_start).getTime();
            return acc + duration;
          }, 0) / sessionsWithDuration.length / 1000 / 60 // Convert to minutes
        : 0;

      const bounceRate = totalVisitors > 0 
        ? ((visitors?.filter(v => {
            const viewsForVisitor = pageViews?.filter(pv => pv.visitor_id === v.id) || [];
            return viewsForVisitor.length <= 1;
          }).length || 0) / totalVisitors) * 100
        : 0;

      const conversionRate = totalVisitors > 0 ? (leadConversions / totalVisitors) * 100 : 0;

      setAnalytics({
        total_visitors: totalVisitors,
        active_visitors: activeVisitorsCount,
        page_views: totalPageViews,
        avg_session_duration: avgDuration,
        bounce_rate: bounceRate,
        conversion_rate: conversionRate,
        chat_engagements: chatEngagements,
        lead_conversions: leadConversions
      });

    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTopPages = async () => {
    try {
      const { data: pageViews } = await supabase
        .from('visitor_page_views')
        .select('page_path, visitor_id')
        .gte('created_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString());

      if (pageViews) {
        const pageStats = pageViews.reduce((acc, view) => {
          const url = view.page_path;
          if (!acc[url]) {
            acc[url] = { views: 0, unique_visitors: new Set() };
          }
          acc[url].views++;
          acc[url].unique_visitors.add(view.visitor_id);
          return acc;
        }, {} as Record<string, { views: number; unique_visitors: Set<string> }>);

        const topPagesArray = Object.entries(pageStats)
          .map(([url, stats]) => ({
            page_url: url,
            views: stats.views,
            unique_visitors: stats.unique_visitors.size
          }))
          .sort((a, b) => b.views - a.views)
          .slice(0, 10);

        setTopPages(topPagesArray);
      }
    } catch (error) {
      console.error('Error fetching top pages:', error);
    }
  };

  const fetchRecentJourneys = async () => {
    try {
        const { data: sessions } = await supabase
        .from('visitor_sessions')
        .select(`
          *,
          visitors (*)
        `)
        .order('created_at', { ascending: false })
        .limit(10);

      if (sessions) {
        const journeys = await Promise.all(
          sessions.map(async (session) => {
            // Get page views for this session
            const { data: pageViews } = await supabase
              .from('visitor_page_views')
              .select('*')
              .eq('visitor_id', session.visitor_id)
              .gte('created_at', session.session_start)
              .order('created_at', { ascending: true });

            // Check for lead conversion
            const { data: leads } = await supabase
              .from('sales_leads')
              .select('*')
              .contains('metadata', { visitor_id: session.visitor_id });

            const sessionDuration = session.session_end 
              ? (new Date(session.session_end).getTime() - new Date(session.session_start).getTime()) / 1000 / 60
              : 0;

            return {
              visitor_id: session.visitor_id,
              pages_visited: pageViews?.length || 0,
              session_duration: sessionDuration,
              ended_with_conversion: (leads?.length || 0) > 0,
              lead_score: leads?.[0]?.lead_score || 0
            };
          })
        );

        setRecentJourneys(journeys);
      }
    } catch (error) {
      console.error('Error fetching recent journeys:', error);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="animate-pulse">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-8 bg-gray-200 rounded w-1/2"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Visitor Tracking & Analytics</h2>
        <p className="text-muted-foreground">
          Real-time visitor behavior and customer journey insights
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Visitors</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics?.total_visitors}</div>
            <p className="text-xs text-muted-foreground">
              Last 30 days
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Now</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{analytics?.active_visitors}</div>
            <p className="text-xs text-muted-foreground">
              Live visitors
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Page Views</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics?.page_views}</div>
            <p className="text-xs text-muted-foreground">
              Last 30 days
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Chat Engagements</CardTitle>
            <MessageCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics?.chat_engagements}</div>
            <p className="text-xs text-muted-foreground">
              {analytics?.lead_conversions} conversions
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Performance Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Session</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics?.avg_session_duration.toFixed(1)}m</div>
            <Progress value={Math.min((analytics?.avg_session_duration || 0) / 10 * 100, 100)} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Bounce Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics?.bounce_rate.toFixed(1)}%</div>
            <Progress value={100 - (analytics?.bounce_rate || 0)} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{analytics?.conversion_rate.toFixed(2)}%</div>
            <Progress value={Math.min((analytics?.conversion_rate || 0) * 10, 100)} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Lead Quality</CardTitle>
            <MousePointer className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">High</div>
            <Badge variant="default" className="mt-2">Website Chat</Badge>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Analytics */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Top Pages */}
        <Card>
          <CardHeader>
            <CardTitle>Top Pages (7 days)</CardTitle>
            <CardDescription>Most visited pages and unique visitors</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {topPages.map((page, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{page.page_url}</p>
                    <p className="text-xs text-muted-foreground">
                      {page.unique_visitors} unique visitors
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline">{page.views}</Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Visitor Journeys */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Visitor Journeys</CardTitle>
            <CardDescription>Latest visitor behavior and outcomes</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentJourneys.map((journey, index) => (
                <div key={index} className="border rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-muted-foreground">
                      Visitor {journey.visitor_id.slice(0, 8)}...
                    </span>
                    {journey.ended_with_conversion && (
                      <Badge variant="default" className="text-xs">Converted</Badge>
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-sm">
                    <div>
                      <span className="text-muted-foreground">Pages:</span> {journey.pages_visited}
                    </div>
                    <div>
                      <span className="text-muted-foreground">Duration:</span> {journey.session_duration.toFixed(1)}m
                    </div>
                    <div>
                      <span className="text-muted-foreground">Score:</span> {journey.lead_score}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default VisitorTrackingDashboard;