import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Plus, Check, X, Calendar } from 'lucide-react';
import { useComprehensiveHR } from '@/hooks/useComprehensiveHR';

export const LeaveManagement: React.FC = () => {
  const {
    employees,
    leaveRequests,
    createLeaveRequest,
    updateLeaveRequest,
    isCreatingLeaveRequest,
    isUpdatingLeaveRequest,
    getPendingLeaveRequests,
    isLoading
  } = useComprehensiveHR();

  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [newLeaveRequest, setNewLeaveRequest] = useState({
    employee_id: '',
    leave_type: '',
    start_date: '',
    end_date: '',
    reason: ''
  });

  const pendingRequests = getPendingLeaveRequests();

  const calculateDays = (startDate: string, endDate: string) => {
    if (!startDate || !endDate) return 0;
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  };

  const handleCreateLeaveRequest = async () => {
    try {
      const totalDays = calculateDays(newLeaveRequest.start_date, newLeaveRequest.end_date);
      
      await createLeaveRequest({
        ...newLeaveRequest,
        total_days: totalDays,
        approval_status: 'pending'
      });
      
      setNewLeaveRequest({
        employee_id: '',
        leave_type: '',
        start_date: '',
        end_date: '',
        reason: ''
      });
      setIsCreateDialogOpen(false);
    } catch (error) {
      console.error('Error creating leave request:', error);
    }
  };

  const handleApproveReject = async (id: string, status: string, comments?: string) => {
    try {
      await updateLeaveRequest({ id, updates: { status } });
    } catch (error) {
      console.error('Error updating leave request:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'default';
      case 'rejected': return 'destructive';
      case 'pending': return 'secondary';
      default: return 'secondary';
    }
  };

  const getLeaveTypeColor = (type: string) => {
    switch (type) {
      case 'vacation': return 'bg-blue-500';
      case 'sick': return 'bg-red-500';
      case 'personal': return 'bg-green-500';
      case 'maternity': return 'bg-purple-500';
      case 'paternity': return 'bg-orange-500';
      default: return 'bg-gray-500';
    }
  };

  if (isLoading) {
    return <div>Loading leave management...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Summary Cards */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Requests</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingRequests.length}</div>
            <p className="text-xs text-muted-foreground">Awaiting approval</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Approved This Month</CardTitle>
            <Check className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {leaveRequests.filter(req => 
                req.status === 'approved' && 
                new Date(req.created_at).getMonth() === new Date().getMonth()
              ).length}
            </div>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Days Requested</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {leaveRequests.reduce((total, req) => {
                const startDate = new Date(req.start_date);
                const endDate = new Date(req.end_date);
                const timeDiff = endDate.getTime() - startDate.getTime();
                const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24)) + 1;
                return total + daysDiff;
              }, 0)}
            </div>
            <p className="text-xs text-muted-foreground">All time</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Leave Management</CardTitle>
              <CardDescription>Manage employee leave requests and approvals</CardDescription>
            </div>
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  New Leave Request
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create Leave Request</DialogTitle>
                  <DialogDescription>
                    Submit a new leave request for an employee
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div>
                    <Label htmlFor="employee">Employee</Label>
                    <Select value={newLeaveRequest.employee_id} onValueChange={(value) => setNewLeaveRequest(prev => ({ ...prev, employee_id: value }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select employee" />
                      </SelectTrigger>
                      <SelectContent>
                        {employees.map((emp) => (
                          <SelectItem key={emp.id} value={emp.id}>
                            {emp.first_name} {emp.last_name} ({emp.id})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label htmlFor="leave_type">Leave Type</Label>
                    <Select value={newLeaveRequest.leave_type} onValueChange={(value) => setNewLeaveRequest(prev => ({ ...prev, leave_type: value }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select leave type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="vacation">Vacation</SelectItem>
                        <SelectItem value="sick">Sick Leave</SelectItem>
                        <SelectItem value="personal">Personal Leave</SelectItem>
                        <SelectItem value="maternity">Maternity Leave</SelectItem>
                        <SelectItem value="paternity">Paternity Leave</SelectItem>
                        <SelectItem value="bereavement">Bereavement</SelectItem>
                        <SelectItem value="emergency">Emergency</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="start_date">Start Date</Label>
                      <Input
                        id="start_date"
                        type="date"
                        value={newLeaveRequest.start_date}
                        onChange={(e) => setNewLeaveRequest(prev => ({ ...prev, start_date: e.target.value }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="end_date">End Date</Label>
                      <Input
                        id="end_date"
                        type="date"
                        value={newLeaveRequest.end_date}
                        onChange={(e) => setNewLeaveRequest(prev => ({ ...prev, end_date: e.target.value }))}
                      />
                    </div>
                  </div>
                  
                  {newLeaveRequest.start_date && newLeaveRequest.end_date && (
                    <div className="p-3 bg-muted rounded-lg">
                      <p className="text-sm font-medium">
                        Total Days: {calculateDays(newLeaveRequest.start_date, newLeaveRequest.end_date)}
                      </p>
                    </div>
                  )}
                  
                  <div>
                    <Label htmlFor="reason">Reason</Label>
                    <Textarea
                      id="reason"
                      value={newLeaveRequest.reason}
                      onChange={(e) => setNewLeaveRequest(prev => ({ ...prev, reason: e.target.value }))}
                      placeholder="Please provide a reason for the leave request..."
                    />
                  </div>
                </div>
                <div className="flex justify-end space-x-2">
                  <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleCreateLeaveRequest} disabled={isCreatingLeaveRequest}>
                    {isCreatingLeaveRequest ? 'Creating...' : 'Submit Request'}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employee</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Dates</TableHead>
                <TableHead>Days</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Requested</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {leaveRequests.map((request) => {
                const employee = employees.find(emp => emp.id === request.employee_id);
                return (
                  <TableRow key={request.id}>
                    <TableCell>
                      {employee ? `${employee.first_name} ${employee.last_name}` : 'Unknown'}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${getLeaveTypeColor(request.leave_type)}`}></div>
                        <span className="capitalize">{request.leave_type}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      {new Date(request.start_date).toLocaleDateString()} - {new Date(request.end_date).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      {(() => {
                        const startDate = new Date(request.start_date);
                        const endDate = new Date(request.end_date);
                        const timeDiff = endDate.getTime() - startDate.getTime();
                        return Math.ceil(timeDiff / (1000 * 3600 * 24)) + 1;
                      })()}
                    </TableCell>
                    <TableCell>
                      <Badge variant={getStatusColor(request.status)}>
                        {request.status}
                      </Badge>
                    </TableCell>
                    <TableCell>{new Date(request.created_at).toLocaleDateString()}</TableCell>
                    <TableCell>
                      {request.status === 'pending' && (
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleApproveReject(request.id, 'approved')}
                            disabled={isUpdatingLeaveRequest}
                          >
                            <Check className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleApproveReject(request.id, 'rejected')}
                            disabled={isUpdatingLeaveRequest}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>

          {leaveRequests.length === 0 && (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No leave requests found</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};