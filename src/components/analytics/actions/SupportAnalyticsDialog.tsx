import React, { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Label } from "@/components/ui/label";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { 
  MessageSquare, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  Star,
  TrendingUp,
  Users,
  Tag,
  ExternalLink
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface SupportAnalyticsDialogProps {
  children: React.ReactNode;
}

export const SupportAnalyticsDialog: React.FC<SupportAnalyticsDialogProps> = ({ children }) => {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();

  // Mock support analytics data
  const supportMetrics = [
    { label: 'Total Tickets', value: '1,247', change: '+12%', trend: 'up' },
    { label: 'Avg Response Time', value: '2.4h', change: '-15%', trend: 'down' },
    { label: 'Resolution Rate', value: '94.2%', change: '+3%', trend: 'up' },
    { label: 'Customer Satisfaction', value: '4.6/5', change: '+0.2', trend: 'up' }
  ];

  const ticketsByCategory = [
    { name: 'Login Issues', value: 32, color: '#3b82f6' },
    { name: 'Feature Questions', value: 28, color: '#10b981' },
    { name: 'Bug Reports', value: 18, color: '#f59e0b' },
    { name: 'Account Settings', value: 15, color: '#8b5cf6' },
    { name: 'Billing', value: 7, color: '#ef4444' }
  ];

  const responseTimeData = [
    { hour: '9AM', avgTime: 1.2, target: 2.0 },
    { hour: '10AM', avgTime: 1.8, target: 2.0 },
    { hour: '11AM', avgTime: 2.1, target: 2.0 },
    { hour: '12PM', avgTime: 3.2, target: 2.0 },
    { hour: '1PM', avgTime: 2.8, target: 2.0 },
    { hour: '2PM', avgTime: 1.9, target: 2.0 },
    { hour: '3PM', avgTime: 1.5, target: 2.0 },
    { hour: '4PM', avgTime: 1.7, target: 2.0 }
  ];

  const topIssues = [
    { issue: 'Password reset not working', count: 89, trend: '+15%' },
    { issue: 'Mobile app crashes on startup', count: 67, trend: '+8%' },
    { issue: 'Unable to upload files', count: 54, trend: '-5%' },
    { issue: 'Notification settings not saving', count: 43, trend: '+12%' },
    { issue: 'Export function timeout', count: 38, trend: '+3%' }
  ];

  const agentPerformance = [
    { name: 'Sarah Chen', tickets: 156, satisfaction: 4.8, avgTime: '1.8h' },
    { name: 'Mike Rodriguez', tickets: 142, satisfaction: 4.7, avgTime: '2.1h' },
    { name: 'Emily Johnson', tickets: 138, satisfaction: 4.6, avgTime: '2.3h' },
    { name: 'David Park', tickets: 134, satisfaction: 4.5, avgTime: '2.5h' }
  ];

  const handleViewFullReport = () => {
    toast({
      title: "Support Analytics",
      description: "Opening detailed support analytics dashboard...",
    });
    setOpen(false);
  };

  const handleExportSupportData = () => {
    toast({
      title: "Export Started",
      description: "Support analytics data is being exported to CSV.",
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[900px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            Support Analytics Dashboard
          </DialogTitle>
          <DialogDescription>
            Comprehensive support team performance and customer satisfaction metrics.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {supportMetrics.map((metric, index) => (
              <Card key={index}>
                <CardContent className="p-4">
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-muted-foreground">{metric.label}</p>
                    <div className="flex items-center justify-between">
                      <p className="text-xl font-bold">{metric.value}</p>
                      <Badge variant={metric.trend === 'up' ? 'default' : 'secondary'} className="text-xs">
                        {metric.change}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Tabs defaultValue="overview" className="space-y-4">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="performance">Performance</TabsTrigger>
              <TabsTrigger value="issues">Top Issues</TabsTrigger>
              <TabsTrigger value="agents">Team</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Ticket Categories */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Tag className="h-4 w-4" />
                      Tickets by Category
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={200}>
                      <PieChart>
                        <Pie
                          data={ticketsByCategory}
                          cx="50%"
                          cy="50%"
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                          label={({ name, value }) => `${name}: ${value}%`}
                        >
                          {ticketsByCategory.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                {/* Response Time Trends */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      Response Time vs Target
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={200}>
                      <LineChart data={responseTimeData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="hour" />
                        <YAxis />
                        <Tooltip />
                        <Line type="monotone" dataKey="avgTime" stroke="#3b82f6" strokeWidth={2} />
                        <Line type="monotone" dataKey="target" stroke="#ef4444" strokeDasharray="5 5" />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="performance" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Performance Metrics</CardTitle>
                  <CardDescription>Support team efficiency and quality indicators</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <Label className="text-sm font-medium">First Response Time</Label>
                      <div className="mt-2">
                        <div className="flex justify-between text-sm">
                          <span>Target: 2 hours</span>
                          <span>Actual: 1.8 hours</span>
                        </div>
                        <Progress value={90} className="mt-1" />
                      </div>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Resolution Time</Label>
                      <div className="mt-2">
                        <div className="flex justify-between text-sm">
                          <span>Target: 24 hours</span>
                          <span>Actual: 18.5 hours</span>
                        </div>
                        <Progress value={77} className="mt-1" />
                      </div>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Customer Satisfaction</Label>
                      <div className="mt-2">
                        <div className="flex justify-between text-sm">
                          <span>Target: 4.5/5</span>
                          <span>Actual: 4.6/5</span>
                        </div>
                        <Progress value={92} className="mt-1" />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="issues" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertCircle className="h-4 w-4" />
                    Most Common Issues
                  </CardTitle>
                  <CardDescription>Top support issues requiring attention</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {topIssues.map((issue, index) => (
                      <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <Badge variant="outline">#{index + 1}</Badge>
                          <div>
                            <p className="font-medium text-sm">{issue.issue}</p>
                            <p className="text-sm text-muted-foreground">{issue.count} reports</p>
                          </div>
                        </div>
                        <Badge variant={issue.trend.startsWith('+') ? 'destructive' : 'default'}>
                          {issue.trend}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="agents" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    Agent Performance
                  </CardTitle>
                  <CardDescription>Individual support team member metrics</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {agentPerformance.map((agent, index) => (
                      <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 bg-primary/10 rounded-full flex items-center justify-center">
                            <span className="text-sm font-medium">{agent.name.split(' ').map(n => n[0]).join('')}</span>
                          </div>
                          <div>
                            <p className="font-medium">{agent.name}</p>
                            <p className="text-sm text-muted-foreground">{agent.tickets} tickets resolved</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4 text-sm">
                          <div className="text-center">
                            <p className="font-medium">{agent.satisfaction}</p>
                            <p className="text-muted-foreground">Rating</p>
                          </div>
                          <div className="text-center">
                            <p className="font-medium">{agent.avgTime}</p>
                            <p className="text-muted-foreground">Avg Time</p>
                          </div>
                          <div className="flex">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star 
                                key={i} 
                                className={`h-4 w-4 ${i < Math.floor(agent.satisfaction) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
        
        <div className="flex justify-between pt-4 border-t">
          <Button variant="outline" onClick={handleExportSupportData}>
            Export Data
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Close
            </Button>
            <Button onClick={handleViewFullReport} className="flex items-center gap-2">
              <ExternalLink className="h-4 w-4" />
              View Full Dashboard
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};