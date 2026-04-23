import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from 'recharts';
import { 
  TrendingUp, 
  DollarSign, 
  FileText, 
  Scale, 
  Shield,
  Download,
  Calendar,
  Target
} from 'lucide-react';

import useLegalData from '../hooks/useLegalData';

const LegalAnalytics: React.FC = () => {
  const { metrics, loading } = useLegalData();

  // Mock analytics data
  const contractValueData = [
    { month: 'Jan', value: 850000 },
    { month: 'Feb', value: 920000 },
    { month: 'Mar', value: 780000 },
    { month: 'Apr', value: 1200000 },
    { month: 'May', value: 980000 },
    { month: 'Jun', value: 1400000 },
    { month: 'Jul', value: 1100000 },
    { month: 'Aug', value: 1600000 }
  ];

  const caseTypeData = [
    { name: 'Commercial', value: 35, color: '#3B82F6' },
    { name: 'Employment', value: 25, color: '#10B981' },
    { name: 'IP', value: 20, color: '#F59E0B' },
    { name: 'Compliance', value: 15, color: '#EF4444' },
    { name: 'Other', value: 5, color: '#6B7280' }
  ];

  const legalSpendData = [
    { month: 'Jan', external: 45000, internal: 25000 },
    { month: 'Feb', external: 52000, internal: 28000 },
    { month: 'Mar', external: 38000, internal: 22000 },
    { month: 'Apr', external: 67000, internal: 35000 },
    { month: 'May', external: 41000, internal: 26000 },
    { month: 'Jun', external: 58000, internal: 32000 },
    { month: 'Jul', external: 49000, internal: 29000 },
    { month: 'Aug', external: 73000, internal: 38000 }
  ];

  const complianceScoreData = [
    { month: 'Jan', score: 88 },
    { month: 'Feb', score: 90 },
    { month: 'Mar', score: 87 },
    { month: 'Apr', score: 92 },
    { month: 'May', score: 89 },
    { month: 'Jun', score: 94 },
    { month: 'Jul', score: 91 },
    { month: 'Aug', score: 94 }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Legal Analytics & Insights</h2>
          <p className="text-muted-foreground">Comprehensive legal operations reporting and performance metrics</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm">
            <Calendar className="h-4 w-4 mr-2" />
            Date Range
          </Button>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Key Performance Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Contract Portfolio</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${((metrics?.contracts.total_value || 0) / 1000000).toFixed(1)}M</div>
            <p className="text-xs text-muted-foreground">
              <TrendingUp className="h-3 w-3 inline mr-1" />
              +12% from last quarter
            </p>
            <Progress value={75} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Case Success Rate</CardTitle>
            <Scale className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics?.cases.success_rate || 0}%</div>
            <p className="text-xs text-muted-foreground">
              <Target className="h-3 w-3 inline mr-1" />
              Above industry average
            </p>
            <Progress value={metrics?.cases.success_rate || 0} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Legal Spend</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${((metrics?.cases.total_legal_spend || 0) / 1000).toFixed(0)}K</div>
            <p className="text-xs text-muted-foreground">
              <TrendingUp className="h-3 w-3 inline mr-1" />
              Within budget target
            </p>
            <Progress value={65} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Compliance Score</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics?.compliance.overall_score || 0}%</div>
            <p className="text-xs text-muted-foreground">
              <TrendingUp className="h-3 w-3 inline mr-1" />
              +2% improvement
            </p>
            <Progress value={metrics?.compliance.overall_score || 0} className="mt-2" />
          </CardContent>
        </Card>
      </div>

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Contract Value Trend */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Contract Value Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={contractValueData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis tickFormatter={(value) => `$${(value / 1000)}K`} />
                <Tooltip formatter={(value) => [`$${Number(value).toLocaleString()}`, 'Contract Value']} />
                <Line type="monotone" dataKey="value" stroke="#3B82F6" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Case Types Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Case Types Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={caseTypeData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {caseTypeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Legal Spend Analysis */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Legal Spend Analysis</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={legalSpendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis tickFormatter={(value) => `$${(value / 1000)}K`} />
                <Tooltip formatter={(value) => [`$${Number(value).toLocaleString()}`, '']} />
                <Bar dataKey="external" stackId="a" fill="#EF4444" name="External Counsel" />
                <Bar dataKey="internal" stackId="a" fill="#3B82F6" name="Internal Costs" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Compliance Score Trend */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Compliance Score Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={complianceScoreData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis domain={[80, 100]} tickFormatter={(value) => `${value}%`} />
                <Tooltip formatter={(value) => [`${value}%`, 'Compliance Score']} />
                <Line type="monotone" dataKey="score" stroke="#10B981" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Contract Metrics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between text-sm">
                <span>Total Active Contracts</span>
                <span className="font-medium">{metrics?.contracts.total || 0}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Expiring Next 30 Days</span>
                <span className="font-medium text-yellow-600">{metrics?.contracts.expiring_soon || 0}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Renewal Pipeline</span>
                <span className="font-medium">{metrics?.contracts.renewal_pipeline || 0}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Avg. Negotiation Time</span>
                <span className="font-medium">{metrics?.contracts.avg_negotiation_time || 0} days</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Case Metrics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between text-sm">
                <span>Total Cases</span>
                <span className="font-medium">{metrics?.cases.total || 0}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Active Cases</span>
                <span className="font-medium">{metrics?.cases.active || 0}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Avg. Resolution Time</span>
                <span className="font-medium">{metrics?.cases.avg_resolution_time || 0} days</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Success Rate</span>
                <span className="font-medium text-green-600">{metrics?.cases.success_rate || 0}%</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Compliance Metrics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between text-sm">
                <span>Total Items</span>
                <span className="font-medium">{metrics?.compliance.total_items || 0}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Compliant</span>
                <span className="font-medium text-green-600">{metrics?.compliance.compliant || 0}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Non-Compliant</span>
                <span className="font-medium text-red-600">{metrics?.compliance.non_compliant || 0}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>High Risk Items</span>
                <span className="font-medium text-orange-600">{metrics?.compliance.high_risk_items || 0}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default LegalAnalytics;