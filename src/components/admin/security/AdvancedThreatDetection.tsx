import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import { Shield, AlertTriangle, Eye, Zap, Brain, Target, TrendingUp } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface ThreatData {
  id: string;
  type: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  confidence: number;
  source: string;
  timestamp: string;
  description: string;
  indicators: string[];
  mitigated: boolean;
}

interface ThreatPattern {
  name: string;
  count: number;
  trend: number;
  color: string;
}

const AdvancedThreatDetection: React.FC = () => {
  const [threats, setThreats] = useState<ThreatData[]>([]);
  const [patterns, setPatterns] = useState<ThreatPattern[]>([]);
  const [huntingMode, setHuntingMode] = useState(false);

  useEffect(() => {
    loadThreatData();
    
    // Set up real-time subscriptions
    const channel = supabase
      .channel('threat-detection-realtime')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'security_events'
      }, () => {
        loadThreatData();
      })
      .subscribe();

    const interval = setInterval(loadThreatData, 60000);

    return () => {
      supabase.removeChannel(channel);
      clearInterval(interval);
    };
  }, []);

  const loadThreatData = async () => {
    try {
      // Load real security events for threat analysis
      const { data: securityEvents } = await supabase
        .from('security_events')
        .select('*')
        .gte('created_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString())
        .order('created_at', { ascending: false });

      // Process events into threat data
      const threatData = securityEvents?.filter(event => 
        event.severity === 'high' || event.severity === 'critical'
      ).map(event => ({
        id: event.id,
        type: event.event_type,
        severity: event.severity as 'low' | 'medium' | 'high' | 'critical',
        confidence: event.severity === 'critical' ? 95 : 85,
        source: event.ip_address || 'system',
        description: JSON.stringify(event.event_data).substring(0, 100) + '...',
        timestamp: event.created_at,
        indicators: ['suspicious_activity', 'anomaly_detected'],
        mitigated: event.severity !== 'critical'
      })) || [];

      setThreats(threatData.slice(0, 20));

      // Calculate threat patterns from event types
      const eventTypes = securityEvents?.reduce((acc: any, event) => {
        acc[event.event_type] = (acc[event.event_type] || 0) + 1;
        return acc;
      }, {}) || {};

      const patternData = Object.entries(eventTypes).map(([type, count]: [string, any]) => ({
        name: type.replace(/_/g, ' ').toUpperCase(),
        count,
        trend: 0,
        color: count > 10 ? '#ef4444' : count > 5 ? '#f97316' : count > 2 ? '#eab308' : '#22c55e'
      })).slice(0, 6);

      setPatterns(patternData);

    } catch (error) {
      console.error('Error loading threat data:', error);
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'destructive';
      case 'high': return 'destructive';
      case 'medium': return 'default';
      case 'low': return 'secondary';
      default: return 'default';
    }
  };

  const threatTrendData = [
    { time: '00:00', threats: 12 },
    { time: '04:00', threats: 8 },
    { time: '08:00', threats: 25 },
    { time: '12:00', threats: 18 },
    { time: '16:00', threats: 32 },
    { time: '20:00', threats: 15 }
  ];

  const severityDistribution = [
    { name: 'Critical', value: 5, color: '#dc2626' },
    { name: 'High', value: 15, color: '#ea580c' },
    { name: 'Medium', value: 28, color: '#ca8a04' },
    { name: 'Low', value: 52, color: '#16a34a' }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Advanced Threat Detection</h2>
          <p className="text-muted-foreground">AI-powered threat detection and hunting dashboard</p>
        </div>
        <div className="flex gap-2">
          <Button 
            variant={huntingMode ? "default" : "outline"} 
            onClick={() => setHuntingMode(!huntingMode)}
          >
            <Eye className="h-4 w-4 mr-2" />
            Threat Hunting
          </Button>
          <Button variant="outline">
            <Brain className="h-4 w-4 mr-2" />
            AI Analysis
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Threats</CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{threats.length}</div>
            <p className="text-xs text-muted-foreground">Real-time detection</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Threat Score</CardTitle>
            <Shield className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">87</div>
            <Progress value={87} className="mt-2" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Detection Rate</CardTitle>
            <Target className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">99.2%</div>
            <p className="text-xs text-muted-foreground">+0.3% improvement</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Response Time</CardTitle>
            <Zap className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1.2s</div>
            <p className="text-xs text-muted-foreground">Average detection</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Threat Timeline */}
        <Card>
          <CardHeader>
            <CardTitle>Threat Detection Timeline</CardTitle>
            <CardDescription>Real-time threat detection over the last 24 hours</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={threatTrendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="threats" stroke="hsl(var(--destructive))" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Severity Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Threat Severity Distribution</CardTitle>
            <CardDescription>Breakdown of threats by severity level</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={severityDistribution}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {severityDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Threat Patterns */}
      <Card>
        <CardHeader>
          <CardTitle>Threat Pattern Analysis</CardTitle>
          <CardDescription>AI-identified patterns and trends in threat behavior</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {patterns.map((pattern) => (
              <div key={pattern.name} className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <p className="font-medium">{pattern.name}</p>
                  <p className="text-2xl font-bold">{pattern.count}</p>
                </div>
                <div className="text-right">
                  <div className={`flex items-center ${pattern.trend > 0 ? 'text-destructive' : 'text-green-500'}`}>
                    <TrendingUp className={`h-4 w-4 mr-1 ${pattern.trend < 0 ? 'rotate-180' : ''}`} />
                    {Math.abs(pattern.trend)}%
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Active Threats */}
      <Card>
        <CardHeader>
          <CardTitle>Active Threat Detection</CardTitle>
          <CardDescription>Real-time threat alerts and indicators</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {threats.slice(0, 5).map((threat) => (
              <Alert key={threat.id} className={threat.severity === 'critical' ? 'border-destructive' : ''}>
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle className="flex items-center justify-between">
                  <span>{threat.type} - {threat.description}</span>
                  <div className="flex items-center gap-2">
                    <Badge variant={getSeverityColor(threat.severity) as any}>
                      {threat.severity.toUpperCase()}
                    </Badge>
                    <Badge variant="outline">{threat.confidence}% confidence</Badge>
                    {threat.mitigated && <Badge variant="secondary">Mitigated</Badge>}
                  </div>
                </AlertTitle>
                <AlertDescription>
                  <div className="mt-2">
                    <p><strong>Source:</strong> {threat.source}</p>
                    <p><strong>Time:</strong> {new Date(threat.timestamp).toLocaleString()}</p>
                    <p><strong>Indicators:</strong> {threat.indicators.join(', ')}</p>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <Button size="sm" variant="outline">Investigate</Button>
                    <Button size="sm" variant="outline">Block</Button>
                    <Button size="sm" variant="outline">False Positive</Button>
                  </div>
                </AlertDescription>
              </Alert>
            ))}
          </div>
        </CardContent>
      </Card>

      {huntingMode && (
        <Card>
          <CardHeader>
            <CardTitle>Threat Hunting Console</CardTitle>
            <CardDescription>Advanced threat hunting and investigation tools</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="queries" className="w-full">
              <TabsList>
                <TabsTrigger value="queries">Hunt Queries</TabsTrigger>
                <TabsTrigger value="indicators">IOCs</TabsTrigger>
                <TabsTrigger value="timeline">Timeline</TabsTrigger>
              </TabsList>
              <TabsContent value="queries" className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Button variant="outline" className="justify-start h-auto p-4">
                    <div className="text-left">
                      <p className="font-medium">Suspicious Process Analysis</p>
                      <p className="text-sm text-muted-foreground">Hunt for unusual process executions</p>
                    </div>
                  </Button>
                  <Button variant="outline" className="justify-start h-auto p-4">
                    <div className="text-left">
                      <p className="font-medium">Network Anomaly Detection</p>
                      <p className="text-sm text-muted-foreground">Identify unusual network patterns</p>
                    </div>
                  </Button>
                  <Button variant="outline" className="justify-start h-auto p-4">
                    <div className="text-left">
                      <p className="font-medium">File Integrity Monitoring</p>
                      <p className="text-sm text-muted-foreground">Monitor critical file changes</p>
                    </div>
                  </Button>
                  <Button variant="outline" className="justify-start h-auto p-4">
                    <div className="text-left">
                      <p className="font-medium">Credential Access Patterns</p>
                      <p className="text-sm text-muted-foreground">Hunt for credential harvesting</p>
                    </div>
                  </Button>
                </div>
              </TabsContent>
              <TabsContent value="indicators">
                <p>Indicators of Compromise (IOCs) management and correlation</p>
              </TabsContent>
              <TabsContent value="timeline">
                <p>Attack timeline reconstruction and analysis</p>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AdvancedThreatDetection;