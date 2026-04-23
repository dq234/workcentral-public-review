import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  CheckCircle,
  XCircle,
  Clock,
  User,
  Calendar,
  ArrowRight,
  SkipForward,
  AlertCircle,
  Eye,
  History,
} from 'lucide-react';
import { useLeaveWorkflow, WorkflowWithDetails, WorkflowEvent } from '../hooks/useLeaveWorkflow';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';
import { format } from 'date-fns';

const STEP_TYPE_LABELS: Record<string, string> = {
  manager: 'Manager',
  hr: 'HR Admin',
  founder: 'Owner/Founder',
  explicit: 'Specific User',
};

const LeaveApprovalInbox: React.FC = () => {
  const {
    pendingWorkflows,
    myPendingApprovals,
    isLoading,
    isApproving,
    isRejecting,
    approveStep,
    rejectStep,
    fetchWorkflowEvents,
  } = useLeaveWorkflow();

  const [selectedWorkflow, setSelectedWorkflow] = useState<WorkflowWithDetails | null>(null);
  const [workflowEvents, setWorkflowEvents] = useState<WorkflowEvent[]>([]);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [showApprovalDialog, setShowApprovalDialog] = useState(false);
  const [approvalNote, setApprovalNote] = useState('');
  const [isLoadingEvents, setIsLoadingEvents] = useState(false);

  const handleViewDetails = async (workflow: WorkflowWithDetails) => {
    setSelectedWorkflow(workflow);
    setIsLoadingEvents(true);
    try {
      const events = await fetchWorkflowEvents(workflow.id);
      setWorkflowEvents(events);
    } catch (error) {
      console.error('Failed to load events:', error);
    }
    setIsLoadingEvents(false);
    setShowDetailsDialog(true);
  };

  const handleOpenApproval = (workflow: WorkflowWithDetails) => {
    setSelectedWorkflow(workflow);
    setApprovalNote('');
    setShowApprovalDialog(true);
  };

  const handleApprove = () => {
    if (!selectedWorkflow) return;
    approveStep(selectedWorkflow.id, approvalNote);
    setShowApprovalDialog(false);
  };

  const handleReject = () => {
    if (!selectedWorkflow) return;
    rejectStep(selectedWorkflow.id, approvalNote);
    setShowApprovalDialog(false);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return <Badge className="bg-success/10 text-success"><CheckCircle className="h-3 w-3 mr-1" />Approved</Badge>;
      case 'rejected':
        return <Badge className="bg-destructive/10 text-destructive"><XCircle className="h-3 w-3 mr-1" />Rejected</Badge>;
      case 'skipped':
        return <Badge variant="secondary"><SkipForward className="h-3 w-3 mr-1" />Skipped</Badge>;
      case 'pending':
        return <Badge className="bg-warning/10 text-warning"><Clock className="h-3 w-3 mr-1" />Pending</Badge>;
      case 'in_review':
        return <Badge className="bg-primary/10 text-primary"><Clock className="h-3 w-3 mr-1" />In Review</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const renderWorkflowRow = (workflow: WorkflowWithDetails, showActions: boolean = true) => {
    const leaveRequest = workflow.leave_requests;
    const employee = leaveRequest?.employees;
    const currentStep = workflow.leave_request_workflow_steps?.find(
      s => s.step_index === workflow.current_step_index && s.status === 'pending'
    );

    return (
      <TableRow key={workflow.id}>
        <TableCell>
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-muted-foreground" />
            <div>
              <div className="font-medium">
                {employee?.first_name} {employee?.last_name}
              </div>
              <div className="text-sm text-muted-foreground">
                {employee?.department || 'No department'}
              </div>
            </div>
          </div>
        </TableCell>
        <TableCell>
          <Badge variant="outline" className="capitalize">
            {leaveRequest?.leave_type?.replace('_', ' ')}
          </Badge>
        </TableCell>
        <TableCell>
          <div className="flex items-center gap-1 text-sm">
            <Calendar className="h-3 w-3" />
            {leaveRequest?.start_date && format(new Date(leaveRequest.start_date), 'MMM d')}
            {' - '}
            {leaveRequest?.end_date && format(new Date(leaveRequest.end_date), 'MMM d, yyyy')}
          </div>
        </TableCell>
        <TableCell className="text-center">
          {leaveRequest?.days_requested || leaveRequest?.total_days || '-'}
        </TableCell>
        <TableCell>
          {currentStep ? (
            <div className="flex items-center gap-1 text-sm">
              <ArrowRight className="h-3 w-3 text-primary" />
              {STEP_TYPE_LABELS[currentStep.step_type] || currentStep.step_type}
            </div>
          ) : (
            <span className="text-muted-foreground">-</span>
          )}
        </TableCell>
        <TableCell>{getStatusBadge(workflow.status)}</TableCell>
        <TableCell>
          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleViewDetails(workflow)}
            >
              <Eye className="h-4 w-4" />
            </Button>
            {showActions && workflow.status === 'in_review' && (
              <Button
                variant="default"
                size="sm"
                onClick={() => handleOpenApproval(workflow)}
              >
                Review
              </Button>
            )}
          </div>
        </TableCell>
      </TableRow>
    );
  };

  const renderStepTimeline = (workflow: WorkflowWithDetails) => {
    const steps = workflow.leave_request_workflow_steps || [];
    return (
      <div className="space-y-3">
        {steps.sort((a, b) => a.step_index - b.step_index).map((step, index) => (
          <div key={step.id} className="flex items-start gap-3">
            <div className={`
              w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0
              ${step.status === 'approved' ? 'bg-success/10 text-success' : ''}
              ${step.status === 'rejected' ? 'bg-destructive/10 text-destructive' : ''}
              ${step.status === 'skipped' ? 'bg-muted text-muted-foreground' : ''}
              ${step.status === 'pending' ? 'bg-warning/10 text-warning' : ''}
            `}>
              {step.status === 'approved' && <CheckCircle className="h-4 w-4" />}
              {step.status === 'rejected' && <XCircle className="h-4 w-4" />}
              {step.status === 'skipped' && <SkipForward className="h-4 w-4" />}
              {step.status === 'pending' && <Clock className="h-4 w-4" />}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className="font-medium">
                  Step {step.step_index + 1}: {STEP_TYPE_LABELS[step.step_type]}
                </span>
                {getStatusBadge(step.status)}
              </div>
              {step.decision_note && (
                <p className="text-sm text-muted-foreground mt-1">
                  Note: {step.decision_note}
                </p>
              )}
              {step.decided_at && (
                <p className="text-xs text-muted-foreground">
                  {format(new Date(step.decided_at), 'MMM d, yyyy h:mm a')}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderEventLog = () => (
    <div className="space-y-2">
      {workflowEvents.length === 0 ? (
        <p className="text-muted-foreground text-center py-4">No events recorded</p>
      ) : (
        workflowEvents.map((event) => (
          <div key={event.id} className="flex items-start gap-3 p-2 rounded-lg bg-muted/50">
            <History className="h-4 w-4 mt-0.5 text-muted-foreground flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium capitalize">
                  {event.event_type.replace(/_/g, ' ')}
                </span>
                <span className="text-xs text-muted-foreground">
                  {format(new Date(event.created_at), 'MMM d, h:mm a')}
                </span>
              </div>
              {event.event_payload && (
                <p className="text-xs text-muted-foreground mt-1">
                  {JSON.stringify(event.event_payload)}
                </p>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner className="h-8 w-8" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold">Leave Approval Inbox</h2>
        <p className="text-muted-foreground">
          Review and approve leave requests through the workflow pipeline
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">My Pending</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{myPendingApprovals.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">All Pending</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingWorkflows.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">In Review</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-warning">
              {pendingWorkflows.filter(w => w.status === 'in_review').length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Awaiting Start</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-muted-foreground">
              {pendingWorkflows.filter(w => w.status === 'pending').length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="my-approvals" className="space-y-4">
        <TabsList>
          <TabsTrigger value="my-approvals">
            My Approvals ({myPendingApprovals.length})
          </TabsTrigger>
          <TabsTrigger value="all-pending">
            All Pending ({pendingWorkflows.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="my-approvals">
          <Card>
            <CardHeader>
              <CardTitle>Awaiting Your Approval</CardTitle>
              <CardDescription>
                Leave requests where you are the current approver
              </CardDescription>
            </CardHeader>
            <CardContent>
              {myPendingApprovals.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <CheckCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No pending approvals for you!</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Employee</TableHead>
                      <TableHead>Leave Type</TableHead>
                      <TableHead>Dates</TableHead>
                      <TableHead className="text-center">Days</TableHead>
                      <TableHead>Current Step</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {myPendingApprovals.map(workflow => renderWorkflowRow(workflow, true))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="all-pending">
          <Card>
            <CardHeader>
              <CardTitle>All Pending Workflows</CardTitle>
              <CardDescription>
                All leave requests currently in the approval pipeline
              </CardDescription>
            </CardHeader>
            <CardContent>
              {pendingWorkflows.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Clock className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No pending workflows</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Employee</TableHead>
                      <TableHead>Leave Type</TableHead>
                      <TableHead>Dates</TableHead>
                      <TableHead className="text-center">Days</TableHead>
                      <TableHead>Current Step</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pendingWorkflows.map(workflow => renderWorkflowRow(workflow, false))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Details Dialog */}
      <Dialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle>Workflow Details</DialogTitle>
            <DialogDescription>
              Review the approval timeline and event log
            </DialogDescription>
          </DialogHeader>

          {selectedWorkflow && (
            <Tabs defaultValue="timeline" className="flex-1 overflow-hidden flex flex-col">
              <TabsList className="w-full justify-start">
                <TabsTrigger value="timeline">Approval Timeline</TabsTrigger>
                <TabsTrigger value="events">Event Log</TabsTrigger>
              </TabsList>

              <ScrollArea className="flex-1 mt-4">
                <TabsContent value="timeline" className="mt-0">
                  {renderStepTimeline(selectedWorkflow)}
                </TabsContent>

                <TabsContent value="events" className="mt-0">
                  {isLoadingEvents ? (
                    <div className="flex justify-center py-8">
                      <LoadingSpinner />
                    </div>
                  ) : (
                    renderEventLog()
                  )}
                </TabsContent>
              </ScrollArea>
            </Tabs>
          )}
        </DialogContent>
      </Dialog>

      {/* Approval Dialog */}
      <Dialog open={showApprovalDialog} onOpenChange={setShowApprovalDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Review Leave Request</DialogTitle>
            <DialogDescription>
              {selectedWorkflow?.leave_requests?.employees?.first_name}{' '}
              {selectedWorkflow?.leave_requests?.employees?.last_name} is requesting{' '}
              {selectedWorkflow?.leave_requests?.days_requested || selectedWorkflow?.leave_requests?.total_days} days of{' '}
              {selectedWorkflow?.leave_requests?.leave_type?.replace('_', ' ')} leave
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="p-4 bg-muted rounded-lg space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Dates:</span>
                <span>
                  {selectedWorkflow?.leave_requests?.start_date} to{' '}
                  {selectedWorkflow?.leave_requests?.end_date}
                </span>
              </div>
              {selectedWorkflow?.leave_requests?.reason && (
                <div className="text-sm">
                  <span className="text-muted-foreground">Reason:</span>{' '}
                  {selectedWorkflow.leave_requests.reason}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Add a note (optional)</label>
              <Textarea
                placeholder="Add any comments or notes for your decision..."
                value={approvalNote}
                onChange={(e) => setApprovalNote(e.target.value)}
                rows={3}
              />
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="destructive"
              onClick={handleReject}
              disabled={isRejecting}
            >
              <XCircle className="h-4 w-4 mr-2" />
              Reject
            </Button>
            <Button
              onClick={handleApprove}
              disabled={isApproving}
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              Approve
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default LeaveApprovalInbox;
