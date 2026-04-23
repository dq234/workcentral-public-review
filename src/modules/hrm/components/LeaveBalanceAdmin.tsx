import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet';
import {
  Plus,
  Search,
  CheckCircle,
  XCircle,
  Play,
  Clock,
  History,
  TrendingUp,
  TrendingDown,
  Minus,
  User,
  Calendar,
  Ban,
} from 'lucide-react';
import { useLeaveBalanceAdmin, LeaveBalanceAdjustmentEvent } from '../hooks/useLeaveBalanceAdmin';
import { useAuth } from '@/hooks/useAuth';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';
import { format } from 'date-fns';
import { ScrollArea } from '@/components/ui/scroll-area';

const LEAVE_TYPES = [
  { value: 'annual', label: 'Annual Leave' },
  { value: 'sick', label: 'Sick Leave' },
  { value: 'maternity', label: 'Maternity Leave' },
  { value: 'paternity', label: 'Paternity Leave' },
  { value: 'emergency', label: 'Emergency Leave' },
  { value: 'unpaid', label: 'Unpaid Leave' },
  { value: 'vacation', label: 'Vacation' },
];

const LeaveBalanceAdmin: React.FC = () => {
  const { user } = useAuth();
  const [workspaceId] = useState<string | undefined>(undefined);
  const {
    balances,
    adjustments,
    isLoading,
    pendingCount,
    approvedCount,
    appliedCount,
    createAdjustment,
    approveAdjustment,
    rejectAdjustment,
    applyAdjustment,
    voidAdjustment,
    fetchAdjustmentEvents,
    isCreating,
    isApproving,
    isApplying,
  } = useLeaveBalanceAdmin(workspaceId);

  const [showAdjustDialog, setShowAdjustDialog] = useState(false);
  const [showAuditDrawer, setShowAuditDrawer] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLeaveType, setSelectedLeaveType] = useState<string>('all');
  const [reviewNote, setReviewNote] = useState('');
  const [auditEvents, setAuditEvents] = useState<LeaveBalanceAdjustmentEvent[]>([]);
  const [selectedAdjustmentId, setSelectedAdjustmentId] = useState<string | null>(null);

  // Adjustment form state
  const [adjustEmployeeId, setAdjustEmployeeId] = useState('');
  const [adjustLeaveType, setAdjustLeaveType] = useState('annual');
  const [adjustAmount, setAdjustAmount] = useState<number>(0);
  const [adjustReason, setAdjustReason] = useState('');

  const resetAdjustForm = () => {
    setAdjustEmployeeId('');
    setAdjustLeaveType('annual');
    setAdjustAmount(0);
    setAdjustReason('');
  };

  const handleCreateAdjustment = () => {
    if (!adjustEmployeeId || !adjustReason || adjustAmount === 0) return;

    // Get workspace_id from first balance
    const wsId = balances[0]?.workspace_id || workspaceId;
    if (!wsId) return;

    createAdjustment({
      employee_id: adjustEmployeeId,
      leave_type: adjustLeaveType,
      adjustment_amount: adjustAmount,
      reason: adjustReason,
      workspace_id: wsId,
    });

    setShowAdjustDialog(false);
    resetAdjustForm();
  };

  const handleViewAudit = async (adjustmentId: string) => {
    setSelectedAdjustmentId(adjustmentId);
    const events = await fetchAdjustmentEvents(adjustmentId);
    setAuditEvents(events);
    setShowAuditDrawer(true);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="secondary" className="bg-warning/10 text-warning"><Clock className="h-3 w-3 mr-1" />Pending</Badge>;
      case 'approved':
        return <Badge variant="secondary" className="bg-primary/10 text-primary"><CheckCircle className="h-3 w-3 mr-1" />Approved</Badge>;
      case 'rejected':
        return <Badge variant="destructive"><XCircle className="h-3 w-3 mr-1" />Rejected</Badge>;
      case 'applied':
        return <Badge variant="default" className="bg-success text-success-foreground"><Play className="h-3 w-3 mr-1" />Applied</Badge>;
      case 'void':
        return <Badge variant="outline"><Ban className="h-3 w-3 mr-1" />Void</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getEventIcon = (eventType: string) => {
    switch (eventType) {
      case 'created': return <Plus className="h-4 w-4 text-primary" />;
      case 'approved': return <CheckCircle className="h-4 w-4 text-success" />;
      case 'rejected': return <XCircle className="h-4 w-4 text-destructive" />;
      case 'applied': return <Play className="h-4 w-4 text-primary" />;
      case 'voided': return <Ban className="h-4 w-4 text-muted-foreground" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  // Filter balances
  const filteredBalances = balances.filter(balance => {
    const employee = balance.employee;
    const matchesSearch = !searchTerm || 
      employee?.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      employee?.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      employee?.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedLeaveType === 'all' || balance.leave_type === selectedLeaveType;
    return matchesSearch && matchesType;
  });

  // Group balances by employee
  const balancesByEmployee = filteredBalances.reduce((acc, balance) => {
    const empId = balance.employee_id;
    if (!acc[empId]) {
      acc[empId] = {
        employee: balance.employee,
        balances: [],
      };
    }
    acc[empId].balances.push(balance);
    return acc;
  }, {} as Record<string, { employee: any; balances: typeof filteredBalances }>);

  const pendingAdjustments = adjustments.filter(a => a.status === 'pending');
  const approvedAdjustments = adjustments.filter(a => a.status === 'approved');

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
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Leave Balance Admin</h2>
          <p className="text-muted-foreground">
            View and adjust employee leave balances with approval workflow
          </p>
        </div>
        <Button onClick={() => setShowAdjustDialog(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Adjust Balance
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Pending Adjustments</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-warning">{pendingCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Awaiting Apply</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{approvedCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Applied</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-success">{appliedCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Employees</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{Object.keys(balancesByEmployee).length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="balances" className="space-y-4">
        <TabsList>
          <TabsTrigger value="balances">Balances</TabsTrigger>
          <TabsTrigger value="pending">
            Pending Approval ({pendingAdjustments.length})
          </TabsTrigger>
          <TabsTrigger value="approved">
            Ready to Apply ({approvedAdjustments.length})
          </TabsTrigger>
          <TabsTrigger value="history">All Adjustments</TabsTrigger>
        </TabsList>

        {/* Balances Tab */}
        <TabsContent value="balances">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Employee Leave Balances</CardTitle>
                <div className="flex gap-2">
                  <div className="relative">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search employees..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-8 w-64"
                    />
                  </div>
                  <Select value={selectedLeaveType} onValueChange={setSelectedLeaveType}>
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      {LEAVE_TYPES.map(type => (
                        <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {Object.keys(balancesByEmployee).length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <User className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No leave balances found.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {Object.values(balancesByEmployee).map(({ employee, balances: empBalances }) => (
                    <Card key={employee?.id || 'unknown'} className="border">
                      <CardHeader className="pb-2">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                            <User className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <CardTitle className="text-base">
                              {employee?.first_name} {employee?.last_name}
                            </CardTitle>
                            <CardDescription>
                              {employee?.email} • {employee?.department}
                            </CardDescription>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="grid gap-2 md:grid-cols-3 lg:grid-cols-4">
                          {empBalances.map(balance => {
                            const remaining = balance.annual_entitlement + balance.carried_over - balance.used_days - balance.pending_days;
                            return (
                              <div
                                key={balance.id}
                                className="p-3 border rounded-lg bg-muted/30"
                              >
                                <div className="text-sm font-medium">
                                  {LEAVE_TYPES.find(t => t.value === balance.leave_type)?.label || balance.leave_type}
                                </div>
                                <div className="mt-1 flex items-baseline gap-1">
                                  <span className="text-2xl font-bold">{remaining}</span>
                                  <span className="text-sm text-muted-foreground">/ {balance.annual_entitlement + balance.carried_over}</span>
                                </div>
                                <div className="mt-1 text-xs text-muted-foreground">
                                  Used: {balance.used_days} • Pending: {balance.pending_days}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Pending Approval Tab */}
        <TabsContent value="pending">
          <Card>
            <CardHeader>
              <CardTitle>Pending Approval</CardTitle>
              <CardDescription>Review and approve balance adjustment requests</CardDescription>
            </CardHeader>
            <CardContent>
              {pendingAdjustments.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <CheckCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No pending adjustments.</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Employee</TableHead>
                      <TableHead>Leave Type</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Reason</TableHead>
                      <TableHead>Requested</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pendingAdjustments.map((adjustment) => (
                      <TableRow key={adjustment.id}>
                        <TableCell>
                          <div className="font-medium">
                            {adjustment.employee?.first_name} {adjustment.employee?.last_name}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {adjustment.employee?.email}
                          </div>
                        </TableCell>
                        <TableCell>
                          {LEAVE_TYPES.find(t => t.value === adjustment.leave_type)?.label}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            {adjustment.adjustment_amount > 0 ? (
                              <TrendingUp className="h-4 w-4 text-success" />
                            ) : (
                              <TrendingDown className="h-4 w-4 text-destructive" />
                            )}
                            <span className={adjustment.adjustment_amount > 0 ? 'text-success' : 'text-destructive'}>
                              {adjustment.adjustment_amount > 0 ? '+' : ''}{adjustment.adjustment_amount} days
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="max-w-xs truncate">{adjustment.reason}</TableCell>
                        <TableCell>
                          {format(new Date(adjustment.created_at), 'MMM d, yyyy')}
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() => approveAdjustment({ id: adjustment.id })}
                              disabled={isApproving}
                            >
                              <CheckCircle className="h-4 w-4 mr-1" />
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => rejectAdjustment({ id: adjustment.id })}
                              disabled={isApproving}
                            >
                              <XCircle className="h-4 w-4 mr-1" />
                              Reject
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Ready to Apply Tab */}
        <TabsContent value="approved">
          <Card>
            <CardHeader>
              <CardTitle>Ready to Apply</CardTitle>
              <CardDescription>Approved adjustments waiting to be applied to balances</CardDescription>
            </CardHeader>
            <CardContent>
              {approvedAdjustments.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Play className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No approved adjustments to apply.</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Employee</TableHead>
                      <TableHead>Leave Type</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Reason</TableHead>
                      <TableHead>Approved At</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {approvedAdjustments.map((adjustment) => (
                      <TableRow key={adjustment.id}>
                        <TableCell>
                          <div className="font-medium">
                            {adjustment.employee?.first_name} {adjustment.employee?.last_name}
                          </div>
                        </TableCell>
                        <TableCell>
                          {LEAVE_TYPES.find(t => t.value === adjustment.leave_type)?.label}
                        </TableCell>
                        <TableCell>
                          <span className={adjustment.adjustment_amount > 0 ? 'text-success' : 'text-destructive'}>
                            {adjustment.adjustment_amount > 0 ? '+' : ''}{adjustment.adjustment_amount} days
                          </span>
                        </TableCell>
                        <TableCell className="max-w-xs truncate">{adjustment.reason}</TableCell>
                        <TableCell>
                          {adjustment.approved_at && format(new Date(adjustment.approved_at), 'MMM d, yyyy HH:mm')}
                        </TableCell>
                        <TableCell>
                          <Button
                            size="sm"
                            onClick={() => applyAdjustment(adjustment.id)}
                            disabled={isApplying}
                          >
                            {isApplying && <LoadingSpinner className="h-4 w-4 mr-1" />}
                            <Play className="h-4 w-4 mr-1" />
                            Apply Now
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* History Tab */}
        <TabsContent value="history">
          <Card>
            <CardHeader>
              <CardTitle>All Adjustments</CardTitle>
              <CardDescription>Complete history of balance adjustments</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Employee</TableHead>
                    <TableHead>Leave Type</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {adjustments.map((adjustment) => (
                    <TableRow key={adjustment.id}>
                      <TableCell>
                        <div className="font-medium">
                          {adjustment.employee?.first_name} {adjustment.employee?.last_name}
                        </div>
                      </TableCell>
                      <TableCell>
                        {LEAVE_TYPES.find(t => t.value === adjustment.leave_type)?.label}
                      </TableCell>
                      <TableCell>
                        <span className={adjustment.adjustment_amount > 0 ? 'text-success' : 'text-destructive'}>
                          {adjustment.adjustment_amount > 0 ? '+' : ''}{adjustment.adjustment_amount} days
                        </span>
                      </TableCell>
                      <TableCell>{getStatusBadge(adjustment.status)}</TableCell>
                      <TableCell>
                        {format(new Date(adjustment.created_at), 'MMM d, yyyy')}
                      </TableCell>
                      <TableCell>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleViewAudit(adjustment.id)}
                        >
                          <History className="h-4 w-4 mr-1" />
                          Audit
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Create Adjustment Dialog */}
      <Dialog open={showAdjustDialog} onOpenChange={setShowAdjustDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Adjust Leave Balance</DialogTitle>
            <DialogDescription>
              Create a balance adjustment request for an employee
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Employee ID</Label>
              <Input
                value={adjustEmployeeId}
                onChange={(e) => setAdjustEmployeeId(e.target.value)}
                placeholder="Enter employee UUID"
              />
            </div>

            <div className="space-y-2">
              <Label>Leave Type</Label>
              <Select value={adjustLeaveType} onValueChange={setAdjustLeaveType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {LEAVE_TYPES.map(type => (
                    <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Adjustment Amount (days)</Label>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => setAdjustAmount(prev => prev - 1)}
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <Input
                  type="number"
                  value={adjustAmount}
                  onChange={(e) => setAdjustAmount(parseInt(e.target.value) || 0)}
                  className="text-center"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => setAdjustAmount(prev => prev + 1)}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Use positive for additions, negative for deductions
              </p>
            </div>

            <div className="space-y-2">
              <Label>Reason *</Label>
              <Textarea
                value={adjustReason}
                onChange={(e) => setAdjustReason(e.target.value)}
                placeholder="Explain the reason for this adjustment..."
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowAdjustDialog(false); resetAdjustForm(); }}>
              Cancel
            </Button>
            <Button
              onClick={handleCreateAdjustment}
              disabled={!adjustEmployeeId || !adjustReason || adjustAmount === 0 || isCreating}
            >
              {isCreating && <LoadingSpinner className="h-4 w-4 mr-2" />}
              Submit Adjustment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Audit Trail Drawer */}
      <Sheet open={showAuditDrawer} onOpenChange={setShowAuditDrawer}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Audit Trail</SheetTitle>
            <SheetDescription>
              Complete history of events for this adjustment
            </SheetDescription>
          </SheetHeader>

          <ScrollArea className="h-[calc(100vh-120px)] mt-4">
            <div className="space-y-4">
              {auditEvents.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">No events found.</p>
              ) : (
                auditEvents.map((event, index) => (
                  <div key={event.id} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center">
                        {getEventIcon(event.event_type)}
                      </div>
                      {index < auditEvents.length - 1 && (
                        <div className="w-px h-full bg-border" />
                      )}
                    </div>
                    <div className="flex-1 pb-4">
                      <div className="flex items-center gap-2">
                        <span className="font-medium capitalize">{event.event_type}</span>
                        <span className="text-xs text-muted-foreground">
                          {format(new Date(event.created_at), 'MMM d, yyyy HH:mm:ss')}
                        </span>
                      </div>
                      {event.event_note && (
                        <p className="text-sm text-muted-foreground mt-1">{event.event_note}</p>
                      )}
                      {event.event_payload && (
                        <pre className="text-xs bg-muted p-2 rounded mt-2 overflow-auto">
                          {JSON.stringify(event.event_payload, null, 2)}
                        </pre>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </ScrollArea>
        </SheetContent>
      </Sheet>
    </div>
  );
};

export default LeaveBalanceAdmin;
