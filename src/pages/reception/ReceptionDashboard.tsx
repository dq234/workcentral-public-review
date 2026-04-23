import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { 
  Users, 
  UserCheck, 
  Clock, 
  Shield, 
  Plus, 
  Search, 
  Calendar,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { useReceptionData } from '@/hooks/useReceptionData';
import { useReceptionAnalytics } from '@/hooks/useReceptionAnalytics';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export default function ReceptionDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [isCheckInOpen, setIsCheckInOpen] = useState(false);
  const [isPreregOpen, setIsPreregOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const { 
    visitors = [], 
    preregistrations = [], 
    securityChecks = [],
    isLoading,
    checkInVisitor,
    checkOutVisitor,
    createPreregistration,
    getActiveVisitors,
    getPendingPreregistrations,
    getTodaysVisitors,
    getSecurityAlerts
  } = useReceptionData();

  const { data: analytics, isLoading: analyticsLoading } = useReceptionAnalytics();

  const [checkInForm, setCheckInForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    company: '',
    purpose_of_visit: '',
    host_name: '',
    visitor_type: 'business',
    expected_duration: 60
  });

  const [preregForm, setPreregForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    company: '',
    purpose_of_visit: '',
    host_email: '',
    visit_date: '',
    visitor_type: 'business'
  });

  if (isLoading || analyticsLoading) {
    return <div className="flex items-center justify-center h-96">Loading reception data...</div>;
  }

  const activeVisitors = getActiveVisitors();
  const pendingPreregs = getPendingPreregistrations();
  const todaysVisitors = getTodaysVisitors();
  const securityAlerts = getSecurityAlerts();

  const quickStats = [
    {
      title: 'Active Visitors',
      value: activeVisitors.length.toString(),
      change: `${analytics?.visitorTrend > 0 ? '+' : ''}${Math.round(analytics?.visitorTrend || 0)}%`,
      icon: UserCheck,
      color: 'text-green-600',
      bgColor: 'bg-green-50'
    },
    {
      title: "Today's Visitors",
      value: todaysVisitors.length.toString(),
      change: 'vs yesterday',
      icon: Users,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50'
    },
    {
      title: 'Avg Visit Duration',
      value: `${Math.round((analytics as any)?.avg_visit_duration_minutes || 0)}min`,
      change: 'this week',
      icon: Clock,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50'
    },
    {
      title: 'Security Alerts',
      value: securityAlerts.length.toString(),
      change: 'pending review',
      icon: Shield,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50'
    }
  ];

  const handleCheckIn = () => {
    checkInVisitor(checkInForm);
    setCheckInForm({
      first_name: '',
      last_name: '',
      email: '',
      phone: '',
      company: '',
      purpose_of_visit: '',
      host_name: '',
      visitor_type: 'business',
      expected_duration: 60
    });
    setIsCheckInOpen(false);
  };

  const handlePreregistration = () => {
    createPreregistration(preregForm);
    setPreregForm({
      first_name: '',
      last_name: '',
      email: '',
      phone: '',
      company: '',
      purpose_of_visit: '',
      host_email: '',
      visit_date: '',
      visitor_type: 'business'
    });
    setIsPreregOpen(false);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'checked_in':
        return <Badge className="bg-green-100 text-green-800"><CheckCircle className="w-3 h-3 mr-1" />Checked In</Badge>;
      case 'checked_out':
        return <Badge variant="secondary"><XCircle className="w-3 h-3 mr-1" />Checked Out</Badge>;
      case 'expected':
        return <Badge variant="outline"><Clock className="w-3 h-3 mr-1" />Expected</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const COLORS = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6'];

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Reception & Visitor Management</h1>
          <p className="text-muted-foreground">Manage visitor check-ins, security, and analytics</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={isPreregOpen} onOpenChange={setIsPreregOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Calendar className="h-4 w-4 mr-2" />
                Pre-register
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Pre-register Visitor</DialogTitle>
                <DialogDescription>Schedule a visitor for future arrival</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>First Name</Label>
                    <Input
                      value={preregForm.first_name}
                      onChange={(e) => setPreregForm(prev => ({ ...prev, first_name: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label>Last Name</Label>
                    <Input
                      value={preregForm.last_name}
                      onChange={(e) => setPreregForm(prev => ({ ...prev, last_name: e.target.value }))}
                    />
                  </div>
                </div>
                <div>
                  <Label>Email</Label>
                  <Input
                    type="email"
                    value={preregForm.email}
                    onChange={(e) => setPreregForm(prev => ({ ...prev, email: e.target.value }))}
                  />
                </div>
                <div>
                  <Label>Purpose of Visit</Label>
                  <Input
                    value={preregForm.purpose_of_visit}
                    onChange={(e) => setPreregForm(prev => ({ ...prev, purpose_of_visit: e.target.value }))}
                  />
                </div>
                <div>
                  <Label>Host Email</Label>
                  <Input
                    type="email"
                    value={preregForm.host_email}
                    onChange={(e) => setPreregForm(prev => ({ ...prev, host_email: e.target.value }))}
                  />
                </div>
                <div>
                  <Label>Visit Date</Label>
                  <Input
                    type="datetime-local"
                    value={preregForm.visit_date}
                    onChange={(e) => setPreregForm(prev => ({ ...prev, visit_date: e.target.value }))}
                  />
                </div>
                <Button onClick={handlePreregistration} className="w-full">
                  Create Pre-registration
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          <Dialog open={isCheckInOpen} onOpenChange={setIsCheckInOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Check In Visitor
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Check In Visitor</DialogTitle>
                <DialogDescription>Register a new visitor arrival</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>First Name</Label>
                    <Input
                      value={checkInForm.first_name}
                      onChange={(e) => setCheckInForm(prev => ({ ...prev, first_name: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label>Last Name</Label>
                    <Input
                      value={checkInForm.last_name}
                      onChange={(e) => setCheckInForm(prev => ({ ...prev, last_name: e.target.value }))}
                    />
                  </div>
                </div>
                <div>
                  <Label>Email</Label>
                  <Input
                    type="email"
                    value={checkInForm.email}
                    onChange={(e) => setCheckInForm(prev => ({ ...prev, email: e.target.value }))}
                  />
                </div>
                <div>
                  <Label>Company</Label>
                  <Input
                    value={checkInForm.company}
                    onChange={(e) => setCheckInForm(prev => ({ ...prev, company: e.target.value }))}
                  />
                </div>
                <div>
                  <Label>Purpose of Visit</Label>
                  <Input
                    value={checkInForm.purpose_of_visit}
                    onChange={(e) => setCheckInForm(prev => ({ ...prev, purpose_of_visit: e.target.value }))}
                  />
                </div>
                <div>
                  <Label>Host Name</Label>
                  <Input
                    value={checkInForm.host_name}
                    onChange={(e) => setCheckInForm(prev => ({ ...prev, host_name: e.target.value }))}
                  />
                </div>
                <div>
                  <Label>Visitor Type</Label>
                  <Select value={checkInForm.visitor_type} onValueChange={(value) => setCheckInForm(prev => ({ ...prev, visitor_type: value }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="business">Business</SelectItem>
                      <SelectItem value="interview">Interview</SelectItem>
                      <SelectItem value="delivery">Delivery</SelectItem>
                      <SelectItem value="service_provider">Service Provider</SelectItem>
                      <SelectItem value="vip">VIP</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button onClick={handleCheckIn} className="w-full">
                  Check In Visitor
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {quickStats.map((stat, index) => (
          <Card key={index}>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                  <div className="text-2xl font-bold">{stat.value}</div>
                  <p className="text-xs text-muted-foreground">{stat.change}</p>
                </div>
                <div className={`${stat.bgColor} p-3 rounded-lg`}>
                  <stat.icon className={`h-6 w-6 ${stat.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="active">Active Visitors</TabsTrigger>
          <TabsTrigger value="preregistrations">Pre-registrations</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Visitor Flow - Last 7 Days</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={analytics?.chartData || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="visitors" stroke="#3b82f6" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Visitor Types Today</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={Object.entries((analytics as any)?.visitor_types || { business: 5, personal: 3, delivery: 2 }).map(([type, count], index) => ({
                        name: type,
                        value: count,
                        fill: COLORS[index % COLORS.length]
                      }))}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      dataKey="value"
                      label
                    />
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="active">
          <Card>
            <CardHeader>
              <CardTitle>Active Visitors ({activeVisitors.length})</CardTitle>
              <CardDescription>Currently checked-in visitors</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Company</TableHead>
                    <TableHead>Host</TableHead>
                    <TableHead>Check-in Time</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {activeVisitors.map((visitor) => (
                    <TableRow key={visitor.id}>
                      <TableCell>{visitor.first_name} {visitor.last_name}</TableCell>
                      <TableCell>{visitor.company || 'N/A'}</TableCell>
                      <TableCell>{visitor.host_name}</TableCell>
                      <TableCell>{new Date(visitor.check_in_time).toLocaleTimeString()}</TableCell>
                      <TableCell>
                        {Math.round((Date.now() - new Date(visitor.check_in_time).getTime()) / (1000 * 60))} min
                      </TableCell>
                      <TableCell>
                        <Button size="sm" onClick={() => checkOutVisitor(visitor.id)}>
                          Check Out
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {activeVisitors.length === 0 && (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">No active visitors</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="preregistrations">
          <Card>
            <CardHeader>
              <CardTitle>Pre-registrations ({pendingPreregs.length} pending)</CardTitle>
              <CardDescription>Upcoming visitor registrations</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Visitor Name</TableHead>
                    <TableHead>Company</TableHead>
                    <TableHead>Host</TableHead>
                    <TableHead>Expected Arrival</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {preregistrations.slice(0, 10).map((prereg) => (
                    <TableRow key={prereg.id}>
                      <TableCell>{prereg.first_name} {prereg.last_name}</TableCell>
                      <TableCell>{prereg.company || 'N/A'}</TableCell>
                      <TableCell>{prereg.host_email}</TableCell>
                      <TableCell>{new Date(prereg.visit_date).toLocaleString()}</TableCell>
                      <TableCell>
                        <Badge variant={prereg.status === 'approved' ? 'default' : 'secondary'}>
                          {prereg.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security">
          <Card>
            <CardHeader>
              <CardTitle>Security Alerts ({securityAlerts.length})</CardTitle>
              <CardDescription>Security checks requiring attention</CardDescription>
            </CardHeader>
            <CardContent>
              {securityAlerts.length === 0 ? (
                <div className="text-center py-8">
                  <Shield className="mx-auto h-12 w-12 text-green-500 mb-4" />
                  <p className="text-lg font-medium">All Clear</p>
                  <p className="text-muted-foreground">No security alerts at this time</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {securityAlerts.map((alert) => (
                    <div key={alert.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <AlertTriangle className="h-5 w-5 text-orange-500" />
                        <div>
                          <p className="font-medium">{alert.check_type.replace('_', ' ').toUpperCase()}</p>
                          <p className="text-sm text-muted-foreground">{alert.notes}</p>
                        </div>
                      </div>
                      <Badge variant="destructive">Requires Review</Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Efficiency Metrics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span>Avg Check-in Time</span>
                  <span className="font-medium">{analytics?.efficiency?.avgCheckInTime || 0} min</span>
                </div>
                <div className="flex justify-between">
                  <span>Processing Time</span>
                  <span className="font-medium">{analytics?.efficiency?.avgProcessingTime || 0} min</span>
                </div>
                <div className="flex justify-between">
                  <span>Queue Length</span>
                  <span className="font-medium">{analytics?.efficiency?.queueLength || 0}</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Satisfaction Score</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center">
                  <div className="text-3xl font-bold text-green-600">
                    {analytics?.satisfaction?.score || 0}/5
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {analytics?.satisfaction?.trend || ''} from last week
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-sm">
                    Based on {analytics?.satisfaction?.totalResponses || 0} responses
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Peak Hours</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center">
                  <div className="text-2xl font-bold">
                    {(analytics as any)?.peak_hour || 9}:00
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Busiest hour today
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}