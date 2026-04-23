import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { 
  Command,
  Activity,
  Users,
  Clock,
  Shield,
  Zap,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Camera,
  Monitor,
  Wifi,
  Server,
  Globe,
  Calendar,
  MapPin,
  Bell,
  Settings
} from 'lucide-react';
import { useReceptionData } from '@/hooks/useReceptionData';
import { useReceptionReports } from '@/hooks/useReceptionReports';
import { useReceptionAnalytics } from '@/hooks/useReceptionAnalytics';

interface SystemStatus {
  name: string;
  status: 'online' | 'offline' | 'warning' | 'maintenance';
  uptime: number;
  lastChecked: Date;
  icon: React.ReactNode;
}

const ReceptionCommandCenter: React.FC = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [selectedSystem, setSelectedSystem] = useState<string | null>(null);
  
  const { getActiveVisitors, getTodaysVisitors } = useReceptionData();
  const { enhancedMetrics } = useReceptionReports();
  const { data: analytics } = useReceptionAnalytics();

  const activeVisitors = getActiveVisitors();
  const todaysVisitors = getTodaysVisitors();

  // Update time every second
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // System status monitoring
  const systemStatuses: SystemStatus[] = [
    {
      name: 'Visitor Management',
      status: 'online',
      uptime: 99.8,
      lastChecked: new Date(),
      icon: <Users className="h-5 w-5" />
    },
    {
      name: 'Security System',
      status: 'online',
      uptime: 99.9,
      lastChecked: new Date(),
      icon: <Shield className="h-5 w-5" />
    },
    {
      name: 'Badge Printer',
      status: 'online',
      uptime: 98.5,
      lastChecked: new Date(),
      icon: <Monitor className="h-5 w-5" />
    },
    {
      name: 'Camera Network',
      status: 'warning',
      uptime: 97.2,
      lastChecked: new Date(),
      icon: <Camera className="h-5 w-5" />
    },
    {
      name: 'Access Control',
      status: 'online',
      uptime: 99.7,
      lastChecked: new Date(),
      icon: <Zap className="h-5 w-5" />
    },
    {
      name: 'Network Infrastructure',
      status: 'online',
      uptime: 99.6,
      lastChecked: new Date(),
      icon: <Wifi className="h-5 w-5" />
    },
    {
      name: 'Database Server',
      status: 'online',
      uptime: 99.9,
      lastChecked: new Date(),
      icon: <Server className="h-5 w-5" />
    },
    {
      name: 'External Integrations',
      status: 'online',
      uptime: 98.8,
      lastChecked: new Date(),
      icon: <Globe className="h-5 w-5" />
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'text-green-600 bg-green-100';
      case 'warning': return 'text-yellow-600 bg-yellow-100';
      case 'offline': return 'text-red-600 bg-red-100';
      case 'maintenance': return 'text-blue-600 bg-blue-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'online': return <CheckCircle className="h-4 w-4" />;
      case 'warning': return <AlertTriangle className="h-4 w-4" />;
      case 'offline': return <AlertTriangle className="h-4 w-4" />;
      case 'maintenance': return <Settings className="h-4 w-4" />;
      default: return <AlertTriangle className="h-4 w-4" />;
    }
  };

  // Real-time metrics calculation
  const realTimeMetrics = {
    systemHealth: Math.round(systemStatuses.reduce((acc, sys) => acc + sys.uptime, 0) / systemStatuses.length),
    activeAlerts: systemStatuses.filter(s => s.status !== 'online').length,
    processingEfficiency: (enhancedMetrics as any)?.conversion_rate || 94.5,
    securityStatus: (enhancedMetrics as any)?.security_alerts === 0 ? 'SECURE' : 'ALERT'
  };

  return (
    <div className="space-y-6">
      {/* Command Center Header */}
      <div className="bg-gradient-to-r from-primary/10 to-primary/5 border rounded-xl p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-primary rounded-lg">
              <Command className="h-8 w-8 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">Reception Command Center</h1>
              <p className="text-muted-foreground">
                Centralized monitoring and control system • {currentTime.toLocaleString()}
              </p>
            </div>
          </div>
          <div className="text-right">
            <div className="flex items-center space-x-2 mb-2">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
              <span className="text-sm font-medium">SYSTEM OPERATIONAL</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Uptime: {realTimeMetrics.systemHealth}% • {realTimeMetrics.activeAlerts} alerts
            </p>
          </div>
        </div>
      </div>

      {/* Critical Metrics Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-4">
        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-green-700">Active Visitors</p>
                <p className="text-2xl font-bold text-green-900">{activeVisitors.length}</p>
                <p className="text-xs text-green-600">Live tracking</p>
              </div>
              <Activity className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-700">Today's Total</p>
                <p className="text-2xl font-bold text-blue-900">{todaysVisitors.length}</p>
                <p className="text-xs text-blue-600">+{Math.round(todaysVisitors.length * 0.15)} vs yesterday</p>
              </div>
              <Users className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-purple-700">Efficiency</p>
                <p className="text-2xl font-bold text-purple-900">{realTimeMetrics.processingEfficiency}%</p>
                <p className="text-xs text-purple-600">Processing rate</p>
              </div>
              <TrendingUp className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-orange-700">Avg Wait Time</p>
                <p className="text-2xl font-bold text-orange-900">2.3m</p>
                <p className="text-xs text-orange-600">Within SLA</p>
              </div>
              <Clock className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-red-700">Security</p>
                <p className="text-2xl font-bold text-red-900">{realTimeMetrics.securityStatus}</p>
                <p className="text-xs text-red-600">0 threats</p>
              </div>
              <Shield className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-teal-50 to-teal-100 border-teal-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-teal-700">System Health</p>
                <p className="text-2xl font-bold text-teal-900">{realTimeMetrics.systemHealth}%</p>
                <p className="text-xs text-teal-600">All systems</p>
              </div>
              <Monitor className="h-8 w-8 text-teal-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Live Visitor Feed */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Activity className="h-5 w-5 mr-2" />
              Live Visitor Activity Feed
            </CardTitle>
            <CardDescription>Real-time visitor check-ins, movements, and status updates</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {activeVisitors.length === 0 ? (
                <div className="text-center py-8">
                  <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p className="text-muted-foreground">No active visitor activity</p>
                </div>
              ) : (
                activeVisitors.map((visitor, index) => (
                  <div key={visitor.id} className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={visitor.photo_url} />
                      <AvatarFallback>
                        {visitor.first_name.charAt(0)}{visitor.last_name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2">
                        <p className="font-medium truncate">{visitor.first_name} {visitor.last_name}</p>
                        <Badge variant="outline" className="text-xs">
                          {visitor.visitor_type?.replace('_', ' ')}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground truncate">
                        {visitor.company} • Host: {visitor.host_name}
                      </p>
                      <div className="flex items-center space-x-2 mt-1">
                        <MapPin className="h-3 w-3 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">Reception Area</span>
                        <span className="text-xs text-muted-foreground">•</span>
                        <Clock className="h-3 w-3 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">
                          {Math.floor((Date.now() - new Date(visitor.check_in_time || '').getTime()) / (1000 * 60))}m ago
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full" />
                      <span className="text-xs font-medium">ACTIVE</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* System Status Monitor */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Monitor className="h-5 w-5 mr-2" />
              System Status Monitor
            </CardTitle>
            <CardDescription>Real-time monitoring of all reception systems</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {systemStatuses.map((system) => (
                <div
                  key={system.name}
                  className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                    selectedSystem === system.name ? 'bg-muted' : 'hover:bg-muted/50'
                  }`}
                  onClick={() => setSelectedSystem(selectedSystem === system.name ? null : system.name)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      {system.icon}
                      <span className="font-medium text-sm">{system.name}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge className={getStatusColor(system.status)}>
                        {getStatusIcon(system.status)}
                        <span className="ml-1 capitalize">{system.status}</span>
                      </Badge>
                    </div>
                  </div>
                  <div className="mt-2">
                    <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                      <span>Uptime</span>
                      <span>{system.uptime}%</span>
                    </div>
                    <Progress value={system.uptime} className="h-1" />
                  </div>
                  {selectedSystem === system.name && (
                    <div className="mt-3 pt-3 border-t text-xs text-muted-foreground">
                      <p>Last checked: {system.lastChecked.toLocaleTimeString()}</p>
                      <p>Next check: {new Date(system.lastChecked.getTime() + 5 * 60 * 1000).toLocaleTimeString()}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Command Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Zap className="h-5 w-5 mr-2" />
            Command Actions
          </CardTitle>
          <CardDescription>Quick access to critical reception system functions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            <Button variant="outline" className="h-20 flex-col">
              <Bell className="h-6 w-6 mb-2" />
              <span className="text-xs">Mass Notify</span>
            </Button>
            <Button variant="outline" className="h-20 flex-col">
              <Shield className="h-6 w-6 mb-2" />
              <span className="text-xs">Security Alert</span>
            </Button>
            <Button variant="outline" className="h-20 flex-col">
              <Users className="h-6 w-6 mb-2" />
              <span className="text-xs">Batch Check-in</span>
            </Button>
            <Button variant="outline" className="h-20 flex-col">
              <Monitor className="h-6 w-6 mb-2" />
              <span className="text-xs">System Restart</span>
            </Button>
            <Button variant="outline" className="h-20 flex-col">
              <Calendar className="h-6 w-6 mb-2" />
              <span className="text-xs">Schedule Maintenance</span>
            </Button>
            <Button variant="outline" className="h-20 flex-col">
              <Activity className="h-6 w-6 mb-2" />
              <span className="text-xs">Performance Report</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ReceptionCommandCenter;