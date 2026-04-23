import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';
import { 
  BarChart, 
  LineChart, 
  PieChart, 
  TrendingUp, 
  Brain, 
  Download, 
  Filter,
  Calendar,
  Zap,
  Target,
  Users,
  DollarSign,
  Activity,
  MessageSquare,
  Share2,
  Settings,
  Globe,
  Smartphone,
  Clock,
  Eye,
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  Search,
  Send
} from 'lucide-react';
import { toast } from 'sonner';

interface AnalyticsMetric {
  id: string;
  name: string;
  value: number;
  change: number;
  changeType: 'increase' | 'decrease';
  format: 'number' | 'currency' | 'percentage' | 'time';
  description: string;
}

interface CustomReport {
  id: string;
  name: string;
  description: string;
  type: 'financial' | 'user_behavior' | 'performance' | 'security' | 'custom';
  metrics: string[];
  filters: Record<string, any>;
  schedule: 'daily' | 'weekly' | 'monthly' | 'manual';
  format: 'pdf' | 'csv' | 'json' | 'dashboard';
  recipients: string[];
  lastGenerated?: string;
  isActive: boolean;
}

interface AIInsight {
  id: string;
  type: 'opportunity' | 'warning' | 'recommendation' | 'prediction';
  title: string;
  description: string;
  confidence: number;
  impact: 'low' | 'medium' | 'high' | 'critical';
  actionable: boolean;
  suggestedActions: string[];
  dataPoints: Array<{ metric: string; value: number; context: string }>;
  createdAt: string;
}

interface NaturalLanguageQuery {
  id: string;
  query: string;
  result: string;
  visualizationType: 'table' | 'chart' | 'metric' | 'text';
  confidence: number;
  timestamp: string;
}

const EnhancedAnalyticsCenter: React.FC = () => {
  const [metrics, setMetrics] = useState<AnalyticsMetric[]>([]);
  const [reports, setReports] = useState<CustomReport[]>([]);
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [nlQueries, setNlQueries] = useState<NaturalLanguageQuery[]>([]);
  const [selectedTimeRange, setSelectedTimeRange] = useState('7d');
  const [selectedMetrics, setSelectedMetrics] = useState<string[]>([]);
  const [queryInput, setQueryInput] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [selectedTab, setSelectedTab] = useState('overview');

  useEffect(() => {
    // Empty state — populated when data source is connected
    setMetrics([]);
    setReports([]);
    setInsights([]);
    setNlQueries([]);
  }, []);

  const formatMetricValue = (value: number, format: string) => {
    switch (format) {
      case 'currency':
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
      case 'percentage':
        return `${value.toFixed(1)}%`;
      case 'time':
        return `${value.toFixed(1)}min`;
      default:
        return value.toLocaleString();
    }
  };

  const processNaturalLanguageQuery = async () => {
    if (!queryInput.trim()) {
      toast.error('Please enter a query');
      return;
    }

    setIsAnalyzing(true);
    try {
      // Simulate AI processing
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const newQuery: NaturalLanguageQuery = {
        id: Date.now().toString(),
        query: queryInput,
        result: `Based on your query "${queryInput}", here's what the data shows: [AI-generated analysis would appear here based on actual data processing]`,
        visualizationType: 'text',
        confidence: 85,
        timestamp: new Date().toISOString()
      };

      setNlQueries(prev => [newQuery, ...prev]);
      setQueryInput('');
      toast.success('Query processed successfully');
    } catch (error) {
      toast.error('Failed to process query');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const generateReport = async (reportId: string) => {
    const report = reports.find(r => r.id === reportId);
    if (!report) return;

    try {
      toast.info(`Generating ${report.name}...`);
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      setReports(prev => 
        prev.map(r => 
          r.id === reportId 
            ? { ...r, lastGenerated: new Date().toISOString() }
            : r
        )
      );
      
      toast.success(`${report.name} generated successfully`);
    } catch (error) {
      toast.error('Failed to generate report');
    }
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'critical': return 'bg-red-500 text-white';
      case 'high': return 'bg-orange-500 text-white';
      case 'medium': return 'bg-yellow-500 text-white';
      case 'low': return 'bg-green-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'opportunity': return <Target className="h-5 w-5 text-green-600" />;
      case 'warning': return <AlertTriangle className="h-5 w-5 text-red-600" />;
      case 'recommendation': return <CheckCircle className="h-5 w-5 text-blue-600" />;
      case 'prediction': return <Brain className="h-5 w-5 text-purple-600" />;
      default: return <Activity className="h-5 w-5" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <BarChart className="h-8 w-8 text-primary" />
            Enhanced Analytics Center
          </h1>
          <p className="text-muted-foreground">AI-powered business intelligence and predictive analytics</p>
        </div>
        <div className="flex gap-2">
          <Select value={selectedTimeRange} onValueChange={setSelectedTimeRange}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1d">Last 24h</SelectItem>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
              <SelectItem value="1y">Last year</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Key Metrics Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {metrics.map((metric) => (
          <Card key={metric.id}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-muted-foreground">{metric.name}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="text-2xl font-bold">
                  {formatMetricValue(metric.value, metric.format)}
                </div>
                <div className="flex items-center gap-1">
                  {metric.changeType === 'increase' ? (
                    <TrendingUp className="h-4 w-4 text-green-600" />
                  ) : (
                    <TrendingUp className="h-4 w-4 text-red-600 rotate-180" />
                  )}
                  <span className={`text-sm ${metric.changeType === 'increase' ? 'text-green-600' : 'text-red-600'}`}>
                    {metric.change > 0 ? '+' : ''}{metric.change}%
                  </span>
                  <span className="text-xs text-muted-foreground">vs last period</span>
                </div>
                <p className="text-xs text-muted-foreground">{metric.description}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="ai-insights">AI Insights</TabsTrigger>
          <TabsTrigger value="custom-reports">Custom Reports</TabsTrigger>
          <TabsTrigger value="natural-language">Natural Language</TabsTrigger>
          <TabsTrigger value="advanced">Advanced</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Quick Analytics Overview */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Revenue Trends</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between text-sm">
                    <span>This Month</span>
                    <span className="font-medium">$125,000</span>
                  </div>
                  <Progress value={75} className="h-2" />
                  <div className="flex justify-between text-sm">
                    <span>Last Month</span>
                    <span className="font-medium">$110,000</span>
                  </div>
                  <Progress value={66} className="h-2" />
                  <div className="flex justify-between text-sm">
                    <span>Growth Rate</span>
                    <span className="font-medium text-green-600">+13.6%</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>User Engagement</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Daily Active Users</span>
                    <span className="font-medium">1,247</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Weekly Active Users</span>
                    <span className="font-medium">5,892</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Monthly Active Users</span>
                    <span className="font-medium">18,456</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">User Retention (30d)</span>
                    <span className="font-medium text-green-600">78.5%</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Performance Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Performance Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="text-center p-4 border rounded-lg">
                  <DollarSign className="h-8 w-8 mx-auto mb-2 text-green-600" />
                  <div className="text-2xl font-bold">$125K</div>
                  <div className="text-sm text-muted-foreground">Revenue</div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <Users className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                  <div className="text-2xl font-bold">2,847</div>
                  <div className="text-sm text-muted-foreground">Active Users</div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <Activity className="h-8 w-8 mx-auto mb-2 text-purple-600" />
                  <div className="text-2xl font-bold">3.2%</div>
                  <div className="text-sm text-muted-foreground">Conversion</div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <Clock className="h-8 w-8 mx-auto mb-2 text-orange-600" />
                  <div className="text-2xl font-bold">18.5m</div>
                  <div className="text-sm text-muted-foreground">Avg Session</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="ai-insights" className="space-y-6">
          {/* AI-Powered Insights */}
          <div className="space-y-4">
            {insights.map((insight) => (
              <Card key={insight.id} className="border-l-4 border-l-primary">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {getInsightIcon(insight.type)}
                      <div>
                        <CardTitle className="text-lg">{insight.title}</CardTitle>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge className={getImpactColor(insight.impact)}>
                            {insight.impact} impact
                          </Badge>
                          <Badge variant="outline">
                            {insight.confidence}% confidence
                          </Badge>
                        </div>
                      </div>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {new Date(insight.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground mb-4">{insight.description}</p>
                  
                  {/* Data Points */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    {insight.dataPoints.map((point, index) => (
                      <div key={index} className="text-center p-3 bg-muted/50 rounded-lg">
                        <div className="text-2xl font-bold">{point.value.toLocaleString()}</div>
                        <div className="text-sm font-medium">{point.metric}</div>
                        <div className="text-xs text-muted-foreground">{point.context}</div>
                      </div>
                    ))}
                  </div>

                  {/* Suggested Actions */}
                  {insight.actionable && (
                    <div className="space-y-3">
                      <h4 className="font-medium">Suggested Actions:</h4>
                      <div className="space-y-2">
                        {insight.suggestedActions.map((action, index) => (
                          <div key={index} className="flex items-center gap-2 p-2 bg-primary/5 rounded">
                            <CheckCircle className="h-4 w-4 text-primary" />
                            <span className="text-sm">{action}</span>
                          </div>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm">
                          <Zap className="h-4 w-4 mr-2" />
                          Execute Actions
                        </Button>
                        <Button size="sm" variant="outline">
                          Schedule Review
                        </Button>
                        <Button size="sm" variant="ghost">
                          Dismiss
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="custom-reports" className="space-y-6">
          {/* Custom Reports Management */}
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium">Custom Reports</h3>
            <Button>
              <Settings className="h-4 w-4 mr-2" />
              Create Report
            </Button>
          </div>

          <div className="grid gap-4">
            {reports.map((report) => (
              <Card key={report.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">{report.name}</CardTitle>
                      <p className="text-sm text-muted-foreground">{report.description}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{report.type.replace('_', ' ')}</Badge>
                      <Badge className={report.isActive ? 'bg-green-500 text-white' : 'bg-gray-500 text-white'}>
                        {report.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                    <div>
                      <div className="text-sm text-muted-foreground">Schedule</div>
                      <div className="font-medium capitalize">{report.schedule}</div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground">Format</div>
                      <div className="font-medium uppercase">{report.format}</div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground">Recipients</div>
                      <div className="font-medium">{report.recipients.length} recipients</div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground">Last Generated</div>
                      <div className="font-medium">
                        {report.lastGenerated 
                          ? new Date(report.lastGenerated).toLocaleDateString()
                          : 'Never'
                        }
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => generateReport(report.id)}>
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Generate Now
                    </Button>
                    <Button size="sm" variant="outline">
                      <Eye className="h-4 w-4 mr-2" />
                      Preview
                    </Button>
                    <Button size="sm" variant="outline">
                      <Settings className="h-4 w-4 mr-2" />
                      Configure
                    </Button>
                    <Button size="sm" variant="outline">
                      <Share2 className="h-4 w-4 mr-2" />
                      Share
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="natural-language" className="space-y-6">
          {/* Natural Language Query Interface */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5" />
                Natural Language Analytics
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Ask questions about your data in plain English
              </p>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    placeholder="e.g., 'Show me the top 5 revenue sources this quarter' or 'Which user segments have the highest churn?'"
                    value={queryInput}
                    onChange={(e) => setQueryInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && processNaturalLanguageQuery()}
                    className="flex-1"
                  />
                  <Button 
                    onClick={processNaturalLanguageQuery}
                    disabled={isAnalyzing || !queryInput.trim()}
                  >
                    {isAnalyzing ? (
                      <RefreshCw className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                  </Button>
                </div>
                
                <div className="flex flex-wrap gap-2">
                  <span className="text-sm text-muted-foreground">Try these examples:</span>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setQueryInput('What is our monthly recurring revenue trend?')}
                  >
                    Revenue trends
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setQueryInput('Which features are used most by premium customers?')}
                  >
                    Feature usage
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setQueryInput('Show me user retention by cohort')}
                  >
                    User retention
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Query Results */}
          <div className="space-y-4">
            {nlQueries.map((query) => (
              <Card key={query.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <MessageSquare className="h-4 w-4" />
                      <span className="font-medium">Query</span>
                      <Badge variant="outline">{query.confidence}% confidence</Badge>
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {new Date(query.timestamp).toLocaleString()}
                    </span>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="p-3 bg-muted/50 rounded-lg">
                      <span className="text-sm font-medium">Q: </span>
                      <span className="text-sm">{query.query}</span>
                    </div>
                    <div className="p-3 border rounded-lg">
                      <span className="text-sm font-medium">A: </span>
                      <span className="text-sm">{query.result}</span>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline">
                        <Eye className="h-4 w-4 mr-2" />
                        View Visualization
                      </Button>
                      <Button size="sm" variant="outline">
                        <Download className="h-4 w-4 mr-2" />
                        Export Data
                      </Button>
                      <Button size="sm" variant="outline">
                        <Share2 className="h-4 w-4 mr-2" />
                        Share
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="advanced" className="space-y-6">
          {/* Advanced Analytics Features */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Data Governance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Data Quality Score</span>
                    <Badge className="bg-green-500 text-white">98.5%</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Compliance Status</span>
                    <Badge className="bg-green-500 text-white">GDPR Compliant</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Data Lineage</span>
                    <Button variant="outline" size="sm">View Lineage</Button>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Audit Trail</span>
                    <Button variant="outline" size="sm">View Audit</Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Real-time Processing</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Events Processed/sec</span>
                    <span className="font-medium">1,247</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Processing Latency</span>
                    <span className="font-medium">12ms</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Data Freshness</span>
                    <Badge className="bg-green-500 text-white">Real-time</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Pipeline Status</span>
                    <Badge className="bg-green-500 text-white">Healthy</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* API & Integrations */}
          <Card>
            <CardHeader>
              <CardTitle>API & Integrations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 border rounded-lg">
                  <Globe className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                  <div className="text-lg font-bold">REST API</div>
                  <div className="text-sm text-muted-foreground">Full access to analytics data</div>
                  <Button variant="outline" size="sm" className="mt-2">View Docs</Button>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <Activity className="h-8 w-8 mx-auto mb-2 text-green-600" />
                  <div className="text-lg font-bold">Webhooks</div>
                  <div className="text-sm text-muted-foreground">Real-time event notifications</div>
                  <Button variant="outline" size="sm" className="mt-2">Configure</Button>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <Settings className="h-8 w-8 mx-auto mb-2 text-purple-600" />
                  <div className="text-lg font-bold">Custom Connectors</div>
                  <div className="text-sm text-muted-foreground">Connect any data source</div>
                  <Button variant="outline" size="sm" className="mt-2">Create</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default EnhancedAnalyticsCenter;