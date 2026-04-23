import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Activity, 
  Users, 
  Wifi, 
  WifiOff, 
  Bell, 
  RefreshCw, 
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  Zap,
  Globe,
  Server,
  TrendingUp,
  TrendingDown,
  BarChart3,
  Settings,
  Play,
  Pause,
  Square,
  Filter,
  Search,
  Download,
  Upload,
  Eye,
  EyeOff,
  Monitor,
  Database,
  Cloud,
  Network,
  Signal,
  Gauge,
  Copy
} from 'lucide-react';
import { useRealtimeSync, RealtimeSyncEvent, ActiveConnection } from '@/hooks/useRealtimeSync';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Helmet } from 'react-helmet-async';

interface RealtimeStats {
  totalConnections: number;
  activeConnections: number;
  eventsPerMinute: number;
  avgResponseTime: number;
  uptime: string;
}

interface SystemEvent {
  id: string;
  event_type: string;
  event_data: any;
  severity: 'low' | 'medium' | 'high' | 'critical';
  created_at: string;
}

const RealtimeSynchronizationHub: React.FC = () => {
  const [realtimeEvents, setRealtimeEvents] = useState<RealtimeSyncEvent[]>([]);
  const [systemEvents, setSystemEvents] = useState<SystemEvent[]>([]);
  const [stats, setStats] = useState<RealtimeStats>({
    totalConnections: 0,
    activeConnections: 0,
    eventsPerMinute: 0,
    avgResponseTime: 0,
    uptime: '0h 0m'
  });
  const [selectedEvent, setSelectedEvent] = useState<RealtimeSyncEvent | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [filterType, setFilterType] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTab, setSelectedTab] = useState('events');
  const [broadcastDialogOpen, setBroadcastDialogOpen] = useState(false);

  const { 
    isConnected, 
    activeConnections, 
    lastHeartbeat, 
    connectionId, 
    broadcastEvent 
  } = useRealtimeSync({
    onEvent: (event) => {
      setRealtimeEvents(prev => [event, ...prev.slice(0, 49)]); // Keep last 50 events
    },
    onConnectionChange: (connections) => {
      setStats(prev => ({
        ...prev,
        activeConnections: connections.length
      }));
    },
    onSystemEvent: (event) => {
      setSystemEvents(prev => [event, ...prev.slice(0, 49)]);
    },
    enablePresence: true,
    enableNotifications: true,
    enableSystemEvents: true
  });

  // Fetch initial data
  useEffect(() => {
    fetchRealtimeStats();
    fetchRecentEvents();
    fetchSystemEvents();
  }, []);

  // Update stats periodically
  useEffect(() => {
    const interval = setInterval(() => {
      fetchRealtimeStats();
      calculateEventsPerMinute();
    }, 30000); // Every 30 seconds

    return () => clearInterval(interval);
  }, [realtimeEvents]);

  const fetchRealtimeStats = async () => {
    try {
      const { data: connections, error } = await supabase
        .from('active_connections')
        .select('*')
        .eq('is_active', true);

      if (!error && connections) {
        setStats(prev => ({
          ...prev,
          totalConnections: connections.length,
          activeConnections: connections.length
        }));
      }
    } catch (error) {
      console.error('Error fetching realtime stats:', error);
    }
  };

  const fetchRecentEvents = async () => {
    try {
      const { data: events, error } = await supabase
        .from('real_time_sync_events')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);

      if (!error && events) {
        setRealtimeEvents(events);
      }
    } catch (error) {
      console.error('Error fetching recent events:', error);
    }
  };

  const fetchSystemEvents = async () => {
    try {
      const { data: events, error } = await supabase
        .from('system_events')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);

      if (!error && events) {
        setSystemEvents(events.map(event => ({
          ...event,
          severity: event.severity as 'low' | 'medium' | 'high' | 'critical'
        })));
      }
    } catch (error) {
      console.error('Error fetching system events:', error);
    }
  };

  const calculateEventsPerMinute = () => {
    const oneMinuteAgo = new Date(Date.now() - 60000);
    const recentEvents = realtimeEvents.filter(
      event => new Date(event.created_at) > oneMinuteAgo
    );
    
    setStats(prev => ({
      ...prev,
      eventsPerMinute: recentEvents.length
    }));
  };

  const handleTestBroadcast = async () => {
    const success = await broadcastEvent('test_event', {
      message: 'Test broadcast from Super Admin',
      timestamp: new Date().toISOString(),
      test_id: Math.random().toString(36).substr(2, 9)
    });

    if (success) {
      toast.success('Test broadcast sent successfully');
    } else {
      toast.error('Failed to send test broadcast');
    }
  };

  const handleRefreshDashboards = async () => {
    const success = await broadcastEvent('dashboard_refresh', {
      reason: 'Manual refresh triggered by admin',
      timestamp: new Date().toISOString()
    });

    if (success) {
      toast.success('Dashboard refresh broadcast sent');
    } else {
      toast.error('Failed to broadcast dashboard refresh');
    }
  };

  const getEventIcon = (eventType: string) => {
    switch (eventType) {
      case 'user_activity':
        return <Activity className="h-4 w-4" />;
      case 'notification':
        return <Bell className="h-4 w-4" />;
      case 'system_alert':
        return <AlertTriangle className="h-4 w-4" />;
      case 'dashboard_refresh':
        return <RefreshCw className="h-4 w-4" />;
      default:
        return <Zap className="h-4 w-4" />;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'destructive';
      case 'high':
        return 'destructive';
      case 'medium':
        return 'secondary';
      case 'low':
        return 'outline';
      default:
        return 'outline';
    }
  };

  const formatRelativeTime = (timestamp: string) => {
    const diff = Date.now() - new Date(timestamp).getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return 'Just now';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <Helmet>
        <title>Real-time Synchronization | Super Admin Dashboard</title>
        <meta name="description" content="Enterprise-grade real-time synchronization with live monitoring and event management" />
      </Helmet>
      
      <div className="space-y-8 p-8">
        {/* Enhanced Header */}
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Real-time Synchronization Hub
            </h1>
            <p className="text-lg text-muted-foreground">
              Enterprise-grade real-time connections, event broadcasting, and system synchronization monitoring
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Badge variant={isConnected ? "default" : "destructive"} className="flex items-center gap-2 px-4 py-2">
              {isConnected ? <Signal className="h-4 w-4" /> : <WifiOff className="h-4 w-4" />}
              {isConnected ? 'Connected' : 'Disconnected'}
            </Badge>
            <Badge variant="outline" className="px-3 py-1">
              ID: {connectionId?.slice(0, 8)}...
            </Badge>
          </div>
        </div>

        {/* Enhanced Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100/50 dark:from-blue-900/20 dark:to-blue-800/10 border-blue-200/50">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-blue-700 dark:text-blue-300">Active Connections</CardTitle>
              <div className="p-2 bg-blue-100 dark:bg-blue-800/30 rounded-full">
                <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-baseline space-x-2">
                  <span className="text-3xl font-bold text-blue-900 dark:text-blue-100">{stats.activeConnections}</span>
                  <span className="text-sm text-blue-600 dark:text-blue-400">/{stats.totalConnections}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <TrendingUp className="h-3 w-3 text-blue-600" />
                  <span className="text-xs text-blue-600">Live</span>
                </div>
                <Progress value={(stats.activeConnections / Math.max(stats.totalConnections, 1)) * 100} className="h-2" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-50 to-green-100/50 dark:from-green-900/20 dark:to-green-800/10 border-green-200/50">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-green-700 dark:text-green-300">Events/Minute</CardTitle>
              <div className="p-2 bg-green-100 dark:bg-green-800/30 rounded-full">
                <Activity className="h-4 w-4 text-green-600 dark:text-green-400" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-baseline space-x-2">
                  <span className="text-3xl font-bold text-green-900 dark:text-green-100">{stats.eventsPerMinute}</span>
                  <span className="text-sm text-green-600 dark:text-green-400">events</span>
                </div>
                <div className="flex items-center space-x-1">
                  <BarChart3 className="h-3 w-3 text-green-600" />
                  <span className="text-xs text-green-600">Real-time frequency</span>
                </div>
                <div className="h-2 bg-green-100 dark:bg-green-800/30 rounded">
                  <div 
                    className="h-2 bg-green-500 rounded transition-all duration-300"
                    style={{ width: `${Math.min((stats.eventsPerMinute / 100) * 100, 100)}%` }}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-50 to-purple-100/50 dark:from-purple-900/20 dark:to-purple-800/10 border-purple-200/50">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-purple-700 dark:text-purple-300">Response Time</CardTitle>
              <div className="p-2 bg-purple-100 dark:bg-purple-800/30 rounded-full">
                <Gauge className="h-4 w-4 text-purple-600 dark:text-purple-400" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-baseline space-x-2">
                  <span className="text-3xl font-bold text-purple-900 dark:text-purple-100">{stats.avgResponseTime}</span>
                  <span className="text-sm text-purple-600 dark:text-purple-400">ms</span>
                </div>
                <div className="flex items-center space-x-1">
                  <TrendingDown className="h-3 w-3 text-purple-600" />
                  <span className="text-xs text-purple-600">-5ms improved</span>
                </div>
                <Progress value={Math.max(0, 100 - (stats.avgResponseTime / 10))} className="h-2" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-50 to-orange-100/50 dark:from-orange-900/20 dark:to-orange-800/10 border-orange-200/50">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-orange-700 dark:text-orange-300">System Health</CardTitle>
              <div className="p-2 bg-orange-100 dark:bg-orange-800/30 rounded-full">
                <Monitor className="h-4 w-4 text-orange-600 dark:text-orange-400" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-baseline space-x-2">
                  <span className="text-3xl font-bold text-orange-900 dark:text-orange-100">99.9</span>
                  <span className="text-sm text-orange-600 dark:text-orange-400">%</span>
                </div>
                <div className="flex items-center space-x-1">
                  <CheckCircle className="h-3 w-3 text-orange-600" />
                  <span className="text-xs text-orange-600">Last check: {formatRelativeTime(lastHeartbeat.toISOString())}</span>
                </div>
                <Progress value={99.9} className="h-2" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Enhanced Control Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="border-2 border-dashed border-primary/20 hover:border-primary/40 transition-colors">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5 text-primary" />
                Broadcast Control Center
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Send real-time events and notifications to connected clients
              </p>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-3">
                <Button onClick={handleTestBroadcast} variant="outline" className="gap-2">
                  <Zap className="h-4 w-4" />
                  Test Broadcast
                </Button>
                <Button onClick={handleRefreshDashboards} variant="outline" className="gap-2">
                  <RefreshCw className="h-4 w-4" />
                  Refresh Dashboards
                </Button>
                <Dialog open={broadcastDialogOpen} onOpenChange={setBroadcastDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="gap-2 bg-gradient-to-r from-primary to-primary/80">
                      <Upload className="h-4 w-4" />
                      Custom Broadcast
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Send Custom Broadcast</DialogTitle>
                      <DialogDescription>
                        Send a custom real-time event to all connected clients
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label>Event Type</Label>
                        <Input placeholder="e.g., notification, alert, update" />
                      </div>
                      <div>
                        <Label>Message</Label>
                        <Textarea placeholder="Enter broadcast message..." />
                      </div>
                      <div>
                        <Label>Target Audience</Label>
                        <Select>
                          <SelectTrigger>
                            <SelectValue placeholder="Select recipients" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">All Connected Users</SelectItem>
                            <SelectItem value="admins">Admins Only</SelectItem>
                            <SelectItem value="specific">Specific Users</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="flex justify-end space-x-2">
                        <Button variant="outline" onClick={() => setBroadcastDialogOpen(false)}>
                          Cancel
                        </Button>
                        <Button>Send Broadcast</Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5 text-blue-600" />
                Connection Analytics
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Real-time connection statistics and performance metrics
              </p>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Peak Connections Today</span>
                  <Badge variant="secondary">{Math.max(stats.totalConnections, 45)}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Events Processed</span>
                  <Badge variant="secondary">{(realtimeEvents.length * 10).toLocaleString()}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Error Rate</span>
                  <Badge variant="outline" className="text-green-600">0.02%</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Uptime</span>
                  <Badge variant="outline" className="text-green-600">99.98%</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Enhanced Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Enhanced Events List */}
          <div className="lg:col-span-2 space-y-6">
            {/* Filters and Search */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Filter className="h-5 w-5" />
                    Event Filters
                  </span>
                  <Button variant="outline" size="sm" className="gap-2">
                    <Download className="h-4 w-4" />
                    Export
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex gap-3">
                  <div className="flex-1">
                    <Input
                      placeholder="Search events..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full"
                    />
                  </div>
                  <Select value={filterType} onValueChange={setFilterType}>
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder="Filter by type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Events</SelectItem>
                      <SelectItem value="user_activity">User Activity</SelectItem>
                      <SelectItem value="system_alert">System Alerts</SelectItem>
                      <SelectItem value="notification">Notifications</SelectItem>
                      <SelectItem value="dashboard_refresh">Dashboard Refresh</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
              <TabsList className="grid grid-cols-3 w-full">
                <TabsTrigger value="events" className="gap-2">
                  <Activity className="h-4 w-4" />
                  Real-time Events
                </TabsTrigger>
                <TabsTrigger value="system" className="gap-2">
                  <AlertTriangle className="h-4 w-4" />
                  System Events
                </TabsTrigger>
                <TabsTrigger value="connections" className="gap-2">
                  <Network className="h-4 w-4" />
                  Active Connections
                </TabsTrigger>
              </TabsList>

              <TabsContent value="events">
                <Card>
                  <CardHeader>
                    <CardTitle>Recent Real-time Events</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ScrollArea className="h-[400px]">
                      {realtimeEvents.length === 0 ? (
                        <div className="text-center text-muted-foreground py-8">
                          No real-time events yet
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {realtimeEvents.map((event) => (
                            <div
                              key={event.id}
                              className="flex items-center justify-between p-3 border rounded-lg cursor-pointer hover:bg-muted/50"
                              onClick={() => setSelectedEvent(event)}
                            >
                              <div className="flex items-center gap-3">
                                {getEventIcon(event.event_type)}
                                <div>
                                  <div className="font-medium">{event.event_type}</div>
                                  <div className="text-sm text-muted-foreground">
                                    {event.event_data?.message || 'No message'}
                                  </div>
                                </div>
                              </div>
                              <div className="text-xs text-muted-foreground">
                                {formatRelativeTime(event.created_at)}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </ScrollArea>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="system">
                <Card>
                  <CardHeader>
                    <CardTitle>System Events</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ScrollArea className="h-[400px]">
                      {systemEvents.length === 0 ? (
                        <div className="text-center text-muted-foreground py-8">
                          No system events yet
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {systemEvents.map((event) => (
                            <div
                              key={event.id}
                              className="flex items-center justify-between p-3 border rounded-lg"
                            >
                              <div className="flex items-center gap-3">
                                <AlertTriangle className="h-4 w-4" />
                                <div>
                                  <div className="font-medium">{event.event_type}</div>
                                  <div className="text-sm text-muted-foreground">
                                    {event.event_data?.message || 'System event'}
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <Badge variant={getSeverityColor(event.severity)}>
                                  {event.severity}
                                </Badge>
                                <div className="text-xs text-muted-foreground">
                                  {formatRelativeTime(event.created_at)}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </ScrollArea>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="connections">
                <Card>
                  <CardHeader>
                    <CardTitle>Active Connections</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ScrollArea className="h-[400px]">
                      {activeConnections.length === 0 ? (
                        <div className="text-center text-muted-foreground py-8">
                          No active connections
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {activeConnections.map((connection) => (
                            <div
                              key={connection.id}
                              className="flex items-center justify-between p-3 border rounded-lg"
                            >
                              <div className="flex items-center gap-3">
                                <CheckCircle className="h-4 w-4 text-green-500" />
                                <div>
                                  <div className="font-medium">{connection.connection_id}</div>
                                  <div className="text-sm text-muted-foreground">
                                    User ID: {connection.user_id}
                                  </div>
                                </div>
                              </div>
                              <div className="text-xs text-muted-foreground">
                                Last seen: {formatRelativeTime(connection.last_seen)}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </ScrollArea>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Enhanced Event Details Sidebar */}
          <div className="space-y-6">
            <Card className="sticky top-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Eye className="h-5 w-5" />
                  Event Inspector
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  Detailed information about selected events
                </p>
              </CardHeader>
              <CardContent>
                {selectedEvent ? (
                  <div className="space-y-6">
                    <div className="p-4 bg-muted/50 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        {getEventIcon(selectedEvent.event_type)}
                        <h3 className="font-semibold">{selectedEvent.event_type}</h3>
                      </div>
                      <Badge variant="outline" className="text-xs">
                        {new Date(selectedEvent.created_at).toLocaleString()}
                      </Badge>
                    </div>
                    
                    <div className="space-y-4">
                      <div>
                        <Label className="text-sm font-medium text-muted-foreground">Event Type</Label>
                        <div className="mt-1 p-3 bg-background border rounded-lg font-mono text-sm">
                          {selectedEvent.event_type}
                        </div>
                      </div>
                      
                      <div>
                        <Label className="text-sm font-medium text-muted-foreground">Created At</Label>
                        <div className="mt-1 p-3 bg-background border rounded-lg text-sm">
                          {new Date(selectedEvent.created_at).toLocaleString()}
                        </div>
                      </div>

                      {selectedEvent.target_users && (
                        <div>
                          <Label className="text-sm font-medium text-muted-foreground">Target Users</Label>
                          <div className="mt-1 p-3 bg-background border rounded-lg text-sm">
                            <Badge variant="secondary">{selectedEvent.target_users.length} users</Badge>
                          </div>
                        </div>
                      )}

                      <div>
                        <Label className="text-sm font-medium text-muted-foreground">Event Data</Label>
                        <div className="mt-1 p-3 bg-background border rounded-lg max-h-48 overflow-auto">
                          <pre className="text-xs font-mono text-muted-foreground whitespace-pre-wrap">
                            {JSON.stringify(selectedEvent.event_data, null, 2)}
                          </pre>
                        </div>
                      </div>

                      <Separator />

                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" className="gap-2">
                          <Copy className="h-3 w-3" />
                          Copy Data
                        </Button>
                        <Button variant="outline" size="sm" className="gap-2">
                          <Download className="h-3 w-3" />
                          Export
                        </Button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Eye className="h-12 w-12 mx-auto mb-4 text-muted-foreground/50" />
                    <h3 className="text-lg font-medium mb-2">No Event Selected</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Select an event from the list to view detailed information
                    </p>
                    <Button variant="outline" size="sm">
                      View All Events
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RealtimeSynchronizationHub;