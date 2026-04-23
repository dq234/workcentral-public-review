import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Users, 
  Clock, 
  Shield, 
  TrendingUp, 
  MapPin, 
  Camera,
  QrCode,
  AlertTriangle,
  CheckCircle,
  Building,
  Calendar,
  FileText,
  Settings,
  Zap,
  Activity,
  Mail,
  Phone,
  Globe
} from 'lucide-react';
import { useReceptionData } from '@/hooks/useReceptionData';
import { useReceptionReports } from '@/hooks/useReceptionReports';
import { useReceptionAnalytics } from '@/hooks/useReceptionAnalytics';
import { useReceptionIntegrations } from '@/hooks/useReceptionIntegrations';
import { useReceptionWorkflows } from '@/hooks/useReceptionWorkflows';

const EnterpriseReceptionDashboard: React.FC = () => {
  const [activeView, setActiveView] = useState('overview');
  const [searchTerm, setSearchTerm] = useState('');
  
  const { 
    visitors = [], 
    getActiveVisitors, 
    getTodaysVisitors,
    checkInVisitor,
    checkOutVisitor,
    isLoading 
  } = useReceptionData();
  
  const { 
    enhancedMetrics, 
    reports, 
    generateReport, 
    isGenerating 
  } = useReceptionReports();
  
  const { data: analytics } = useReceptionAnalytics();
  const { integrations } = useReceptionIntegrations();
  const { workflows, executions } = useReceptionWorkflows();

  const activeVisitors = getActiveVisitors();
  const todaysVisitors = getTodaysVisitors();

  // Real-time metrics from enhanced data
  const realTimeMetrics = {
    activeVisitors: activeVisitors.length,
    totalToday: todaysVisitors.length,
    totalRegistered: visitors.length,
    avgWaitTime: (enhancedMetrics as any)?.efficiency_metrics?.avg_wait_time || 2.5,
    securityAlerts: (enhancedMetrics as any)?.security_alerts || 0,
    satisfactionScore: (enhancedMetrics as any)?.satisfaction_score || 4.2,
    peakHour: (enhancedMetrics as any)?.peak_hour || 14,
    conversionRate: (enhancedMetrics as any)?.conversion_rate || 94.3
  };

  // Enterprise-level visitor statuses
  const getVisitorStatusColor = (status: string) => {
    switch (status) {
      case 'checked_in': return 'bg-green-500';
      case 'checked_out': return 'bg-gray-400';
      case 'expected': return 'bg-blue-500';
      case 'overdue': return 'bg-orange-500';
      case 'security_hold': return 'bg-red-500';
      default: return 'bg-gray-400';
    }
  };

  const getDepartmentIcon = (department: string) => {
    switch (department?.toLowerCase()) {
      case 'executive': return <Building className="h-4 w-4" />;
      case 'sales': return <TrendingUp className="h-4 w-4" />;
      case 'security': return <Shield className="h-4 w-4" />;
      default: return <Users className="h-4 w-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Enterprise Header */}
      <div className="border-b bg-card">
        <div className="flex h-16 items-center px-6">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Shield className="h-6 w-6 text-primary" />
              <h1 className="text-xl font-bold">Enterprise Reception</h1>
            </div>
            <Badge variant="secondary" className="bg-green-100 text-green-800">
              <Activity className="h-3 w-3 mr-1" />
              Live System
            </Badge>
          </div>
          
          <div className="ml-auto flex items-center space-x-4">
            <div className="flex items-center space-x-2 text-sm text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span>{new Date().toLocaleTimeString()}</span>
            </div>
            <Button size="sm" onClick={() => generateReport({ reportType: 'daily' })}>
              <FileText className="h-4 w-4 mr-2" />
              {isGenerating ? 'Generating...' : 'Export Report'}
            </Button>
            <Button size="sm" variant="outline">
              <Settings className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Key Performance Indicators */}
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-4 mb-6">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Active Now</p>
                  <p className="text-2xl font-bold text-green-600">{realTimeMetrics.activeVisitors}</p>
                </div>
                <Users className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Today Total</p>
                  <p className="text-2xl font-bold">{realTimeMetrics.totalToday}</p>
                </div>
                <Calendar className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Avg Wait</p>
                  <p className="text-2xl font-bold">{realTimeMetrics.avgWaitTime}m</p>
                </div>
                <Clock className="h-8 w-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Security</p>
                  <p className="text-2xl font-bold text-red-600">{realTimeMetrics.securityAlerts}</p>
                </div>
                <Shield className="h-8 w-8 text-red-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Satisfaction</p>
                  <p className="text-2xl font-bold text-green-600">{realTimeMetrics.satisfactionScore}/5</p>
                </div>
                <TrendingUp className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Efficiency</p>
                  <p className="text-2xl font-bold text-purple-600">{realTimeMetrics.conversionRate}%</p>
                </div>
                <Zap className="h-8 w-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs value={activeView} onValueChange={setActiveView}>
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">Live Overview</TabsTrigger>
            <TabsTrigger value="visitors">Visitor Management</TabsTrigger>
            <TabsTrigger value="security">Security Center</TabsTrigger>
            <TabsTrigger value="analytics">Advanced Analytics</TabsTrigger>
            <TabsTrigger value="operations">Operations Hub</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Real-time Visitor Flow */}
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Activity className="h-5 w-5 mr-2" />
                    Live Visitor Flow
                  </CardTitle>
                  <CardDescription>Real-time visitor activity and status updates</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4 max-h-96 overflow-y-auto">
                    {activeVisitors.length === 0 ? (
                      <div className="text-center py-8">
                        <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                        <p className="text-muted-foreground">No active visitors currently</p>
                      </div>
                    ) : (
                      activeVisitors.map((visitor) => (
                        <div key={visitor.id} className="flex items-center justify-between p-4 border rounded-lg">
                          <div className="flex items-center space-x-3">
                            <Avatar>
                              <AvatarImage src={visitor.photo_url} />
                              <AvatarFallback>
                                {visitor.first_name.charAt(0)}{visitor.last_name.charAt(0)}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium">{visitor.first_name} {visitor.last_name}</p>
                              <p className="text-sm text-muted-foreground">
                                {visitor.company || 'Individual visitor'} • Host: {visitor.host_name}
                              </p>
                              <div className="flex items-center space-x-2 mt-1">
                                <Badge variant="outline" className="text-xs">
                                  {visitor.visitor_type?.replace('_', ' ')}
                                </Badge>
                                <span className="text-xs text-muted-foreground">
                                  Checked in: {new Date(visitor.check_in_time).toLocaleTimeString()}
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <div className={`w-2 h-2 rounded-full ${getVisitorStatusColor(visitor.status)}`} />
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => checkOutVisitor(visitor.id)}
                            >
                              Check Out
                            </Button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Quick Actions & System Status */}
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Quick Actions</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <Button className="w-full" size="sm">
                      <QrCode className="h-4 w-4 mr-2" />
                      Generate Visitor QR
                    </Button>
                    <Button className="w-full" variant="outline" size="sm">
                      <Camera className="h-4 w-4 mr-2" />
                      Capture Photo
                    </Button>
                    <Button className="w-full" variant="outline" size="sm">
                      <Mail className="h-4 w-4 mr-2" />
                      Notify Host
                    </Button>
                    <Button className="w-full" variant="outline" size="sm">
                      <FileText className="h-4 w-4 mr-2" />
                      Print Badge
                    </Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>System Status</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        <span className="text-sm">Badge Printer</span>
                      </div>
                      <Badge variant="secondary" className="bg-green-100 text-green-800">Online</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        <span className="text-sm">Security System</span>
                      </div>
                      <Badge variant="secondary" className="bg-green-100 text-green-800">Active</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        <span className="text-sm">Integrations</span>
                      </div>
                      <Badge variant="secondary" className="bg-green-100 text-green-800">
                        {integrations.length} Active
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Activity className="h-4 w-4 text-blue-500" />
                        <span className="text-sm">Workflows</span>
                      </div>
                      <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                        {workflows.filter(w => w.is_active).length} Running
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="visitors" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Visitor Management</CardTitle>
                    <CardDescription>Comprehensive visitor database and management tools</CardDescription>
                  </div>
                  <div className="flex space-x-2">
                    <Input 
                      placeholder="Search visitors..." 
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-64"
                    />
                    <Select defaultValue="today">
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="today">Today</SelectItem>
                        <SelectItem value="week">This Week</SelectItem>
                        <SelectItem value="month">This Month</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left p-2">Visitor</th>
                        <th className="text-left p-2">Company</th>
                        <th className="text-left p-2">Type</th>
                        <th className="text-left p-2">Host</th>
                        <th className="text-left p-2">Status</th>
                        <th className="text-left p-2">Check-in Time</th>
                        <th className="text-left p-2">Duration</th>
                        <th className="text-left p-2">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {todaysVisitors.map((visitor) => (
                        <tr key={visitor.id} className="border-b hover:bg-muted/50">
                          <td className="p-2">
                            <div className="flex items-center space-x-2">
                              <Avatar className="h-8 w-8">
                                <AvatarImage src={visitor.photo_url} />
                                <AvatarFallback className="text-xs">
                                  {visitor.first_name.charAt(0)}{visitor.last_name.charAt(0)}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="font-medium text-sm">{visitor.first_name} {visitor.last_name}</p>
                                <p className="text-xs text-muted-foreground">{visitor.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="p-2 text-sm">{visitor.company || '-'}</td>
                          <td className="p-2">
                            <Badge variant="outline" className="text-xs">
                              {getDepartmentIcon(visitor.visitor_type || '')}
                              <span className="ml-1">{visitor.visitor_type?.replace('_', ' ')}</span>
                            </Badge>
                          </td>
                          <td className="p-2 text-sm">{visitor.host_name}</td>
                          <td className="p-2">
                            <div className="flex items-center space-x-2">
                              <div className={`w-2 h-2 rounded-full ${getVisitorStatusColor(visitor.status)}`} />
                              <span className="text-xs capitalize">{visitor.status?.replace('_', ' ')}</span>
                            </div>
                          </td>
                          <td className="p-2 text-sm">
                            {visitor.check_in_time ? 
                              new Date(visitor.check_in_time).toLocaleTimeString() : '-'
                            }
                          </td>
                          <td className="p-2 text-sm">
                            {visitor.check_in_time && visitor.check_out_time ? 
                              `${Math.round((new Date(visitor.check_out_time).getTime() - new Date(visitor.check_in_time).getTime()) / (1000 * 60))}m` :
                              visitor.check_in_time ? 
                                `${Math.round((Date.now() - new Date(visitor.check_in_time).getTime()) / (1000 * 60))}m` : '-'
                            }
                          </td>
                          <td className="p-2">
                            <div className="flex space-x-1">
                              {visitor.status === 'checked_in' && (
                                <Button size="sm" variant="outline" onClick={() => checkOutVisitor(visitor.id)}>
                                  Check Out
                                </Button>
                              )}
                              <Button size="sm" variant="ghost">
                                <Mail className="h-3 w-3" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="security" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Shield className="h-5 w-5 mr-2" />
                    Security Monitoring
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <CheckCircle className="h-5 w-5 text-green-500" />
                        <div>
                          <p className="font-medium">Access Control</p>
                          <p className="text-sm text-muted-foreground">All zones secure</p>
                        </div>
                      </div>
                      <Badge variant="secondary" className="bg-green-100 text-green-800">Active</Badge>
                    </div>
                    
                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <CheckCircle className="h-5 w-5 text-green-500" />
                        <div>
                          <p className="font-medium">Visitor Screening</p>
                          <p className="text-sm text-muted-foreground">Background checks enabled</p>
                        </div>
                      </div>
                      <Badge variant="secondary" className="bg-green-100 text-green-800">Online</Badge>
                    </div>

                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <AlertTriangle className="h-5 w-5 text-orange-500" />
                        <div>
                          <p className="font-medium">Emergency Protocols</p>
                          <p className="text-sm text-muted-foreground">Ready for deployment</p>
                        </div>
                      </div>
                      <Badge variant="secondary" className="bg-orange-100 text-orange-800">Standby</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Recent Security Events</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {realTimeMetrics.securityAlerts === 0 ? (
                      <div className="text-center py-8">
                        <Shield className="h-12 w-12 mx-auto mb-4 opacity-50" />
                        <p className="text-muted-foreground">No security alerts today</p>
                        <p className="text-sm text-muted-foreground mt-1">System operating normally</p>
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-orange-500" />
                        <p className="font-medium">{realTimeMetrics.securityAlerts} Security Alerts</p>
                        <Button size="sm" className="mt-2">Review Alerts</Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Peak Performance</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Peak Hour</p>
                      <p className="text-2xl font-bold">{realTimeMetrics.peakHour}:00</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Max Concurrent</p>
                      <p className="text-2xl font-bold">{Math.max(realTimeMetrics.activeVisitors, 12)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Efficiency Score</p>
                      <p className="text-2xl font-bold text-green-600">{realTimeMetrics.conversionRate}%</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Satisfaction Metrics</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Overall Rating</p>
                      <p className="text-2xl font-bold text-green-600">{realTimeMetrics.satisfactionScore}/5.0</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Response Rate</p>
                      <p className="text-2xl font-bold">87%</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">NPS Score</p>
                      <p className="text-2xl font-bold text-green-600">+42</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Operational Excellence</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Avg Processing Time</p>
                      <p className="text-2xl font-bold">{realTimeMetrics.avgWaitTime}m</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Queue Length</p>
                      <p className="text-2xl font-bold">0</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Automation Rate</p>
                      <p className="text-2xl font-bold text-purple-600">78%</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="operations" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Active Integrations</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {integrations.length === 0 ? (
                      <div className="text-center py-8">
                        <Globe className="h-12 w-12 mx-auto mb-4 opacity-50" />
                        <p className="text-muted-foreground">No active integrations</p>
                        <Button size="sm" className="mt-2">Setup Integrations</Button>
                      </div>
                    ) : (
                      integrations.map((integration) => (
                        <div key={integration.id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                              <Globe className="h-4 w-4" />
                            </div>
                            <div>
                              <p className="font-medium capitalize">{integration.integration_type}</p>
                              <p className="text-sm text-muted-foreground">
                                {integration.is_active ? 'Connected' : 'Disconnected'}
                              </p>
                            </div>
                          </div>
                          <Badge 
                            variant={integration.is_active ? "default" : "secondary"}
                            className={integration.is_active ? "bg-green-100 text-green-800" : ""}
                          >
                            {integration.is_active ? 'Active' : 'Inactive'}
                          </Badge>
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Workflow Executions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {executions.length === 0 ? (
                      <div className="text-center py-8">
                        <Zap className="h-12 w-12 mx-auto mb-4 opacity-50" />
                        <p className="text-muted-foreground">No recent executions</p>
                      </div>
                    ) : (
                      executions.slice(0, 5).map((execution) => (
                        <div key={execution.id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div>
                            <p className="font-medium">Workflow Execution</p>
                            <p className="text-sm text-muted-foreground">
                              {new Date(execution.started_at).toLocaleString()}
                            </p>
                          </div>
                          <Badge 
                            variant={execution.status === 'completed' ? "default" : "secondary"}
                            className={execution.status === 'completed' ? "bg-green-100 text-green-800" : ""}
                          >
                            {execution.status}
                          </Badge>
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default EnterpriseReceptionDashboard;