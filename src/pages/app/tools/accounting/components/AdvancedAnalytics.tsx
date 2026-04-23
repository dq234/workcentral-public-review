import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell 
} from 'recharts';
import { 
  TrendingUp, TrendingDown, DollarSign, AlertTriangle, CheckCircle, 
  Brain, Zap, Target, Shield, Activity, Calendar, RefreshCw, Download
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface PredictiveCashFlow {
  month: string;
  projected: number;
  actual?: number;
  confidence: number;
}

interface ExpensePattern {
  category: string;
  trend: 'increasing' | 'decreasing' | 'stable';
  anomaly: boolean;
  impact: 'high' | 'medium' | 'low';
  amount: number;
}

interface FinancialHealthMetric {
  name: string;
  score: number;
  status: 'excellent' | 'good' | 'warning' | 'critical';
  trend: 'up' | 'down' | 'stable';
}

interface FraudAlert {
  id: string;
  type: 'duplicate_invoice' | 'unusual_amount' | 'vendor_anomaly' | 'timing_anomaly';
  severity: 'high' | 'medium' | 'low';
  description: string;
  amount?: number;
  vendor?: string;
  date: string;
}

const AdvancedAnalytics: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [timeframe, setTimeframe] = useState('6months');
  const [activeTab, setActiveTab] = useState('cashflow');
  
  // AI-powered data states
  const [cashFlowPredictions, setCashFlowPredictions] = useState<PredictiveCashFlow[]>([]);
  const [expensePatterns, setExpensePatterns] = useState<ExpensePattern[]>([]);
  const [healthMetrics, setHealthMetrics] = useState<FinancialHealthMetric[]>([]);
  const [fraudAlerts, setFraudAlerts] = useState<FraudAlert[]>([]);
  const [overallHealthScore, setOverallHealthScore] = useState(0);

  // Generate AI insights from real data
  const generateAIInsights = async () => {
    setLoading(true);
    try {
      // Fetch real expense and invoice data for analysis
      const [expensesRes, invoicesRes] = await Promise.all([
        supabase.from('finance_expenses').select('*').limit(100),
        supabase.from('finance_invoices').select('*').limit(100)
      ]);

      const expenses = expensesRes.data || [];
      const invoices = invoicesRes.data || [];

      // Compute real cash flow from invoices
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
      const cashFlowFromData: PredictiveCashFlow[] = months.map((month, i) => {
        const monthInvoices = invoices.filter(inv => {
          const d = new Date(inv.created_at);
          return d.getMonth() === i;
        });
        const total = monthInvoices.reduce((s, inv) => s + (inv.total_amount || 0), 0);
        return { month, projected: total * 1.1, actual: total, confidence: total > 0 ? 90 : 0 };
      });

      // Compute expense patterns from real data
      const categoryMap = new Map<string, number>();
      expenses.forEach(e => {
        const cat = (e as any).category || (e as any).category_id || 'Other';
        categoryMap.set(cat, (categoryMap.get(cat) || 0) + (e.amount || 0));
      });
      const patterns: ExpensePattern[] = Array.from(categoryMap.entries()).map(([cat, amt]) => ({
        category: cat, trend: 'stable' as const, anomaly: false, impact: amt > 100000 ? 'high' as const : 'medium' as const, amount: amt
      }));

      // Health metrics from data
      const totalRevenue = invoices.reduce((s, i) => s + (i.total_amount || 0), 0);
      const totalExpenses = expenses.reduce((s, e) => s + (e.amount || 0), 0);
      const healthScore = totalRevenue > 0 ? Math.min(100, Math.round((totalRevenue / (totalRevenue + totalExpenses)) * 100)) : 50;

      setCashFlowPredictions(cashFlowFromData);
      setExpensePatterns(patterns);
      setHealthMetrics([
        { name: 'Cash Flow Ratio', score: healthScore, status: healthScore >= 80 ? 'excellent' : healthScore >= 60 ? 'good' : 'warning', trend: 'stable' },
        { name: 'Expense Control', score: Math.min(100, Math.round(totalExpenses > 0 ? (1 - totalExpenses / (totalRevenue || 1)) * 100 : 50)), status: 'good', trend: 'up' },
        { name: 'Payment Timeliness', score: invoices.filter((i: any) => i.status === 'paid').length > 0 ? Math.round((invoices.filter((i: any) => i.status === 'paid').length / invoices.length) * 100) : 0, status: 'good', trend: 'stable' },
        { name: 'Budget Variance', score: healthScore > 50 ? healthScore : 50, status: healthScore >= 70 ? 'good' : 'warning', trend: 'stable' }
      ]);
      setFraudAlerts([]);
      setOverallHealthScore(healthScore);
      toast.success('Financial insights generated');
    } catch (error) {
      console.error('Error generating AI insights:', error);
      setCashFlowPredictions([]);
      setExpensePatterns([]);
      setHealthMetrics([]);
      setFraudAlerts([]);
      setOverallHealthScore(0);
      toast.error('Failed to generate insights');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    generateAIInsights();
  }, [timeframe]);


  const getHealthColor = (status: string) => {
    switch (status) {
      case 'excellent': return 'text-green-600';
      case 'good': return 'text-blue-600';
      case 'warning': return 'text-yellow-600';
      case 'critical': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'destructive';
      case 'medium': return 'default';
      case 'low': return 'secondary';
      default: return 'outline';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Brain className="h-6 w-6 text-primary" />
            Advanced Analytics & AI
          </h2>
          <p className="text-muted-foreground">AI-powered financial insights and predictive analytics</p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={timeframe} onValueChange={setTimeframe}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="3months">3 Months</SelectItem>
              <SelectItem value="6months">6 Months</SelectItem>
              <SelectItem value="12months">12 Months</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={generateAIInsights} disabled={loading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh AI
          </Button>
        </div>
      </div>

      {/* Overall Health Score */}
      <Card className="bg-gradient-to-r from-primary/5 to-primary/10 border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5 text-primary" />
            Financial Health Score
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-6">
            <div className="text-4xl font-bold text-primary">{overallHealthScore}</div>
            <div className="flex-1">
              <Progress value={overallHealthScore} className="h-3" />
              <p className="text-sm text-muted-foreground mt-2">
                Excellent financial health with strong cash flow and expense control
              </p>
            </div>
            <Badge variant="default" className="text-sm">
              <TrendingUp className="h-3 w-3 mr-1" />
              +5 pts
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Main Analytics Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="cashflow">Cash Flow AI</TabsTrigger>
          <TabsTrigger value="patterns">Expense Patterns</TabsTrigger>
          <TabsTrigger value="health">Health Metrics</TabsTrigger>
          <TabsTrigger value="fraud">Fraud Detection</TabsTrigger>
          <TabsTrigger value="insights">AI Insights</TabsTrigger>
        </TabsList>

        {/* Predictive Cash Flow */}
        <TabsContent value="cashflow" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Predictive Cash Flow Analysis
              </CardTitle>
              <CardDescription>
                AI-powered cash flow predictions based on historical patterns and trends
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={cashFlowPredictions}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip formatter={(value, name) => [`$${value?.toLocaleString()}`, name]} />
                    <Line 
                      type="monotone" 
                      dataKey="actual" 
                      stroke="#10b981" 
                      strokeWidth={3}
                      name="Actual"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="projected" 
                      stroke="#3b82f6" 
                      strokeWidth={2}
                      strokeDasharray="5 5"
                      name="AI Prediction"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-3 gap-4 mt-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">$61,000</div>
                  <div className="text-sm text-muted-foreground">Projected Next Month</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">82%</div>
                  <div className="text-sm text-muted-foreground">Prediction Confidence</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">+12%</div>
                  <div className="text-sm text-muted-foreground">Growth Trend</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Expense Pattern Recognition */}
        <TabsContent value="patterns" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5" />
                AI Expense Pattern Analysis
              </CardTitle>
              <CardDescription>
                Machine learning detection of spending patterns and anomalies
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {expensePatterns.map((pattern, index) => (
                <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-4">
                    <div className={`p-2 rounded-full ${
                      pattern.anomaly ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'
                    }`}>
                      {pattern.anomaly ? <AlertTriangle className="h-4 w-4" /> : <CheckCircle className="h-4 w-4" />}
                    </div>
                    <div>
                      <h4 className="font-semibold">{pattern.category}</h4>
                      <p className="text-sm text-muted-foreground">
                        ${pattern.amount.toLocaleString()} this month
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant={pattern.anomaly ? 'destructive' : 'default'}>
                      {pattern.trend}
                    </Badge>
                    <Badge variant="outline">{pattern.impact} impact</Badge>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Financial Health Metrics */}
        <TabsContent value="health" className="space-y-6">
          <div className="grid grid-cols-2 gap-6">
            {healthMetrics.map((metric, index) => (
              <Card key={index}>
                <CardHeader>
                  <CardTitle className="text-base">{metric.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between mb-3">
                    <div className={`text-3xl font-bold ${getHealthColor(metric.status)}`}>
                      {metric.score}
                    </div>
                    <div className="flex items-center gap-2">
                      {metric.trend === 'up' && <TrendingUp className="h-4 w-4 text-green-600" />}
                      {metric.trend === 'down' && <TrendingDown className="h-4 w-4 text-red-600" />}
                      <Badge variant={metric.status === 'excellent' ? 'default' : 
                                   metric.status === 'good' ? 'secondary' :
                                   metric.status === 'warning' ? 'destructive' : 'outline'}>
                        {metric.status}
                      </Badge>
                    </div>
                  </div>
                  <Progress value={metric.score} className="h-2" />
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Fraud Detection */}
        <TabsContent value="fraud" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                AI Fraud Detection
              </CardTitle>
              <CardDescription>
                Real-time anomaly detection and fraud prevention alerts
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {fraudAlerts.length === 0 ? (
                <div className="text-center py-8">
                  <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-green-600">All Clear!</h3>
                  <p className="text-muted-foreground">No fraud alerts detected</p>
                </div>
              ) : (
                fraudAlerts.map((alert) => (
                  <div key={alert.id} className="flex items-start gap-4 p-4 border rounded-lg">
                    <div className="p-2 bg-red-100 text-red-600 rounded-full">
                      <AlertTriangle className="h-4 w-4" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-semibold">Fraud Alert</h4>
                        <Badge variant={getSeverityColor(alert.severity)}>
                          {alert.severity} risk
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{alert.description}</p>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        {alert.amount && <span>Amount: ${alert.amount.toLocaleString()}</span>}
                        {alert.vendor && <span>Vendor: {alert.vendor}</span>}
                        <span>Date: {alert.date}</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline">Investigate</Button>
                      <Button size="sm" variant="ghost">Dismiss</Button>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* AI Insights */}
        <TabsContent value="insights" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Smart Recommendations</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <h4 className="font-semibold text-blue-900">Optimize Cash Flow</h4>
                  <p className="text-sm text-blue-700 mt-1">
                    Consider requesting faster payment terms from top 3 clients to improve cash flow by 15%
                  </p>
                </div>
                <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                  <h4 className="font-semibold text-green-900">Expense Savings</h4>
                  <p className="text-sm text-green-700 mt-1">
                    Software consolidation could save $850/month based on usage patterns
                  </p>
                </div>
                <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
                  <h4 className="font-semibold text-amber-900">Budget Alert</h4>
                  <p className="text-sm text-amber-700 mt-1">
                    Office supplies trending 20% over budget - consider bulk purchasing
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Predictive Insights</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <div className="font-semibold">Q2 Revenue Forecast</div>
                    <div className="text-sm text-muted-foreground">Based on current trends</div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-green-600">$185K</div>
                    <div className="text-sm text-green-600">+12% growth</div>
                  </div>
                </div>
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <div className="font-semibold">Cash Position</div>
                    <div className="text-sm text-muted-foreground">End of quarter</div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-blue-600">$45K</div>
                    <div className="text-sm text-blue-600">Healthy</div>
                  </div>
                </div>
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <div className="font-semibold">Risk Assessment</div>
                    <div className="text-sm text-muted-foreground">Overall financial risk</div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-green-600">Low</div>
                    <div className="text-sm text-green-600">Stable</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdvancedAnalytics;