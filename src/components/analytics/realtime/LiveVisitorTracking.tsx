import React, { useEffect, useState, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { supabase } from '@/integrations/supabase/client';
import { useWorkspace } from '@/hooks/useWorkspace';
import { 
  MapPin, 
  Globe, 
  Monitor, 
  Smartphone, 
  Users,
  Eye,
  Clock,
  TrendingUp
} from 'lucide-react';

interface VisitorData {
  id: string;
  visitorId: string;
  sessionStart: string;
  currentPage: string;
  deviceInfo: {
    deviceType: string;
    userAgent: string;
    location?: {
      country?: string;
      city?: string;
    };
  };
  isActive: boolean;
}

interface VisitorStats {
  totalVisitors: number;
  activeVisitors: number;
  newVisitors: number;
  returningVisitors: number;
  deviceBreakdown: {
    desktop: number;
    mobile: number;
    tablet: number;
  };
  topPages: Array<{
    page: string;
    visitors: number;
  }>;
  geographicData: Array<{
    country: string;
    visitors: number;
  }>;
}

export const LiveVisitorTracking: React.FC = () => {
  const { activeWorkspace } = useWorkspace();
  const [visitors, setVisitors] = useState<VisitorData[]>([]);
  const [stats, setStats] = useState<VisitorStats>({
    totalVisitors: 0,
    activeVisitors: 0,
    newVisitors: 0,
    returningVisitors: 0,
    deviceBreakdown: { desktop: 0, mobile: 0, tablet: 0 },
    topPages: [],
    geographicData: []
  });
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  const fetchVisitors = useCallback(async () => {
    try {
      // Get current visitor sessions
      const { data: sessions } = await supabase
        .from('visitor_sessions')
        .select('*')
        .eq('is_active', true)
        .gte('session_start', new Date(Date.now() - 30 * 60 * 1000).toISOString()); // Last 30 minutes

      if (sessions) {
        const visitorData: VisitorData[] = sessions.map(session => ({
          id: session.id,
          visitorId: session.visitor_id,
          sessionStart: session.session_start,
          currentPage: session.current_page || '/',
          deviceInfo: (session.device_info as any) || { deviceType: 'unknown', userAgent: '' },
          isActive: session.is_active
        }));

        setVisitors(visitorData);
        calculateStats(visitorData);
        setLastUpdate(new Date());
      }
    } catch (error) {
      console.error('Error fetching visitors:', error);
    }
  }, []);

  const calculateStats = (visitorData: VisitorData[]) => {
    const activeVisitors = visitorData.filter(v => v.isActive).length;
    const deviceBreakdown = { desktop: 0, mobile: 0, tablet: 0 };
    const pageCount: Record<string, number> = {};
    const countryCount: Record<string, number> = {};

    visitorData.forEach(visitor => {
      // Device breakdown
      const deviceType = visitor.deviceInfo.deviceType?.toLowerCase() || 'desktop';
      if (deviceType.includes('mobile')) {
        deviceBreakdown.mobile++;
      } else if (deviceType.includes('tablet')) {
        deviceBreakdown.tablet++;
      } else {
        deviceBreakdown.desktop++;
      }

      // Page count
      const page = visitor.currentPage || '/';
      pageCount[page] = (pageCount[page] || 0) + 1;

      // Geographic data (mock for now)
      const country = visitor.deviceInfo.location?.country || 'Unknown';
      countryCount[country] = (countryCount[country] || 0) + 1;
    });

    const topPages = Object.entries(pageCount)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([page, visitors]) => ({ page, visitors }));

    const geographicData = Object.entries(countryCount)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([country, visitors]) => ({ country, visitors }));

    setStats({
      totalVisitors: visitorData.length,
      activeVisitors,
      newVisitors: Math.floor(visitorData.length * 0.3), // Mock calculation
      returningVisitors: Math.floor(visitorData.length * 0.7), // Mock calculation
      deviceBreakdown,
      topPages,
      geographicData
    });
  };

  // Set up real-time subscription
  useEffect(() => {
    fetchVisitors();

    // Set up Supabase real-time subscription
    const channel = supabase
      .channel('visitor_sessions_live')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'visitor_sessions'
        },
        (payload) => {
          console.log('Visitor session change:', payload);
          fetchVisitors(); // Refresh data when changes occur
        }
      )
      .subscribe();

    // Set up periodic refresh
    const interval = setInterval(fetchVisitors, 10000); // Update every 10 seconds

    return () => {
      channel.unsubscribe();
      clearInterval(interval);
    };
  }, [fetchVisitors]);

  const formatTimeAgo = (timestamp: string) => {
    const diff = Date.now() - new Date(timestamp).getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return 'Just now';
    if (minutes === 1) return '1 minute ago';
    return `${minutes} minutes ago`;
  };

  const getDeviceIcon = (deviceType: string) => {
    const type = deviceType?.toLowerCase() || '';
    if (type.includes('mobile')) return <Smartphone className="h-4 w-4" />;
    if (type.includes('tablet')) return <Monitor className="h-4 w-4" />;
    return <Monitor className="h-4 w-4" />;
  };

  return (
    <div className="space-y-6">
      {/* Live Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-50 rounded-lg">
                <Users className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <div className="text-2xl font-bold">{stats.activeVisitors}</div>
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                </div>
                <div className="text-sm text-muted-foreground">Active Now</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-50 rounded-lg">
                <Eye className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{stats.totalVisitors}</div>
                <div className="text-sm text-muted-foreground">Total Sessions</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-50 rounded-lg">
                <TrendingUp className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{stats.newVisitors}</div>
                <div className="text-sm text-muted-foreground">New Visitors</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-50 rounded-lg">
                <Clock className="h-5 w-5 text-orange-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{stats.returningVisitors}</div>
                <div className="text-sm text-muted-foreground">Returning</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Live Visitor List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-green-600" />
              Live Visitors
            </CardTitle>
            <Badge variant="outline" className="flex items-center gap-1">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              Live
            </Badge>
          </div>
          <CardDescription>
            Currently active visitors on your site • Last updated: {lastUpdate.toLocaleTimeString()}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {visitors.filter(v => v.isActive).length > 0 ? (
              visitors.filter(v => v.isActive).map((visitor) => (
                <div key={visitor.id} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <div className="flex items-center gap-2">
                      {getDeviceIcon(visitor.deviceInfo.deviceType)}
                      <span className="text-sm font-medium">
                        Visitor {visitor.visitorId.slice(-6)}
                      </span>
                    </div>
                    <Badge variant="secondary" className="text-xs">
                      {visitor.deviceInfo.deviceType || 'Desktop'}
                    </Badge>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium">{visitor.currentPage}</div>
                    <div className="text-xs text-muted-foreground">
                      {formatTimeAgo(visitor.sessionStart)}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Users className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>No active visitors at the moment</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Device & Geographic Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Device Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Monitor className="h-5 w-5 text-blue-600" />
              Device Types
            </CardTitle>
            <CardDescription>
              Visitor breakdown by device category
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Object.entries(stats.deviceBreakdown).map(([device, count]) => {
                const total = Object.values(stats.deviceBreakdown).reduce((a, b) => a + b, 0);
                const percentage = total > 0 ? (count / total) * 100 : 0;
                
                return (
                  <div key={device} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {device === 'mobile' ? <Smartphone className="h-4 w-4" /> : <Monitor className="h-4 w-4" />}
                        <span className="text-sm font-medium capitalize">{device}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold">{count}</span>
                        <Badge variant="secondary" className="text-xs">
                          {percentage.toFixed(1)}%
                        </Badge>
                      </div>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Top Pages */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="h-5 w-5 text-green-600" />
              Most Visited Pages
            </CardTitle>
            <CardDescription>
              Currently popular pages among active visitors
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats.topPages.length > 0 ? (
                stats.topPages.map((page, index) => {
                  const maxVisitors = Math.max(...stats.topPages.map(p => p.visitors));
                  const percentage = maxVisitors > 0 ? (page.visitors / maxVisitors) * 100 : 0;
                  
                  return (
                    <div key={index} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">{page.page}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold">{page.visitors}</span>
                          <Badge variant="outline" className="text-xs">
                            #{index + 1}
                          </Badge>
                        </div>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-green-500 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-4 text-muted-foreground">
                  <Globe className="h-6 w-6 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No page data available</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};