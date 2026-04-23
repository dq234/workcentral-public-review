
import React, { useState } from 'react';
import { useSubscription } from '@/hooks/useSubscription';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar, Download, BarChart3, PieChart as PieChartIcon, TrendingUp, FileText, Filter } from 'lucide-react';
import { Separator } from '@/components/ui/separator';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

// Sample data - in a real app, this would come from your backend
const toolUsageData = [
  { name: 'Jan', CRM: 40, Email: 24, Project: 18, Accounting: 10 },
  { name: 'Feb', CRM: 30, Email: 28, Project: 20, Accounting: 15 },
  { name: 'Mar', CRM: 20, Email: 32, Project: 25, Accounting: 18 },
  { name: 'Apr', CRM: 27, Email: 23, Project: 30, Accounting: 20 },
  { name: 'May', CRM: 38, Email: 30, Project: 22, Accounting: 22 },
  { name: 'Jun', CRM: 42, Email: 34, Project: 28, Accounting: 24 },
];

const toolDistributionData = [
  { name: 'CRM', value: 35 },
  { name: 'Email', value: 25 },
  { name: 'Project Management', value: 20 },
  { name: 'Accounting', value: 10 },
  { name: 'HR', value: 5 },
  { name: 'Marketing', value: 5 },
];

const userActivityData = [
  { name: 'Mon', activity: 120 },
  { name: 'Tue', activity: 150 },
  { name: 'Wed', activity: 180 },
  { name: 'Thu', activity: 90 },
  { name: 'Fri', activity: 200 },
  { name: 'Sat', activity: 40 },
  { name: 'Sun', activity: 30 },
];

const costSavingsData = [
  { name: 'Jan', actual: 4000, projected: 5500 },
  { name: 'Feb', actual: 3800, projected: 5300 },
  { name: 'Mar', actual: 3900, projected: 5400 },
  { name: 'Apr', actual: 3700, projected: 5200 },
  { name: 'May', actual: 3600, projected: 5100 },
  { name: 'Jun', actual: 3500, projected: 5000 },
];

const AnalyticsTool: React.FC = () => {
  const [dateRange, setDateRange] = useState('last6Months');
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Advanced Analytics</h1>
          <p className="text-muted-foreground">Gain insights into your digital tools usage and performance</p>
        </div>
        <div className="flex items-center gap-2">
          <Select defaultValue={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select time period" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="last30Days">Last 30 Days</SelectItem>
              <SelectItem value="last3Months">Last 3 Months</SelectItem>
              <SelectItem value="last6Months">Last 6 Months</SelectItem>
              <SelectItem value="lastYear">Last Year</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" className="gap-2">
            <Download className="h-4 w-4" />
            Export
          </Button>
          <Button variant="outline" className="gap-2">
            <Filter className="h-4 w-4" />
            Filters
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Tools</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">9</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-500">↑ 12%</span> from last month
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Active Users</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">24</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-500">↑ 8%</span> from last month
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Usage Time</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">128 hrs</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-500">↑ 18%</span> from last month
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Cost Savings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">$3,520</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-500">↑ 15%</span> from last month
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" /> 
            Overview
          </TabsTrigger>
          <TabsTrigger value="tools" className="flex items-center gap-2">
            <PieChartIcon className="h-4 w-4" /> 
            Tool Analytics
          </TabsTrigger>
          <TabsTrigger value="users" className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4" /> 
            User Activity
          </TabsTrigger>
          <TabsTrigger value="reports" className="flex items-center gap-2">
            <FileText className="h-4 w-4" /> 
            Reports
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview" className="space-y-4 mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Tool Usage Over Time</CardTitle>
              <CardDescription>Comparison of usage statistics across different tools</CardDescription>
            </CardHeader>
            <CardContent className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={toolUsageData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Area type="monotone" dataKey="CRM" stackId="1" stroke="#8884d8" fill="#8884d8" />
                  <Area type="monotone" dataKey="Email" stackId="1" stroke="#82ca9d" fill="#82ca9d" />
                  <Area type="monotone" dataKey="Project" stackId="1" stroke="#ffc658" fill="#ffc658" />
                  <Area type="monotone" dataKey="Accounting" stackId="1" stroke="#ff8042" fill="#ff8042" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Tool Distribution</CardTitle>
                <CardDescription>Usage percentage by tool</CardDescription>
              </CardHeader>
              <CardContent className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={toolDistributionData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {toolDistributionData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Cost Savings Analysis</CardTitle>
                <CardDescription>Actual vs projected costs without digital tools</CardDescription>
              </CardHeader>
              <CardContent className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={costSavingsData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip formatter={(value) => [`$${value}`, 'Amount']}/>
                    <Legend />
                    <Line type="monotone" dataKey="projected" stroke="#ff7300" name="Projected Cost" />
                    <Line type="monotone" dataKey="actual" stroke="#387908" name="Actual Cost" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        
        <TabsContent value="tools" className="space-y-4 mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Individual Tool Analytics</CardTitle>
              <CardDescription>Detailed usage metrics for each digital tool</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {['CRM', 'Email', 'Project Management', 'Accounting', 'HR', 'Marketing'].map((tool) => (
                  <Card key={tool} className="border-blue-100 hover:border-blue-300 transition-colors cursor-pointer">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base">{tool}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex justify-between mb-2">
                        <span className="text-sm text-muted-foreground">Usage</span>
                        <span className="font-medium text-muted-foreground">—</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2.5">
                        <div 
                          className="bg-primary h-2.5 rounded-full" 
                          style={{ width: '0%' }}
                        ></div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="users" className="space-y-4 mt-4">
          <Card>
            <CardHeader>
              <CardTitle>User Activity</CardTitle>
              <CardDescription>Weekly user engagement across all tools</CardDescription>
            </CardHeader>
            <CardContent className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={userActivityData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="activity" fill="#8884d8" name="Activity Count" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>User Insights</CardTitle>
              <CardDescription>AI-powered insights based on user behavior</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-4 border border-blue-100 bg-blue-50 rounded-lg">
                  <div className="flex items-start gap-3">
                    <div className="bg-blue-600 p-2 rounded-full">
                      <BarChart3 className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <h3 className="font-medium text-blue-900">CRM Usage Pattern</h3>
                      <p className="text-sm text-blue-700 mt-1">
                        CRM usage peaks on Mondays and Thursdays. Consider scheduling team training sessions on those days for maximum impact.
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="p-4 border border-green-100 bg-green-50 rounded-lg">
                  <div className="flex items-start gap-3">
                    <div className="bg-green-600 p-2 rounded-full">
                      <TrendingUp className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <h3 className="font-medium text-green-900">Productivity Insight</h3>
                      <p className="text-sm text-green-700 mt-1">
                        Your team completes 23% more tasks when using Project Management tool alongside the CRM. Consider integrating these workflows.
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="p-4 border border-amber-100 bg-amber-50 rounded-lg">
                  <div className="flex items-start gap-3">
                    <div className="bg-amber-600 p-2 rounded-full">
                      <Calendar className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <h3 className="font-medium text-amber-900">Seasonal Trend</h3>
                      <p className="text-sm text-amber-700 mt-1">
                        Email marketing tool usage increases by 40% at the end of each quarter. Consider allocating more resources during these periods.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="reports" className="space-y-4 mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Available Reports</CardTitle>
              <CardDescription>Download detailed reports for your business tools</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { name: 'Monthly Usage Summary', date: '2023-06-01', type: 'PDF' },
                  { name: 'User Activity Report', date: '2023-06-15', type: 'XLSX' },
                  { name: 'Tool Performance Analysis', date: '2023-05-30', type: 'PDF' },
                  { name: 'Cost Savings Report', date: '2023-05-25', type: 'PPTX' },
                  { name: 'ROI Analysis', date: '2023-05-20', type: 'PDF' },
                ].map((report, index) => (
                  <div key={index} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                    <div>
                      <h3 className="font-medium">{report.name}</h3>
                      <p className="text-sm text-muted-foreground">Generated: {report.date}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded font-medium">
                        {report.type}
                      </span>
                      <Button variant="outline" size="sm">
                        <Download className="h-4 w-4 mr-2" /> Download
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AnalyticsTool;
