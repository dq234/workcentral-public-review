import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { TrendingUp, TrendingDown, Target, Activity, Shield, Users, Clock, AlertTriangle, CheckCircle, BarChart3, Download, Calendar, Filter } from 'lucide-react';

interface KPIMetric {
  name: string;
  value: string | number;
  change: number;
  trend: 'up' | 'down' | 'stable';
  status: 'excellent' | 'good' | 'warning' | 'critical';
  target?: number;
}

interface ThreatTrend {
  date: string;
  malware: number;
  phishing: number;
  ddos: number;
  bruteforce: number;
  dataexfil: number;
}

interface ComplianceMetric {
  framework: string;
  score: number;
  requirements: number;
  compliant: number;
  violations: number;
  trend: number;
}

interface SecurityMetric {
  category: string;
  score: number;
  max: number;
}

const AdvancedSecurityAnalytics: React.FC = () => {
  const [kpiMetrics, setKpiMetrics] = useState<KPIMetric[]>([]);
  const [threatTrends, setThreatTrends] = useState<ThreatTrend[]>([]);
  const [complianceMetrics, setComplianceMetrics] = useState<ComplianceMetric[]>([]);
  const [securityRadar, setSecurityRadar] = useState<SecurityMetric[]>([]);
  const [timeRange, setTimeRange] = useState('30d');
  const [selectedMetrics, setSelectedMetrics] = useState('all');

  useEffect(() => {
    // Mock comprehensive analytics data
    setKpiMetrics([
      {
        name: 'Mean Time to Detection (MTTD)',
        value: '2.3 min',
        change: -15,
        trend: 'down',
        status: 'excellent',
        target: 5
      },
      {
        name: 'Mean Time to Response (MTTR)',
        value: '8.1 min',
        change: -22,
        trend: 'down',
        status: 'good',
        target: 15
      },
      {
        name: 'Security Incidents Resolved',
        value: 247,
        change: 12,
        trend: 'up',
        status: 'good'
      },
      {
        name: 'False Positive Rate',
        value: '3.2%',
        change: -8,
        trend: 'down',
        status: 'excellent',
        target: 5
      },
      {
        name: 'Threat Detection Accuracy',
        value: '96.8%',
        change: 4,
        trend: 'up',
        status: 'excellent',
        target: 95
      },
      {
        name: 'Compliance Score',
        value: '91.5%',
        change: 2,
        trend: 'up',
        status: 'good',
        target: 95
      },
      {
        name: 'Security Training Completion',
        value: '87%',
        change: 15,
        trend: 'up',
        status: 'good',
        target: 90
      },
      {
        name: 'Vulnerability Patch Rate',
        value: '94.2%',
        change: 8,
        trend: 'up',
        status: 'good',
        target: 98
      }
    ]);

    setThreatTrends([
      { date: '2024-01-01', malware: 12, phishing: 8, ddos: 3, bruteforce: 15, dataexfil: 2 },
      { date: '2024-01-02', malware: 15, phishing: 12, ddos: 2, bruteforce: 18, dataexfil: 1 },
      { date: '2024-01-03', malware: 9, phishing: 15, ddos: 5, bruteforce: 12, dataexfil: 3 },
      { date: '2024-01-04', malware: 18, phishing: 6, ddos: 1, bruteforce: 22, dataexfil: 0 },
      { date: '2024-01-05', malware: 11, phishing: 20, ddos: 4, bruteforce: 8, dataexfil: 2 },
      { date: '2024-01-06', malware: 14, phishing: 9, ddos: 6, bruteforce: 25, dataexfil: 4 },
      { date: '2024-01-07', malware: 8, phishing: 17, ddos: 2, bruteforce: 11, dataexfil: 1 },
      { date: '2024-01-08', malware: 22, phishing: 4, ddos: 8, bruteforce: 19, dataexfil: 3 },
      { date: '2024-01-09', malware: 16, phishing: 14, ddos: 3, bruteforce: 14, dataexfil: 2 },
      { date: '2024-01-10', malware: 7, phishing: 22, ddos: 5, bruteforce: 9, dataexfil: 5 },
      { date: '2024-01-11', malware: 19, phishing: 7, ddos: 2, bruteforce: 28, dataexfil: 1 },
      { date: '2024-01-12', malware: 13, phishing: 18, ddos: 7, bruteforce: 16, dataexfil: 3 },
      { date: '2024-01-13', malware: 10, phishing: 11, ddos: 4, bruteforce: 21, dataexfil: 2 },
      { date: '2024-01-14', malware: 25, phishing: 5, ddos: 6, bruteforce: 13, dataexfil: 4 },
      { date: '2024-01-15', malware: 17, phishing: 16, ddos: 3, bruteforce: 24, dataexfil: 1 }
    ]);

    setComplianceMetrics([
      {
        framework: 'SOC 2 Type II',
        score: 94,
        requirements: 64,
        compliant: 60,
        violations: 4,
        trend: 3
      },
      {
        framework: 'ISO 27001',
        score: 91,
        requirements: 114,
        compliant: 104,
        violations: 10,
        trend: 2
      },
      {
        framework: 'GDPR',
        score: 88,
        requirements: 28,
        compliant: 25,
        violations: 3,
        trend: -1
      },
      {
        framework: 'HIPAA',
        score: 85,
        requirements: 45,
        compliant: 38,
        violations: 7,
        trend: 5
      },
      {
        framework: 'PCI DSS',
        score: 92,
        requirements: 12,
        compliant: 11,
        violations: 1,
        trend: 1
      },
      {
        framework: 'NIST CSF',
        score: 89,
        requirements: 108,
        compliant: 96,
        violations: 12,
        trend: 4
      }
    ]);

    setSecurityRadar([
      { category: 'Network Security', score: 92, max: 100 },
      { category: 'Endpoint Protection', score: 88, max: 100 },
      { category: 'Data Protection', score: 95, max: 100 },
      { category: 'Identity & Access', score: 91, max: 100 },
      { category: 'Threat Detection', score: 96, max: 100 },
      { category: 'Incident Response', score: 87, max: 100 },
      { category: 'Compliance', score: 90, max: 100 },
      { category: 'Risk Management', score: 83, max: 100 }
    ]);
  }, [timeRange]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'excellent': return 'text-green-500';
      case 'good': return 'text-blue-500';
      case 'warning': return 'text-yellow-500';
      case 'critical': return 'text-destructive';
      default: return 'text-muted-foreground';
    }
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'excellent': return 'default';
      case 'good': return 'secondary';
      case 'warning': return 'default';
      case 'critical': return 'destructive';
      default: return 'outline';
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <TrendingUp className="h-4 w-4 text-green-500" />;
      case 'down': return <TrendingDown className="h-4 w-4 text-green-500" />;
      default: return <Target className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const threatColors = {
    malware: '#ef4444',
    phishing: '#f97316',
    ddos: '#eab308',
    bruteforce: '#22c55e',
    dataexfil: '#8b5cf6'
  };

  const overallScore = Math.round(securityRadar.reduce((acc, item) => acc + item.score, 0) / securityRadar.length);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Advanced Security Analytics</h2>
          <p className="text-muted-foreground">Comprehensive security metrics, trends, and insights</p>
        </div>
        <div className="flex gap-2">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
              <SelectItem value="1y">Last year</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Overall Security Score */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Overall Security Posture
          </CardTitle>
          <CardDescription>Aggregate security performance across all domains</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-6">
            <div className="text-center">
              <div className={`text-5xl font-bold ${getStatusColor(overallScore >= 95 ? 'excellent' : overallScore >= 85 ? 'good' : overallScore >= 75 ? 'warning' : 'critical')}`}>
                {overallScore}
              </div>
              <p className="text-sm text-muted-foreground">Security Score</p>
            </div>
            <div className="flex-1">
              <Progress value={overallScore} className="h-4" />
              <div className="flex justify-between text-xs text-muted-foreground mt-1">
                <span>Critical</span>
                <span>Good</span>
                <span>Excellent</span>
              </div>
            </div>
            <div className="text-center">
              <Badge variant={getStatusBadgeVariant(overallScore >= 95 ? 'excellent' : overallScore >= 85 ? 'good' : 'warning') as any}>
                {overallScore >= 95 ? 'Excellent' : overallScore >= 85 ? 'Good' : overallScore >= 75 ? 'Warning' : 'Critical'}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Key Performance Indicators */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Security KPIs & Metrics
          </CardTitle>
          <CardDescription>Critical security performance indicators</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {kpiMetrics.map((metric) => (
              <div key={metric.name} className="p-4 border rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <div className={`text-lg font-bold ${getStatusColor(metric.status)}`}>
                    {metric.value}
                  </div>
                  {getTrendIcon(metric.trend)}
                </div>
                <p className="text-sm font-medium mb-1">{metric.name}</p>
                <div className="flex items-center justify-between text-xs">
                  <span className={`${metric.change > 0 ? 'text-green-500' : 'text-destructive'}`}>
                    {metric.change > 0 ? '+' : ''}{metric.change}%
                  </span>
                  {metric.target && (
                    <span className="text-muted-foreground">
                      Target: {metric.target}{typeof metric.value === 'string' && metric.value.includes('%') ? '%' : ''}
                    </span>
                  )}
                </div>
                {metric.target && typeof metric.value === 'number' && (
                  <Progress value={(metric.value / metric.target) * 100} className="h-1 mt-2" />
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Threat Trends Analysis */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Threat Intelligence Trends
            </CardTitle>
            <CardDescription>Historical threat activity patterns</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={threatTrends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="date" 
                  tickFormatter={(value) => new Date(value).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                />
                <YAxis />
                <Tooltip 
                  labelFormatter={(value) => new Date(value).toLocaleDateString()}
                />
                <Line type="monotone" dataKey="malware" stroke={threatColors.malware} strokeWidth={2} name="Malware" />
                <Line type="monotone" dataKey="phishing" stroke={threatColors.phishing} strokeWidth={2} name="Phishing" />
                <Line type="monotone" dataKey="ddos" stroke={threatColors.ddos} strokeWidth={2} name="DDoS" />
                <Line type="monotone" dataKey="bruteforce" stroke={threatColors.bruteforce} strokeWidth={2} name="Brute Force" />
                <Line type="monotone" dataKey="dataexfil" stroke={threatColors.dataexfil} strokeWidth={2} name="Data Exfiltration" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Security Posture Radar */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Security Posture Radar
            </CardTitle>
            <CardDescription>Multi-dimensional security assessment</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <RadarChart data={securityRadar}>
                <PolarGrid />
                <PolarAngleAxis dataKey="category" tick={{ fontSize: 12 }} />
                <PolarRadiusAxis angle={90} domain={[0, 100]} tick={false} />
                <Radar
                  name="Security Score"
                  dataKey="score"
                  stroke="hsl(var(--primary))"
                  fill="hsl(var(--primary))"
                  fillOpacity={0.3}
                  strokeWidth={2}
                />
              </RadarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Compliance Metrics */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5" />
            Compliance Performance
          </CardTitle>
          <CardDescription>Regulatory compliance status across frameworks</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {complianceMetrics.map((compliance) => (
              <div key={compliance.framework} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold">{compliance.framework}</h4>
                    <div className="flex items-center gap-2">
                      <Badge variant={compliance.score >= 95 ? 'default' : compliance.score >= 85 ? 'secondary' : 'destructive'}>
                        {compliance.score}%
                      </Badge>
                      <div className={`flex items-center text-xs ${compliance.trend > 0 ? 'text-green-500' : compliance.trend < 0 ? 'text-destructive' : 'text-muted-foreground'}`}>
                        {compliance.trend !== 0 && (
                          <TrendingUp className={`h-3 w-3 mr-1 ${compliance.trend < 0 ? 'rotate-180' : ''}`} />
                        )}
                        {Math.abs(compliance.trend)}%
                      </div>
                    </div>
                  </div>
                  <Progress value={compliance.score} className="mb-2" />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>{compliance.compliant} of {compliance.requirements} requirements met</span>
                    <span>{compliance.violations} violations</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Threat Distribution */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Threat Type Distribution</CardTitle>
            <CardDescription>Breakdown of detected threats by category</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={[
                    { name: 'Malware', value: 35, color: threatColors.malware },
                    { name: 'Phishing', value: 28, color: threatColors.phishing },
                    { name: 'Brute Force', value: 22, color: threatColors.bruteforce },
                    { name: 'DDoS', value: 10, color: threatColors.ddos },
                    { name: 'Data Exfiltration', value: 5, color: threatColors.dataexfil }
                  ]}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {[
                    { name: 'Malware', value: 35, color: threatColors.malware },
                    { name: 'Phishing', value: 28, color: threatColors.phishing },
                    { name: 'Brute Force', value: 22, color: threatColors.bruteforce },
                    { name: 'DDoS', value: 10, color: threatColors.ddos },
                    { name: 'Data Exfiltration', value: 5, color: threatColors.dataexfil }
                  ].map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Response Time Analytics</CardTitle>
            <CardDescription>Mean time metrics over time</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart
                data={[
                  { period: 'Week 1', mttd: 3.2, mttr: 12.5, mttr_target: 15 },
                  { period: 'Week 2', mttd: 2.8, mttr: 9.8, mttr_target: 15 },
                  { period: 'Week 3', mttd: 2.1, mttr: 8.3, mttr_target: 15 },
                  { period: 'Week 4', mttd: 2.3, mttr: 8.1, mttr_target: 15 }
                ]}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="period" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="mttd" fill="hsl(var(--primary))" name="MTTD (min)" />
                <Bar dataKey="mttr" fill="hsl(var(--secondary))" name="MTTR (min)" />
                <Line dataKey="mttr_target" stroke="#ef4444" strokeDasharray="5 5" name="MTTR Target" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdvancedSecurityAnalytics;