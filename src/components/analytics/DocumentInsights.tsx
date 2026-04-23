import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Area, AreaChart
} from 'recharts';
import { 
  FileText, TrendingUp, Clock, CheckCircle, AlertTriangle, 
  Download, Eye, Edit, Share2 
} from 'lucide-react';

interface DocumentInsightsProps {
  dateRange: string;
}

export const DocumentInsights: React.FC<DocumentInsightsProps> = ({ dateRange }) => {
  const documentVolumeData = [
    { month: 'Jan', created: 145, signed: 142, pending: 3 },
    { month: 'Feb', created: 168, signed: 165, pending: 3 },
    { month: 'Mar', created: 192, signed: 187, pending: 5 },
    { month: 'Apr', created: 178, signed: 173, pending: 5 },
    { month: 'May', created: 203, signed: 198, pending: 5 },
    { month: 'Jun', created: 221, signed: 216, pending: 5 }
  ];

  const documentTypeData = [
    { name: 'Contracts', value: 342, color: '#3B82F6', change: '+12%' },
    { name: 'NDAs', value: 156, color: '#10B981', change: '+8%' },
    { name: 'Agreements', value: 98, color: '#F59E0B', change: '+5%' },
    { name: 'Proposals', value: 67, color: '#EF4444', change: '+15%' },
    { name: 'Others', value: 45, color: '#8B5CF6', change: '+3%' }
  ];

  const processingTimeData = [
    { day: 'Mon', avgTime: 2.3, target: 2.0 },
    { day: 'Tue', avgTime: 1.8, target: 2.0 },
    { day: 'Wed', avgTime: 2.1, target: 2.0 },
    { day: 'Thu', avgTime: 1.9, target: 2.0 },
    { day: 'Fri', avgTime: 2.4, target: 2.0 },
    { day: 'Sat', avgTime: 1.7, target: 2.0 },
    { day: 'Sun', avgTime: 1.5, target: 2.0 }
  ];

  const signatureMetrics = [
    { metric: 'Total Signatures', value: '1,247', change: '+18%', trend: 'up' },
    { metric: 'Avg. Time to Sign', value: '4.2h', change: '-23%', trend: 'down' },
    { metric: 'Completion Rate', value: '97.8%', change: '+2.1%', trend: 'up' },
    { metric: 'Bounce Rate', value: '2.2%', change: '-1.1%', trend: 'down' }
  ];

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Documents</p>
                <p className="text-2xl font-bold">1,247</p>
                <div className="flex items-center gap-1 mt-1">
                  <TrendingUp className="h-3 w-3 text-green-600" />
                  <span className="text-xs text-green-600">+18% from last month</span>
                </div>
              </div>
              <FileText className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Avg. Processing Time</p>
                <p className="text-2xl font-bold">1.9h</p>
                <div className="flex items-center gap-1 mt-1">
                  <TrendingUp className="h-3 w-3 text-green-600" />
                  <span className="text-xs text-green-600">15% faster</span>
                </div>
              </div>
              <Clock className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Completion Rate</p>
                <p className="text-2xl font-bold">97.8%</p>
                <div className="flex items-center gap-1 mt-1">
                  <TrendingUp className="h-3 w-3 text-green-600" />
                  <span className="text-xs text-green-600">+2.1%</span>
                </div>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Pending Review</p>
                <p className="text-2xl font-bold">23</p>
                <div className="flex items-center gap-1 mt-1">
                  <AlertTriangle className="h-3 w-3 text-yellow-600" />
                  <span className="text-xs text-yellow-600">Requires attention</span>
                </div>
              </div>
              <Eye className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Document Volume Trends</CardTitle>
            <CardDescription>Monthly document creation and completion rates</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={documentVolumeData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Area 
                  type="monotone" 
                  dataKey="created" 
                  stackId="1"
                  stroke="#3B82F6" 
                  fill="#3B82F6" 
                  fillOpacity={0.8}
                  name="Created"
                />
                <Area 
                  type="monotone" 
                  dataKey="signed" 
                  stackId="1"
                  stroke="#10B981" 
                  fill="#10B981" 
                  fillOpacity={0.8}
                  name="Completed"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Document Types Distribution</CardTitle>
            <CardDescription>Breakdown by document category</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={documentTypeData}
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(1)}%`}
                >
                  {documentTypeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Processing Time & Signature Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Processing Time Analysis</CardTitle>
            <CardDescription>Daily average processing time vs target</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={processingTimeData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis label={{ value: 'Hours', angle: -90, position: 'insideLeft' }} />
                <Tooltip />
                <Line 
                  type="monotone" 
                  dataKey="avgTime" 
                  stroke="#3B82F6" 
                  strokeWidth={2}
                  name="Average Time"
                />
                <Line 
                  type="monotone" 
                  dataKey="target" 
                  stroke="#EF4444" 
                  strokeDasharray="5 5"
                  name="Target"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Signature Metrics</CardTitle>
            <CardDescription>Key performance indicators</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {signatureMetrics.map((metric, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                <div>
                  <p className="text-sm font-medium">{metric.metric}</p>
                  <p className="text-lg font-bold">{metric.value}</p>
                </div>
                <Badge variant={metric.trend === 'up' ? 'default' : 'secondary'}>
                  {metric.change}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Action Items */}
      <Card>
        <CardHeader>
          <CardTitle>Document Insights Actions</CardTitle>
          <CardDescription>Quick actions based on current analytics</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" className="flex items-center gap-2">
              <Download className="h-4 w-4" />
              Export Insights Report
            </Button>
            <Button variant="outline" size="sm" className="flex items-center gap-2">
              <Edit className="h-4 w-4" />
              Configure Alerts
            </Button>
            <Button variant="outline" size="sm" className="flex items-center gap-2">
              <Share2 className="h-4 w-4" />
              Share Dashboard
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};