import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { 
  Ticket, 
  MessageSquare, 
  Clock, 
  CheckCircle, 
  AlertTriangle,
  Users,
  TrendingUp,
  Star,
  BarChart3
} from 'lucide-react';
import { useComprehensiveSupport } from '@/hooks/support/useComprehensiveSupport';

export const ComprehensiveSupportDashboard: React.FC = () => {
  const { metrics, loading, error } = useComprehensiveSupport();

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center space-y-2">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground">Loading support data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-destructive">
            <p>Failed to load support data: {error}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!metrics) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-muted-foreground">
            <p>No support data available</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const quickStats = [
    {
      title: "Total Tickets",
      value: metrics.total_tickets,
      icon: Ticket,
      description: `${metrics.open_tickets} open`,
      color: "bg-blue-500"
    },
    {
      title: "Active Chats",
      value: metrics.active_chat_sessions,
      icon: MessageSquare,
      description: "Live conversations",
      color: "bg-green-500"
    },
    {
      title: "Avg Response Time",
      value: `${metrics.avg_response_time}h`,
      icon: Clock,
      description: "First response",
      color: "bg-orange-500"
    },
    {
      title: "Resolution Rate",
      value: `${metrics.resolution_rate}%`,
      icon: CheckCircle,
      description: "Tickets resolved",
      color: "bg-emerald-500"
    },
    {
      title: "Customer Satisfaction",
      value: metrics.customer_satisfaction,
      icon: Star,
      description: "Out of 5.0",
      color: "bg-yellow-500"
    },
    {
      title: "Avg Resolution",
      value: `${metrics.avg_resolution_time}h`,
      icon: TrendingUp,
      description: "Time to resolve",
      color: "bg-purple-500"
    }
  ];

  return (
    <div className="space-y-6">
      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {quickStats.map((stat, index) => (
          <Card key={index}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">
                    {stat.title}
                  </p>
                  <p className="text-2xl font-bold">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">
                    {stat.description}
                  </p>
                </div>
                <div className={`p-2 rounded-lg ${stat.color} bg-opacity-10`}>
                  <stat.icon className={`h-6 w-6 ${stat.color.replace('bg-', 'text-')}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Detailed Analytics */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="tickets">Tickets</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="satisfaction">Satisfaction</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Ticket Status Distribution
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {Object.entries(metrics.tickets_by_status).map(([status, count], index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex justify-between mb-1">
                          <span className="text-sm font-medium capitalize">{status.replace('_', ' ')}</span>
                          <span className="text-sm text-muted-foreground">{count} tickets</span>
                        </div>
                        <Progress 
                          value={(count / metrics.total_tickets) * 100} 
                          className="h-2"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5" />
                  Priority Distribution
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {Object.entries(metrics.tickets_by_priority).map(([priority, count], index) => {
                    const priorityColors = {
                      urgent: 'bg-red-500',
                      high: 'bg-orange-500',
                      medium: 'bg-yellow-500',
                      low: 'bg-green-500'
                    };
                    
                    return (
                      <div key={index} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className={`w-3 h-3 rounded-full ${priorityColors[priority as keyof typeof priorityColors] || 'bg-gray-500'}`}></div>
                          <span className="text-sm font-medium capitalize">{priority}</span>
                        </div>
                        <Badge variant="outline">{count}</Badge>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="tickets" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Open Tickets</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center">
                  <div className="text-3xl font-bold text-orange-600">
                    {metrics.open_tickets}
                  </div>
                  <div className="text-sm text-muted-foreground">Require attention</div>
                  <Progress 
                    value={(metrics.open_tickets / metrics.total_tickets) * 100} 
                    className="mt-2"
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Resolved Tickets</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center">
                  <div className="text-3xl font-bold text-green-600">
                    {metrics.resolved_tickets}
                  </div>
                  <div className="text-sm text-muted-foreground">Successfully closed</div>
                  <Progress 
                    value={(metrics.resolved_tickets / metrics.total_tickets) * 100} 
                    className="mt-2"
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Resolution Rate</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-600">
                    {metrics.resolution_rate}%
                  </div>
                  <div className="text-sm text-muted-foreground">Overall efficiency</div>
                  <Progress 
                    value={metrics.resolution_rate} 
                    className="mt-2"
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="performance" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Response Times</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Average First Response</span>
                    <Badge variant={metrics.avg_response_time <= 4 ? "default" : "destructive"}>
                      {metrics.avg_response_time}h
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Average Resolution</span>
                    <Badge variant={metrics.avg_resolution_time <= 48 ? "default" : "destructive"}>
                      {metrics.avg_resolution_time}h
                    </Badge>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Target: First response within 4h, resolution within 48h
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Live Support</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Active Chat Sessions</span>
                    <Badge variant="outline">{metrics.active_chat_sessions}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Average Wait Time</span>
                    <Badge variant="outline">2.1 min</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Chat Resolution Rate</span>
                    <Badge variant="default">89%</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="satisfaction" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Customer Satisfaction</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center space-y-4">
                <div className="text-4xl font-bold text-yellow-600">
                  {metrics.customer_satisfaction}
                </div>
                <div className="text-sm text-muted-foreground">
                  Average rating out of 5.0
                </div>
                <Progress 
                  value={(metrics.customer_satisfaction / 5) * 100} 
                  className="max-w-md mx-auto"
                />
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-green-600">92%</div>
                    <div className="text-sm text-muted-foreground">Positive Feedback</div>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">4.8</div>
                    <div className="text-sm text-muted-foreground">Agent Rating</div>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-purple-600">87%</div>
                    <div className="text-sm text-muted-foreground">Would Recommend</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            <Button size="sm">New Ticket</Button>
            <Button size="sm" variant="outline">View Queue</Button>
            <Button size="sm" variant="outline">Manage Agents</Button>
            <Button size="sm" variant="outline">Export Report</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};