import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { 
  Calendar as CalendarIcon, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  User,
  Filter,
  Download,
  Plus,
  TrendingUp,
  BarChart3
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { useComprehensiveHR } from '@/hooks/useComprehensiveHR';

const LeaveManagement: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState<Date>();
  const [leaveType, setLeaveType] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showNewRequest, setShowNewRequest] = useState(false);

  const hrData = useComprehensiveHR();
  const { isLoading } = hrData;
  
  // Transform real leave data for enhanced UI
  const leaveRequests = (hrData?.leaveRequests || []).map((leave: any) => ({
    id: leave.id,
    employee: leave.employee ? `${leave.employee.first_name} ${leave.employee.last_name}` : 'Unknown',
    employeeId: leave.employee?.employee_id || 'N/A',
    department: 'General',
    leaveType: leave.leave_type.charAt(0).toUpperCase() + leave.leave_type.slice(1),
    startDate: leave.start_date,
    endDate: leave.end_date,
    days: leave.total_days || 1,
    reason: leave.reason || 'Personal leave',
    status: leave.approval_status,
    appliedDate: leave.created_at.split('T')[0],
    approvedBy: leave.approved_by || 'Pending',
    rejectionReason: leave.rejection_reason || null,
    remainingDays: 15
  }));

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center h-48">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          <p className="ml-3">Loading leave data...</p>
        </div>
      </div>
    );
  }

  const leaveTypes = [
    { value: 'annual', label: 'Annual Leave', color: 'bg-blue-100 text-blue-800', days: 21 },
    { value: 'sick', label: 'Sick Leave', color: 'bg-red-100 text-red-800', days: 10 },
    { value: 'casual', label: 'Casual Leave', color: 'bg-green-100 text-green-800', days: 7 },
    { value: 'maternity', label: 'Maternity Leave', color: 'bg-pink-100 text-pink-800', days: 90 },
    { value: 'paternity', label: 'Paternity Leave', color: 'bg-purple-100 text-purple-800', days: 14 },
    { value: 'emergency', label: 'Emergency Leave', color: 'bg-orange-100 text-orange-800', days: 5 }
  ];

  const leaveStats = {
    totalRequests: 156,
    pendingRequests: 23,
    approvedThisMonth: 34,
    rejectedThisMonth: 5,
    averageProcessingTime: 2.3,
    mostUsedLeaveType: 'Annual Leave'
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved': return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'pending': return <Clock className="h-4 w-4 text-yellow-600" />;
      case 'rejected': return <XCircle className="h-4 w-4 text-red-600" />;
      default: return <AlertCircle className="h-4 w-4 text-gray-600" />;
    }
  };

  const filteredRequests = leaveRequests.filter(request => 
    filterStatus === 'all' || request.status === filterStatus
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold mb-2">Leave Management</h2>
          <p className="text-muted-foreground">Manage employee leave requests and policies</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="flex items-center gap-2">
            <Download className="h-4 w-4" />
            Export Report
          </Button>
          <Button 
            className="flex items-center gap-2"
            onClick={() => setShowNewRequest(true)}
          >
            <Plus className="h-4 w-4" />
            New Request
          </Button>
        </div>
      </div>

      {/* Leave Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Requests</p>
                <p className="text-2xl font-bold">{leaveStats.totalRequests}</p>
              </div>
              <BarChart3 className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Pending</p>
                <p className="text-2xl font-bold">{leaveStats.pendingRequests}</p>
              </div>
              <Clock className="h-8 w-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Approved</p>
                <p className="text-2xl font-bold">{leaveStats.approvedThisMonth}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Rejected</p>
                <p className="text-2xl font-bold">{leaveStats.rejectedThisMonth}</p>
              </div>
              <XCircle className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Avg. Processing</p>
                <p className="text-2xl font-bold">{leaveStats.averageProcessingTime}d</p>
              </div>
              <TrendingUp className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Most Used</p>
                <p className="text-lg font-bold">Annual</p>
              </div>
              <User className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="requests" className="space-y-6">
        <TabsList>
          <TabsTrigger value="requests">Leave Requests</TabsTrigger>
          <TabsTrigger value="calendar">Leave Calendar</TabsTrigger>
          <TabsTrigger value="policies">Leave Policies</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="requests" className="space-y-6">
          {/* Filters */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Filter className="h-4 w-4" />
                  <Label>Filter by Status:</Label>
                </div>
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="All statuses" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="approved">Approved</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Leave Requests List */}
          <div className="space-y-4">
            {filteredRequests.map((request) => (
              <Card key={request.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold">
                        {request.employee.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div className="space-y-2">
                        <div>
                          <p className="font-semibold">{request.employee}</p>
                          <p className="text-sm text-muted-foreground">{request.employeeId} • {request.department}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge className={leaveTypes.find(t => t.label === request.leaveType)?.color}>
                            {request.leaveType}
                          </Badge>
                          <Badge className={getStatusColor(request.status)}>
                            {getStatusIcon(request.status)}
                            <span className="ml-1 capitalize">{request.status}</span>
                          </Badge>
                        </div>
                        <div className="text-sm space-y-1">
                          <p><strong>Duration:</strong> {request.startDate} to {request.endDate} ({request.days} days)</p>
                          <p><strong>Reason:</strong> {request.reason}</p>
                          <p><strong>Applied:</strong> {request.appliedDate}</p>
                          {request.approvedBy && (
                            <p><strong>Approved by:</strong> {request.approvedBy}</p>
                          )}
                          {request.rejectionReason && (
                            <p className="text-red-600"><strong>Rejection reason:</strong> {request.rejectionReason}</p>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="text-right space-y-2">
                      <p className="text-sm text-muted-foreground">Remaining Days</p>
                      <p className="text-lg font-bold">{request.remainingDays}</p>
                      {request.status === 'pending' && (
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" className="text-green-600">
                            Approve
                          </Button>
                          <Button size="sm" variant="outline" className="text-red-600">
                            Reject
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="calendar">
          <Card>
            <CardHeader>
              <CardTitle>Leave Calendar</CardTitle>
              <CardDescription>Visual calendar view of all approved leaves</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <CalendarIcon className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">Leave Calendar View</h3>
                <p className="text-muted-foreground">
                  Interactive calendar showing all approved leaves across the organization
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="policies">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Leave Policies</CardTitle>
                <CardDescription>Configure leave types and entitlements</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {leaveTypes.map((type) => (
                    <Card key={type.value} className="p-4">
                      <div className="flex items-center justify-between mb-3">
                        <Badge className={type.color}>{type.label}</Badge>
                        <Button variant="ghost" size="sm">Edit</Button>
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">Annual Entitlement</span>
                          <span className="font-medium">{type.days} days</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">Carry Forward</span>
                          <span className="font-medium">5 days</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">Notice Period</span>
                          <span className="font-medium">7 days</span>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="analytics">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Leave Trends</CardTitle>
                <CardDescription>Monthly leave usage patterns</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <BarChart3 className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold mb-2">Leave Analytics</h3>
                  <p className="text-muted-foreground">
                    Detailed analytics and trends for leave usage
                  </p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Department Wise Usage</CardTitle>
                <CardDescription>Leave utilization by department</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {['Engineering', 'Sales', 'Marketing', 'Operations'].map((dept, index) => (
                    <div key={dept} className="flex items-center justify-between">
                      <span className="font-medium">{dept}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-2 bg-muted rounded-full">
                          <div 
                            className="h-2 bg-primary rounded-full" 
                            style={{ width: `${(index + 1) * 20}%` }}
                          />
                        </div>
                        <span className="text-sm text-muted-foreground">{(index + 1) * 20}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default LeaveManagement;