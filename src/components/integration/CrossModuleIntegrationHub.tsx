import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { 
  Users, DollarSign, Activity, TrendingUp, 
  MessageSquare, Calendar, Bell, RefreshCw,
  ArrowUpRight, ArrowDownRight, Minus, Eye
} from 'lucide-react';

interface CrossModuleData {
  sales: {
    totalRevenue: number;
    activeDeals: number;
    conversionRate: number;
    recentActivities: any[];
  };
  support: {
    openTickets: number;
    avgResponseTime: number;
    satisfactionScore: number;
    recentTickets: any[];
  };
  finance: {
    pendingInvoices: number;
    totalOutstanding: number;
    cashFlow: number;
    recentTransactions: any[];
  };
  hr: {
    totalEmployees: number;
    newHires: number;
    attendanceRate: number;
    pendingRequests: any[];
  };
}

interface RealtimeActivity {
  id: string;
  module: string;
  type: string;
  title: string;
  description: string;
  timestamp: string;
  user: string;
  priority: 'low' | 'medium' | 'high';
  status: 'new' | 'in_progress' | 'completed';
}

const CrossModuleIntegrationHub: React.FC = () => {
  const [crossModuleData, setCrossModuleData] = useState<CrossModuleData | null>(null);
  const [realtimeActivities, setRealtimeActivities] = useState<RealtimeActivity[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Initialize real-time subscriptions
    const initializeRealtime = async () => {
      try {
        // Subscribe to cross-module activities
        const activitiesChannel = supabase.channel('cross_module_activities')
          .on('postgres_changes', 
            { event: '*', schema: 'public', table: 'activity_feed' },
            (payload) => {
              console.log('New activity:', payload);
              fetchRealtimeActivities();
            }
          )
          .subscribe();

        // Track user presence
        const presenceChannel = supabase.channel('online_users')
          .on('presence', { event: 'sync' }, () => {
            const state = presenceChannel.presenceState();
            setOnlineUsers(Object.values(state).flat());
          })
          .on('presence', { event: 'join' }, ({ newPresences }) => {
            console.log('User joined:', newPresences);
          })
          .on('presence', { event: 'leave' }, ({ leftPresences }) => {
            console.log('User left:', leftPresences);
          })
          .subscribe(async (status) => {
            if (status === 'SUBSCRIBED') {
              await presenceChannel.track({
                online_at: new Date().toISOString(),
                module: 'cross_module_hub'
              });
            }
          });

        // Fetch initial data
        await Promise.all([
          fetchCrossModuleData(),
          fetchRealtimeActivities()
        ]);

        setLoading(false);

        // Cleanup subscriptions
        return () => {
          supabase.removeChannel(activitiesChannel);
          supabase.removeChannel(presenceChannel);
        };
      } catch (error) {
        console.error('Error initializing realtime:', error);
        setLoading(false);
      }
    };

    initializeRealtime();
  }, []);

  const fetchCrossModuleData = async () => {
    try {
      // Simulate cross-module data aggregation
      // In real implementation, this would call multiple APIs
      // Empty state — populated when data source is connected
      setCrossModuleData(null);
    } catch (error) {
      console.error('Error fetching cross-module data:', error);
    }
  };

  const fetchRealtimeActivities = async () => {
    try {
      // Empty state — populated via real-time subscriptions
      setRealtimeActivities([]);
    } catch (error) {
      console.error('Error fetching realtime activities:', error);
    }
  };

  const renderTrendIcon = (change: number) => {
    if (change > 0) return <ArrowUpRight className="h-4 w-4 text-green-500" />;
    if (change < 0) return <ArrowDownRight className="h-4 w-4 text-red-500" />;
    return <Minus className="h-4 w-4 text-gray-500" />;
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getModuleColor = (module: string) => {
    switch (module) {
      case 'sales': return 'text-blue-600';
      case 'support': return 'text-green-600';
      case 'finance': return 'text-purple-600';
      case 'hr': return 'text-orange-600';
      default: return 'text-gray-600';
    }
  };

  if (loading) {
    return <div className="p-6">Loading cross-module integration...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Cross-Module Integration Hub</h2>
          <p className="text-muted-foreground">Real-time data and activity across all modules</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="flex items-center gap-1">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            {onlineUsers.length} users online
          </Badge>
          <Button variant="outline" size="sm" onClick={fetchCrossModuleData}>
            <RefreshCw className="h-4 w-4 mr-1" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Cross-Module Metrics */}
      {crossModuleData && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center justify-between">
                Sales Revenue
                <DollarSign className="h-4 w-4 text-blue-600" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="text-2xl font-bold">${crossModuleData.sales.totalRevenue.toLocaleString()}</div>
                {renderTrendIcon(12.5)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {crossModuleData.sales.activeDeals} active deals
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center justify-between">
                Support Tickets
                <MessageSquare className="h-4 w-4 text-green-600" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="text-2xl font-bold">{crossModuleData.support.openTickets}</div>
                {renderTrendIcon(-5.2)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {crossModuleData.support.avgResponseTime}h avg response
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center justify-between">
                Outstanding Amount
                <TrendingUp className="h-4 w-4 text-purple-600" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="text-2xl font-bold">${crossModuleData.finance.totalOutstanding.toLocaleString()}</div>
                {renderTrendIcon(-8.3)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {crossModuleData.finance.pendingInvoices} pending invoices
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center justify-between">
                Team Attendance
                <Users className="h-4 w-4 text-orange-600" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="text-2xl font-bold">{crossModuleData.hr.attendanceRate}%</div>
                {renderTrendIcon(2.1)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {crossModuleData.hr.totalEmployees} total employees
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Real-time Activity Feed */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Real-time Activity Feed
              <Badge variant="secondary" className="ml-auto">Live</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {realtimeActivities.map((activity) => (
                <div key={activity.id} className="flex items-start gap-3 p-3 border rounded-lg">
                  <div className={`w-2 h-2 rounded-full mt-2 ${
                    activity.status === 'new' ? 'bg-blue-500' :
                    activity.status === 'in_progress' ? 'bg-yellow-500' : 'bg-green-500'
                  }`}></div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-sm font-medium ${getModuleColor(activity.module)}`}>
                        {activity.module.toUpperCase()}
                      </span>
                      <Badge className={getPriorityColor(activity.priority)}>
                        {activity.priority}
                      </Badge>
                    </div>
                    <p className="font-medium text-sm">{activity.title}</p>
                    <p className="text-xs text-muted-foreground">{activity.description}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      by {activity.user} • {new Date(activity.timestamp).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Module Integration Status */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Module Integration Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <div>
                    <p className="font-medium">Sales ↔ Finance</p>
                    <p className="text-xs text-muted-foreground">Invoice automation active</p>
                  </div>
                </div>
                <Badge>Synced</Badge>
              </div>

              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <div>
                    <p className="font-medium">Support ↔ Sales</p>
                    <p className="text-xs text-muted-foreground">Lead handoff enabled</p>
                  </div>
                </div>
                <Badge>Synced</Badge>
              </div>

              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                  <div>
                    <p className="font-medium">HR ↔ Finance</p>
                    <p className="text-xs text-muted-foreground">Payroll sync pending</p>
                  </div>
                </div>
                <Badge variant="secondary">Pending</Badge>
              </div>

              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <div>
                    <p className="font-medium">Legal ↔ Sales</p>
                    <p className="text-xs text-muted-foreground">Contract automation</p>
                  </div>
                </div>
                <Badge>Synced</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Cross-Module Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Cross-Module Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Button variant="outline" className="h-auto p-4 flex-col gap-2">
              <DollarSign className="h-5 w-5" />
              <span className="text-sm">Create Invoice from Deal</span>
            </Button>
            <Button variant="outline" className="h-auto p-4 flex-col gap-2">
              <MessageSquare className="h-5 w-5" />
              <span className="text-sm">Escalate to Sales</span>
            </Button>
            <Button variant="outline" className="h-auto p-4 flex-col gap-2">
              <Users className="h-5 w-5" />
              <span className="text-sm">Request Team Resources</span>
            </Button>
            <Button variant="outline" className="h-auto p-4 flex-col gap-2">
              <Calendar className="h-5 w-5" />
              <span className="text-sm">Schedule Cross-Team Meeting</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CrossModuleIntegrationHub;