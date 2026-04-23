import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { 
  TrendingUp, 
  DollarSign, 
  Target, 
  Users, 
  BarChart3,
  PieChart,
  Download,
  Calendar,
  Filter,
  RefreshCw
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart as RechartsPieChart, Pie, Cell } from 'recharts';

interface RevenueData {
  month: string;
  revenue: number;
  target: number;
  attribution: {
    organic: number;
    paid: number;
    referral: number;
    direct: number;
  };
}

interface CustomerMetrics {
  id: string;
  name: string;
  totalValue: number;
  predictedLTV: number;
  riskScore: number;
  nextPurchaseProbability: number;
  segment: 'high-value' | 'medium-value' | 'low-value';
}

interface PerformanceMetrics {
  salesperson: string;
  revenue: number;
  deals: number;
  conversion: number;
  avgDealSize: number;
  benchmark: number;
  trend: 'up' | 'down' | 'stable';
}

const AdvancedAnalyticsDashboard: React.FC = () => {
  const [selectedPeriod, setSelectedPeriod] = useState('quarter');
  const [isLoading, setIsLoading] = useState(false);
  
  // Mock data - in real app, this would come from API
  const [revenueData] = useState<RevenueData[]>([
    {
      month: 'Jan',
      revenue: 45000,
      target: 50000,
      attribution: { organic: 15000, paid: 18000, referral: 8000, direct: 4000 }
    },
    {
      month: 'Feb',
      revenue: 52000,
      target: 55000,
      attribution: { organic: 18000, paid: 20000, referral: 9000, direct: 5000 }
    },
    {
      month: 'Mar',
      revenue: 58000,
      target: 60000,
      attribution: { organic: 22000, paid: 22000, referral: 10000, direct: 4000 }
    }
  ]);

  const [customerMetrics] = useState<CustomerMetrics[]>([
    {
      id: '1',
      name: 'Acme Corp',
      totalValue: 125000,
      predictedLTV: 450000,
      riskScore: 15,
      nextPurchaseProbability: 85,
      segment: 'high-value'
    },
    {
      id: '2',
      name: 'TechStart Inc',
      totalValue: 75000,
      predictedLTV: 280000,
      riskScore: 25,
      nextPurchaseProbability: 70,
      segment: 'medium-value'
    },
    {
      id: '3',
      name: 'Global Solutions',
      totalValue: 95000,
      predictedLTV: 320000,
      riskScore: 10,
      nextPurchaseProbability: 90,
      segment: 'high-value'
    }
  ]);

  const [performanceMetrics] = useState<PerformanceMetrics[]>([
    {
      salesperson: 'Sarah Johnson',
      revenue: 185000,
      deals: 12,
      conversion: 35,
      avgDealSize: 15400,
      benchmark: 32,
      trend: 'up'
    },
    {
      salesperson: 'Mike Chen',
      revenue: 142000,
      deals: 8,
      conversion: 28,
      avgDealSize: 17750,
      benchmark: 30,
      trend: 'down'
    },
    {
      salesperson: 'Emily Davis',
      revenue: 167000,
      deals: 15,
      conversion: 42,
      avgDealSize: 11100,
      benchmark: 35,
      trend: 'up'
    }
  ]);

  const attributionData = revenueData[revenueData.length - 1]?.attribution;
  const pieData = attributionData ? [
    { name: 'Organic', value: attributionData.organic, color: 'hsl(var(--primary))' },
    { name: 'Paid', value: attributionData.paid, color: 'hsl(var(--secondary))' },
    { name: 'Referral', value: attributionData.referral, color: 'hsl(var(--accent))' },
    { name: 'Direct', value: attributionData.direct, color: 'hsl(var(--muted))' }
  ] : [];

  const refreshData = () => {
    setIsLoading(true);
    // Simulate API call
    setTimeout(() => setIsLoading(false), 1000);
  };

  const exportReport = () => {
    // Generate and download report
    console.log('Exporting analytics report...');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Advanced Analytics & Reporting</h2>
          <p className="text-muted-foreground">
            Revenue attribution, CLV predictions, and performance benchmarking
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" onClick={refreshData} disabled={isLoading}>
            <RefreshCw className={`mr-2 h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button onClick={exportReport}>
            <Download className="mr-2 h-4 w-4" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Key Metrics Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">$155,000</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <TrendingUp className="mr-1 h-3 w-3 text-green-500" />
              +12.5% vs target
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Predicted CLV</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">$1.05M</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <TrendingUp className="mr-1 h-3 w-3 text-green-500" />
              +8.2% this quarter
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Performance</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">105%</div>
            <div className="flex items-center text-xs text-muted-foreground">
              vs industry benchmark
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">High-Risk Customers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3</div>
            <div className="flex items-center text-xs text-muted-foreground">
              Requiring attention
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Analytics Tabs */}
      <Tabs defaultValue="revenue" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="revenue">Revenue Attribution</TabsTrigger>
          <TabsTrigger value="clv">Customer Lifetime Value</TabsTrigger>
          <TabsTrigger value="performance">Performance Benchmarking</TabsTrigger>
          <TabsTrigger value="predictive">Predictive Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="revenue" className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Revenue Trend vs Target</CardTitle>
                <CardDescription>Monthly revenue performance against targets</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Line 
                      type="monotone" 
                      dataKey="revenue" 
                      stroke="hsl(var(--primary))" 
                      strokeWidth={2}
                      name="Actual Revenue"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="target" 
                      stroke="hsl(var(--muted-foreground))" 
                      strokeDasharray="5 5"
                      name="Target"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Revenue Attribution</CardTitle>
                <CardDescription>Current month breakdown by source</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <RechartsPieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </RechartsPieChart>
                </ResponsiveContainer>
                <div className="mt-4 space-y-2">
                  {pieData.map((item, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div 
                          className="w-3 h-3 rounded-full mr-2" 
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="text-sm">{item.name}</span>
                      </div>
                      <span className="text-sm font-medium">${item.value.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="clv" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Customer Lifetime Value Analysis</CardTitle>
              <CardDescription>Predicted CLV and risk assessment for top customers</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {customerMetrics.map((customer) => (
                  <div key={customer.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <h4 className="font-semibold">{customer.name}</h4>
                        <Badge variant={customer.segment === 'high-value' ? 'default' : 'secondary'}>
                          {customer.segment}
                        </Badge>
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-muted-foreground">Predicted CLV</div>
                        <div className="font-semibold">${customer.predictedLTV.toLocaleString()}</div>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-4 mt-3">
                      <div>
                        <div className="text-sm text-muted-foreground">Current Value</div>
                        <div className="font-medium">${customer.totalValue.toLocaleString()}</div>
                      </div>
                      <div>
                        <div className="text-sm text-muted-foreground">Risk Score</div>
                        <div className="flex items-center space-x-2">
                          <Progress value={customer.riskScore} className="w-12" />
                          <span className="text-sm">{customer.riskScore}%</span>
                        </div>
                      </div>
                      <div>
                        <div className="text-sm text-muted-foreground">Next Purchase</div>
                        <div className="flex items-center space-x-2">
                          <Progress value={customer.nextPurchaseProbability} className="w-12" />
                          <span className="text-sm">{customer.nextPurchaseProbability}%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="performance" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Sales Performance Benchmarking</CardTitle>
              <CardDescription>Individual performance against industry standards</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {performanceMetrics.map((person, index) => (
                  <div key={index} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-2">
                        <h4 className="font-semibold">{person.salesperson}</h4>
                        <Badge variant={person.trend === 'up' ? 'default' : person.trend === 'down' ? 'destructive' : 'secondary'}>
                          {person.trend === 'up' ? '↗' : person.trend === 'down' ? '↘' : '→'} {person.trend}
                        </Badge>
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-muted-foreground">Revenue</div>
                        <div className="font-semibold">${person.revenue.toLocaleString()}</div>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-4 gap-4">
                      <div>
                        <div className="text-sm text-muted-foreground">Deals Closed</div>
                        <div className="font-medium">{person.deals}</div>
                      </div>
                      <div>
                        <div className="text-sm text-muted-foreground">Conversion Rate</div>
                        <div className="flex items-center space-x-2">
                          <span className="font-medium">{person.conversion}%</span>
                          <span className="text-xs text-muted-foreground">
                            (vs {person.benchmark}% benchmark)
                          </span>
                        </div>
                      </div>
                      <div>
                        <div className="text-sm text-muted-foreground">Avg Deal Size</div>
                        <div className="font-medium">${person.avgDealSize.toLocaleString()}</div>
                      </div>
                      <div>
                        <div className="text-sm text-muted-foreground">vs Benchmark</div>
                        <div className="flex items-center">
                          <Progress 
                            value={(person.conversion / person.benchmark) * 100} 
                            className="w-16 mr-2" 
                          />
                          <span className="text-sm">
                            {Math.round((person.conversion / person.benchmark) * 100)}%
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="predictive" className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Revenue Forecast</CardTitle>
                <CardDescription>AI-powered revenue predictions for next 6 months</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-center">
                    <div className="text-3xl font-bold">$2.4M</div>
                    <div className="text-sm text-muted-foreground">Predicted 6-month revenue</div>
                  </div>
                  <Progress value={78} className="w-full" />
                  <div className="text-xs text-muted-foreground text-center">
                    78% confidence interval
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Market Opportunity</CardTitle>
                <CardDescription>Identified expansion opportunities</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Enterprise Segment</span>
                    <Badge>+$450K potential</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Cross-sell Opportunities</span>
                    <Badge variant="secondary">+$180K potential</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Upsell Candidates</span>
                    <Badge variant="secondary">+$320K potential</Badge>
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

export default AdvancedAnalyticsDashboard;