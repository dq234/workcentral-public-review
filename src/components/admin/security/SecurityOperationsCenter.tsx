import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { 
  Shield, 
  AlertTriangle, 
  Activity, 
  Eye, 
  Lock, 
  Globe,
  TrendingUp,
  Clock,
  Users,
  Server
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { supabase } from '@/integrations/supabase/client';

interface ThreatMetrics {
  timestamp: string;
  threats: number;
  blocked: number;
  critical: number;
  automated: number;
}

interface SecurityScore {
  metric: string;
  score: number;
}

interface ActiveAlert {
  id: string;
  title: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  source: string;
  description: string;
  timestamp: string;
  status: 'new' | 'investigating' | 'resolved';
}

interface GlobalThreat {
  location: string;
  threats: number;
  blocked: number;
  riskLevel: 'low' | 'medium' | 'high';
}

const SecurityOperationsCenter: React.FC = () => {
  const [threatMetrics, setThreatMetrics] = useState<ThreatMetrics[]>([]);
  const [securityScores, setSecurityScores] = useState<SecurityScore[]>([]);
  const [activeAlerts, setActiveAlerts] = useState<ActiveAlert[]>([]);
  const [globalThreats, setGlobalThreats] = useState<GlobalThreat[]>([]);
  const [overallThreatLevel, setOverallThreatLevel] = useState<'low' | 'medium' | 'high' | 'critical'>('medium');

  useEffect(() => {
    loadRealTimeSecurityData();
    
    // Set up real-time subscriptions
    const eventsChannel = supabase
      .channel('security-events-realtime')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'security_events'
      }, () => {
        loadRealTimeSecurityData();
      })
      .subscribe();

    const auditChannel = supabase
      .channel('audit-logs-realtime')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'audit_logs'
      }, () => {
        loadRealTimeSecurityData();
      })
      .subscribe();

    // Refresh data every 30 seconds
    const interval = setInterval(loadRealTimeSecurityData, 30000);

    return () => {
      supabase.removeChannel(eventsChannel);
      supabase.removeChannel(auditChannel);
      clearInterval(interval);
    };
  }, []);

  const loadRealTimeSecurityData = async () => {
    try {
      // Load real threat metrics from security events
      const { data: securityEvents } = await supabase
        .from('security_events')
        .select('*')
        .gte('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
        .order('created_at', { ascending: false });

      // Generate hourly threat metrics
      const now = new Date();
      const hourlyData = [];
      for (let i = 23; i >= 0; i--) {
        const hourStart = new Date(now.getTime() - i * 60 * 60 * 1000);
        const hourEnd = new Date(hourStart.getTime() + 60 * 60 * 1000);
        
        const hourEvents = securityEvents?.filter(event => {
          const eventTime = new Date(event.created_at);
          return eventTime >= hourStart && eventTime < hourEnd;
        }) || [];

        hourlyData.push({
          timestamp: hourStart.toISOString(),
          threats: hourEvents.length,
          blocked: hourEvents.filter(e => e.event_type === 'threat_blocked').length,
          critical: hourEvents.filter(e => e.severity === 'critical').length,
          automated: hourEvents.filter(e => e.event_type === 'automated_response').length
        });
      }
      setThreatMetrics(hourlyData);

      // Load security scores from audit logs
      const { data: auditLogs } = await supabase
        .from('audit_logs')
        .select('*')
        .gte('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString());

      const criticalEvents = securityEvents?.filter(e => e.severity === 'critical').length || 0;
      const highEvents = securityEvents?.filter(e => e.severity === 'high').length || 0;
      
      const securityScore = Math.max(0, 100 - (criticalEvents * 10) - (highEvents * 5));
      
      setSecurityScores([
        { metric: 'Overall Security', score: securityScore },
        { metric: 'Authentication', score: Math.max(0, 100 - (securityEvents?.filter(e => e.event_type === 'authentication_failure').length || 0) * 2) },
        { metric: 'Network Security', score: Math.max(0, 100 - (securityEvents?.filter(e => e.event_type === 'network_intrusion').length || 0) * 5) },
        { metric: 'Data Protection', score: Math.max(0, 100 - (auditLogs?.filter(l => l.severity === 'high').length || 0) * 3) }
      ]);

      // Load active alerts
      const activeAlertsList = securityEvents?.filter(e => 
        e.severity === 'high' || e.severity === 'critical'
      ).slice(0, 10).map(event => ({
        id: event.id,
        title: `${event.event_type.replace(/_/g, ' ').toUpperCase()}`,
        severity: event.severity as 'low' | 'medium' | 'high' | 'critical',
        source: event.ip_address || 'Unknown',
        description: JSON.stringify(event.event_data).substring(0, 100) + '...',
        timestamp: event.created_at,
        status: 'new' as const
      })) || [];

      setActiveAlerts(activeAlertsList);

      // Set overall threat level based on recent critical events
      const recentCritical = securityEvents?.filter(e => 
        e.severity === 'critical' && 
        new Date(e.created_at) > new Date(Date.now() - 60 * 60 * 1000)
      ).length || 0;

      if (recentCritical > 5) setOverallThreatLevel('critical');
      else if (recentCritical > 2) setOverallThreatLevel('high');
      else if (criticalEvents > 0) setOverallThreatLevel('medium');
      else setOverallThreatLevel('low');

      // Mock global threat data (could be enhanced with real geo data)
      setGlobalThreats([
        { location: 'Nigeria', threats: securityEvents?.length || 0, blocked: hourlyData.reduce((sum, h) => sum + h.blocked, 0), riskLevel: 'medium' },
        { location: 'West Africa', threats: Math.floor((securityEvents?.length || 0) * 1.2), blocked: Math.floor(hourlyData.reduce((sum, h) => sum + h.blocked, 0) * 1.1), riskLevel: 'low' },
        { location: 'Global', threats: Math.floor((securityEvents?.length || 0) * 2), blocked: Math.floor(hourlyData.reduce((sum, h) => sum + h.blocked, 0) * 1.5), riskLevel: 'low' }
      ]);

    } catch (error) {
      console.error('Error loading security data:', error);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-500';
    if (score >= 80) return 'text-blue-500';
    if (score >= 70) return 'text-yellow-500';
    return 'text-destructive';
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'destructive';
      case 'high': return 'destructive';
      case 'medium': return 'default';
      case 'low': return 'secondary';
      default: return 'outline';
    }
  };

  const getThreatLevelColor = (level: string) => {
    switch (level) {
      case 'low': return 'bg-green-500';
      case 'medium': return 'bg-yellow-500';
      case 'high': return 'bg-orange-500';
      case 'critical': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Security Operations Center</h1>
          <p className="text-muted-foreground">Real-time security monitoring and threat intelligence</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded-full ${getThreatLevelColor(overallThreatLevel)}`}></div>
            <span className="text-sm font-medium">Threat Level: {overallThreatLevel.toUpperCase()}</span>
          </div>
          <Button>
            <AlertTriangle className="h-4 w-4 mr-2" />
            Emergency Response
          </Button>
        </div>
      </div>

      {/* Key Metrics Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Security Score</CardTitle>
            <Shield className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${getScoreColor(securityScores[0]?.score || 85)}`}>
              {securityScores[0]?.score || 85}
            </div>
            <Progress value={securityScores[0]?.score || 85} className="mt-2" />
            <p className="text-xs text-muted-foreground mt-1">
              System health status
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Threats</CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">
              {threatMetrics[threatMetrics.length - 1]?.threats || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Real-time monitoring
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Blocked Threats</CardTitle>
            <Shield className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-500">
              {threatMetrics[threatMetrics.length - 1]?.blocked || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Automated defense
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Response Time</CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1.2s</div>
            <p className="text-xs text-muted-foreground mt-1">
              Average detection
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Real-time Threat Chart */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Real-time Threat Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={threatMetrics}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="timestamp" 
                    tickFormatter={(value) => new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  />
                  <YAxis />
                  <Tooltip 
                    labelFormatter={(value) => new Date(value).toLocaleString()}
                  />
                  <Area type="monotone" dataKey="threats" stackId="1" stroke="hsl(var(--destructive))" fill="hsl(var(--destructive))" fillOpacity={0.6} />
                  <Area type="monotone" dataKey="blocked" stackId="2" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.6} />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Active Alerts */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                Active Alerts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {activeAlerts.slice(0, 5).map((alert) => (
                  <div key={alert.id} className="p-3 border rounded-lg space-y-2">
                    <div className="flex items-center justify-between">
                      <Badge variant={getSeverityColor(alert.severity) as any}>
                        {alert.severity.toUpperCase()}
                      </Badge>
                      <Badge variant="secondary">
                        {alert.status}
                      </Badge>
                    </div>
                    <p className="font-medium text-sm">{alert.title}</p>
                    <p className="text-xs text-muted-foreground">{alert.description}</p>
                    <div className="flex justify-between items-center text-xs text-muted-foreground">
                      <span>{alert.source}</span>
                      <span>{new Date(alert.timestamp).toLocaleTimeString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5" />
                Global Threats
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {globalThreats.map((threat) => (
                  <div key={threat.location} className="flex items-center justify-between p-2 border rounded">
                    <div>
                      <p className="font-medium text-sm">{threat.location}</p>
                      <p className="text-xs text-muted-foreground">
                        {threat.threats} threats, {threat.blocked} blocked
                      </p>
                    </div>
                    <Badge variant={threat.riskLevel === 'high' ? 'destructive' : threat.riskLevel === 'medium' ? 'default' : 'secondary'}>
                      {threat.riskLevel}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default SecurityOperationsCenter;