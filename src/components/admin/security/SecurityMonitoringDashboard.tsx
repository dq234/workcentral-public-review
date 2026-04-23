import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Shield, 
  AlertTriangle, 
  Activity, 
  Eye, 
  Lock, 
  RefreshCw,
  Settings,
  Users,
  Globe
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { supabase } from '@/integrations/supabase/client';

interface SecurityAlert {
  id: string;
  type: string;
  message: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  timestamp: string;
  source: string;
}

interface SecurityMetrics {
  failedLogins: number;
  suspiciousActivity: number;
  blockedIPs: number;
  activeThreats: number;
}

const SecurityMonitoringDashboard: React.FC = () => {
  const [alerts, setAlerts] = useState<SecurityAlert[]>([]);
  const [metrics, setMetrics] = useState<SecurityMetrics>({
    failedLogins: 0,
    suspiciousActivity: 0,
    blockedIPs: 0,
    activeThreats: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSecurityData();
    
    // Set up real-time subscriptions
    const eventsChannel = supabase
      .channel('security-monitoring-events')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'security_events'
      }, () => {
        loadSecurityData();
      })
      .subscribe();

    const sessionsChannel = supabase
      .channel('user-sessions-monitoring')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'user_sessions'
      }, () => {
        loadSecurityData();
      })
      .subscribe();
    
    const interval = setInterval(loadSecurityData, 30000);
    
    return () => {
      supabase.removeChannel(eventsChannel);
      supabase.removeChannel(sessionsChannel);
      clearInterval(interval);
    };
  }, []);

  const loadSecurityData = async () => {
    try {
      setLoading(true);
      
      const { data: securityEvents } = await supabase
        .from('security_events')
        .select('*')
        .gte('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
        .order('created_at', { ascending: false });

      const { data: activeSessions } = await supabase
        .from('user_sessions')
        .select('*')
        .eq('is_active', true);

      const failedLogins = securityEvents?.filter(e => e.event_type === 'authentication_failure').length || 0;
      const suspiciousActivity = securityEvents?.filter(e => 
        e.severity === 'high' || e.severity === 'critical'
      ).length || 0;
      const blockedIPs = securityEvents?.filter(e => e.event_type === 'ip_blocked').length || 0;
      const activeThreats = securityEvents?.filter(e => 
        e.severity === 'critical' && 
        new Date(e.created_at) > new Date(Date.now() - 60 * 60 * 1000)
      ).length || 0;

      setMetrics({
        failedLogins,
        suspiciousActivity,
        blockedIPs,
        activeThreats
      });

      const alertsData = securityEvents?.slice(0, 10).map(event => ({
        id: event.id,
        type: event.event_type,
        message: `${event.event_type.replace(/_/g, ' ').toUpperCase()}: ${JSON.stringify(event.event_data).substring(0, 50)}...`,
        severity: event.severity as 'low' | 'medium' | 'high' | 'critical',
        timestamp: event.created_at,
        source: event.ip_address || event.user_agent || 'System'
      })) || [];
      
      setAlerts(alertsData);
      setLoading(false);
    } catch (error) {
      console.error('Error loading security data:', error);
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Security Monitoring</h2>
          <p className="text-muted-foreground">Real-time security dashboard with live threat monitoring</p>
        </div>
        <Button onClick={loadSecurityData} disabled={loading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Failed Logins</CardTitle>
            <Shield className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{metrics.failedLogins}</div>
            <p className="text-xs text-muted-foreground">Last 24 hours</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Suspicious Activity</CardTitle>
            <AlertTriangle className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.suspiciousActivity}</div>
            <p className="text-xs text-muted-foreground">Active investigations</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Blocked IPs</CardTitle>
            <Lock className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-500">{metrics.blockedIPs}</div>
            <p className="text-xs text-muted-foreground">Automated blocking</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Threats</CardTitle>
            <Activity className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{metrics.activeThreats}</div>
            <p className="text-xs text-muted-foreground">Immediate attention</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Security Alerts</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {alerts.slice(0, 8).map((alert) => (
              <div key={alert.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <AlertTriangle className="h-4 w-4 text-destructive" />
                  <div>
                    <p className="font-medium">{alert.message}</p>
                    <p className="text-sm text-muted-foreground">{alert.source} • {new Date(alert.timestamp).toLocaleString()}</p>
                  </div>
                </div>
                <Badge variant={alert.severity === 'critical' ? 'destructive' : 'secondary'}>
                  {alert.severity.toUpperCase()}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SecurityMonitoringDashboard;