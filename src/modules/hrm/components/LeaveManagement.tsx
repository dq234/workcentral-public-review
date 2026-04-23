
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calendar, Clock, User, CheckCircle, XCircle, Eye } from 'lucide-react';
import { useHRData } from '../hooks/useHRData';
import { useUnifiedRoleAccess } from '@/hooks/useUnifiedRoleAccess';
import { LeaveRequest } from '../types';
import LeaveBalanceCard, { LeaveBalance } from './LeaveBalanceCard';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

const LeaveManagement: React.FC = () => {
  const { user } = useAuth();
  const { leaveRequests, submitLeaveRequest, approveLeaveRequest, rejectLeaveRequest, isSubmitting } = useHRData();
  const { currentUserRole, isAdmin, isSuperAdmin } = useUnifiedRoleAccess();
  
  // Use the specific union type for leave_type instead of generic string
  const [leaveType, setLeaveType] = useState<LeaveRequest['leave_type']>('annual');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const [reviewNotes, setReviewNotes] = useState('');
  const [selectedRequest, setSelectedRequest] = useState<string | null>(null);

  // Check if user can approve leave requests (managers and above)
  const canApproveLeave = isAdmin() || isSuperAdmin() || currentUserRole === 'manager';

  // Fetch leave balances
  const { data: leaveBalances = [] } = useQuery({
    queryKey: ['leave_balances', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('leave_balances')
        .select('*')
        .order('leave_type');
      if (error) throw error;
      return data as LeaveBalance[];
    },
    enabled: !!user,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    await submitLeaveRequest({
      leave_type: leaveType, // Now properly typed
      start_date: startDate,
      end_date: endDate,
      reason: reason,
    });

    // Reset form
    setLeaveType('annual');
    setStartDate('');
    setEndDate('');
    setReason('');
  };

  const handleApproveLeave = async (requestId: string) => {
    if (!canApproveLeave) return;
    await approveLeaveRequest(requestId, reviewNotes);
    setReviewNotes('');
    setSelectedRequest(null);
  };

  const handleRejectLeave = async (requestId: string) => {
    if (!canApproveLeave) return;
    await rejectLeaveRequest(requestId, reviewNotes);
    setReviewNotes('');
    setSelectedRequest(null);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-success/10 text-success';
      case 'pending': return 'bg-warning/10 text-warning';
      case 'rejected': return 'bg-destructive/10 text-destructive';
      case 'cancelled': return 'bg-muted text-muted-foreground';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const formatLeaveType = (type: string) => {
    return type.replace('_', ' ').split(' ').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  };

  // Separate requests by status for better management
  const pendingRequests = leaveRequests.filter(r => r.status === 'pending');
  const approvedRequests = leaveRequests.filter(r => r.status === 'approved');
  const rejectedRequests = leaveRequests.filter(r => r.status === 'rejected');

  const renderLeaveRequestCard = (request: LeaveRequest, showActions = false) => (
    <div key={request.id} className="border rounded-lg p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <User className="h-4 w-4 text-muted-foreground" />
          <span className="font-medium">Employee {request.employee_id}</span>
        </div>
        <Badge className={getStatusColor(request.status)}>
          {request.status}
        </Badge>
      </div>
      
      <div className="grid grid-cols-2 gap-4 text-sm text-muted-foreground">
        <div className="flex items-center gap-1">
          <Calendar className="h-3 w-3" />
          <span>{formatLeaveType(request.leave_type)}</span>
        </div>
        <div className="flex items-center gap-1">
          <Clock className="h-3 w-3" />
          <span>{request.days_requested || 'N/A'} days</span>
        </div>
      </div>
      
      <div className="text-sm">
        <span className="font-medium">Dates:</span> {request.start_date} to {request.end_date}
      </div>
      
      {request.reason && (
        <div className="text-sm">
          <span className="font-medium">Reason:</span> {request.reason}
        </div>
      )}
      
      {request.review_notes && (
        <div className="text-sm p-2 bg-muted rounded">
          <span className="font-medium">Review Notes:</span> {request.review_notes}
        </div>
      )}

      {showActions && canApproveLeave && request.status === 'pending' && (
        <div className="space-y-3 pt-3 border-t">
          {selectedRequest === request.id ? (
            <div className="space-y-3">
              <Textarea
                placeholder="Add review notes (optional)..."
                value={reviewNotes}
                onChange={(e) => setReviewNotes(e.target.value)}
                className="min-h-[80px]"
              />
              <div className="flex gap-2">
                <Button 
                  size="sm" 
                  onClick={() => handleApproveLeave(request.id)}
                  className="flex-1"
                >
                  <CheckCircle className="h-4 w-4 mr-1" />
                  Approve
                </Button>
                <Button 
                  size="sm" 
                  variant="destructive"
                  onClick={() => handleRejectLeave(request.id)}
                  className="flex-1"
                >
                  <XCircle className="h-4 w-4 mr-1" />
                  Reject
                </Button>
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => setSelectedRequest(null)}
                >
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <Button 
              size="sm" 
              variant="outline"
              onClick={() => setSelectedRequest(request.id)}
              className="w-full"
            >
              <Eye className="h-4 w-4 mr-1" />
              Review Request
            </Button>
          )}
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Leave Management</h2>
      </div>

      <Tabs defaultValue="requests" className="space-y-6">
        <TabsList>
          <TabsTrigger value="balances">My Balances</TabsTrigger>
          <TabsTrigger value="requests">All Requests</TabsTrigger>
          <TabsTrigger value="submit">Submit Request</TabsTrigger>
          {canApproveLeave && (
            <TabsTrigger value="pending">
              Pending Approval ({pendingRequests.length})
            </TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="balances" className="space-y-6">
          <LeaveBalanceCard balances={leaveBalances} />
        </TabsContent>

        <TabsContent value="submit" className="space-y-6">
          <Card className="max-w-md">
            <CardHeader>
              <CardTitle>Request Leave</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="leave-type">Leave Type</Label>
                  <Select value={leaveType} onValueChange={(value: LeaveRequest['leave_type']) => setLeaveType(value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select leave type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="annual">Annual Leave</SelectItem>
                      <SelectItem value="sick">Sick Leave</SelectItem>
                      <SelectItem value="maternity">Maternity Leave</SelectItem>
                      <SelectItem value="paternity">Paternity Leave</SelectItem>
                      <SelectItem value="emergency">Emergency Leave</SelectItem>
                      <SelectItem value="unpaid">Unpaid Leave</SelectItem>
                      <SelectItem value="vacation">Vacation</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="start-date">Start Date</Label>
                  <Input
                    id="start-date"
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="end-date">End Date</Label>
                  <Input
                    id="end-date"
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="reason">Reason</Label>
                  <Textarea
                    id="reason"
                    placeholder="Please provide a reason for your leave request..."
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    required
                  />
                </div>

                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? 'Submitting...' : 'Submit Request'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="requests" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium text-muted-foreground">Pending</CardTitle>
                <div className="text-2xl font-bold">{pendingRequests.length}</div>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium text-muted-foreground">Approved</CardTitle>
                <div className="text-2xl font-bold">{approvedRequests.length}</div>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium text-muted-foreground">Rejected</CardTitle>
                <div className="text-2xl font-bold">{rejectedRequests.length}</div>
              </CardHeader>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>All Leave Requests</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {leaveRequests.map((request) => renderLeaveRequestCard(request, false))}
                
                {leaveRequests.length === 0 && (
                  <div className="text-center text-muted-foreground py-8">
                    No leave requests found
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {canApproveLeave && (
          <TabsContent value="pending" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Pending Approval ({pendingRequests.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {pendingRequests.map((request) => renderLeaveRequestCard(request, true))}
                  
                  {pendingRequests.length === 0 && (
                    <div className="text-center text-muted-foreground py-8">
                      No pending requests to review
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
};

export default LeaveManagement;
