import React, { useState } from 'react';
import { useAdminLeaseManagement, AdminLease, AdminHold, AdminConflict } from '@/hooks/useAdminLeaseManagement';
import { useTenant } from '@/contexts/TenantContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle 
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Building, 
  AlertTriangle, 
  Clock, 
  Users, 
  RefreshCw, 
  Loader2,
  Calendar,
  XCircle,
  CheckCircle,
  FileText,
  DollarSign,
  ArrowRightLeft
} from 'lucide-react';
import { format, differenceInDays } from 'date-fns';

const OfficeLeasesAdminPage: React.FC = () => {
  const { tenantId, isLoading: tenantLoading } = useTenant();
  const {
    leases,
    holds,
    conflicts,
    loading,
    error,
    refetch,
    cancelHold,
    terminateLease,
    forceRenewLease,
    convertHoldToLease,
    resolveConflict,
    getActiveLeases,
    getActiveHolds,
    getPendingRenewals,
    getUnresolvedConflicts
  } = useAdminLeaseManagement(tenantId);

  const [selectedLease, setSelectedLease] = useState<AdminLease | null>(null);
  const [selectedHold, setSelectedHold] = useState<AdminHold | null>(null);
  const [selectedConflict, setSelectedConflict] = useState<AdminConflict | null>(null);
  
  const [showRenewDialog, setShowRenewDialog] = useState(false);
  const [showCancelHoldDialog, setShowCancelHoldDialog] = useState(false);
  const [showTerminateDialog, setShowTerminateDialog] = useState(false);
  const [showResolveDialog, setShowResolveDialog] = useState(false);
  
  const [renewTermUnit, setRenewTermUnit] = useState('month');
  const [renewTermCount, setRenewTermCount] = useState(1);
  const [cancelReason, setCancelReason] = useState('');
  const [issueRefund, setIssueRefund] = useState(true);
  const [terminateReason, setTerminateReason] = useState('');
  const [resolveAction, setResolveAction] = useState<'keep_tenant' | 'keep_prospect' | 'relocate_prospect'>('keep_tenant');
  const [resolveNotes, setResolveNotes] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const activeLeases = getActiveLeases();
  const activeHolds = getActiveHolds();
  const pendingRenewals = getPendingRenewals();
  const unresolvedConflicts = getUnresolvedConflicts();

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      ACTIVE: 'default',
      RENEWAL_PENDING: 'secondary',
      NOTICE_GIVEN: 'outline',
      ENDED: 'outline',
      TERMINATED: 'destructive',
      HOLD_ACTIVE: 'default',
      HOLD_EXPIRED: 'outline',
      CONVERTED: 'default',
      REFUNDED: 'secondary',
      CANCELLED: 'destructive',
    };
    return <Badge variant={variants[status] || 'outline'}>{status.replace('_', ' ')}</Badge>;
  };

  const handleForceRenew = async () => {
    if (!selectedLease) return;
    setActionLoading(true);
    await forceRenewLease(selectedLease.id, renewTermUnit, renewTermCount);
    setActionLoading(false);
    setShowRenewDialog(false);
    setSelectedLease(null);
  };

  const handleCancelHold = async () => {
    if (!selectedHold) return;
    setActionLoading(true);
    await cancelHold(selectedHold.id, cancelReason, issueRefund);
    setActionLoading(false);
    setShowCancelHoldDialog(false);
    setSelectedHold(null);
    setCancelReason('');
  };

  const handleTerminateLease = async () => {
    if (!selectedLease) return;
    setActionLoading(true);
    await terminateLease(selectedLease.id, terminateReason);
    setActionLoading(false);
    setShowTerminateDialog(false);
    setSelectedLease(null);
    setTerminateReason('');
  };

  const handleResolveConflict = async () => {
    if (!selectedConflict) return;
    setActionLoading(true);
    await resolveConflict(selectedConflict.id, resolveNotes, resolveAction);
    setActionLoading(false);
    setShowResolveDialog(false);
    setSelectedConflict(null);
    setResolveNotes('');
  };

  const handleConvertHold = async (hold: AdminHold) => {
    setActionLoading(true);
    await convertHoldToLease(hold.id);
    setActionLoading(false);
  };

  if (loading || tenantLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Building className="h-8 w-8" />
            Office Leases Management
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage leases, holds, renewals, and resolve conflicts
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => refetch()}>
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      {error && (
        <Card className="border-destructive">
          <CardContent className="pt-6">
            <p className="text-destructive">{error}</p>
          </CardContent>
        </Card>
      )}

      {/* Summary Cards */}
      <div className="grid md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <Building className="h-4 w-4" />
              Active Leases
            </CardDescription>
            <CardTitle className="text-3xl">{activeLeases.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Active Holds
            </CardDescription>
            <CardTitle className="text-3xl">{activeHolds.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card className={pendingRenewals.length > 0 ? 'border-amber-500' : ''}>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Pending Renewals
            </CardDescription>
            <CardTitle className="text-3xl">{pendingRenewals.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card className={unresolvedConflicts.length > 0 ? 'border-destructive' : ''}>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              Unresolved Conflicts
            </CardDescription>
            <CardTitle className="text-3xl">{unresolvedConflicts.length}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Tabs defaultValue="leases" className="space-y-6">
        <TabsList>
          <TabsTrigger value="leases" className="gap-2">
            <Building className="h-4 w-4" />
            Leases ({leases.length})
          </TabsTrigger>
          <TabsTrigger value="holds" className="gap-2">
            <Clock className="h-4 w-4" />
            Holds ({holds.length})
          </TabsTrigger>
          <TabsTrigger value="conflicts" className="gap-2">
            <AlertTriangle className="h-4 w-4" />
            Conflicts ({conflicts.length})
          </TabsTrigger>
        </TabsList>

        {/* Leases Tab */}
        <TabsContent value="leases">
          <ScrollArea className="h-[600px]">
            <div className="space-y-4">
              {leases.length === 0 ? (
                <Card>
                  <CardContent className="py-12 text-center">
                    <Building className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <h3 className="text-lg font-semibold">No Leases</h3>
                    <p className="text-muted-foreground">No office leases have been created yet.</p>
                  </CardContent>
                </Card>
              ) : (
                leases.map((lease) => {
                  const daysUntilDeadline = differenceInDays(new Date(lease.renewal_deadline), new Date());
                  const isUrgent = daysUntilDeadline <= 7 && daysUntilDeadline > 0 && lease.status === 'ACTIVE';
                  
                  return (
                    <Card key={lease.id} className={isUrgent ? 'border-amber-500' : ''}>
                      <CardContent className="pt-6">
                        <div className="flex items-start justify-between">
                          <div className="space-y-2">
                            <div className="flex items-center gap-3">
                              <h3 className="font-semibold text-lg">
                                {lease.suite?.name || 'Unknown Suite'}
                              </h3>
                              {getStatusBadge(lease.status)}
                              {isUrgent && (
                                <Badge variant="destructive" className="gap-1">
                                  <AlertTriangle className="h-3 w-3" />
                                  {daysUntilDeadline} days to deadline
                                </Badge>
                              )}
                            </div>
                            <div className="text-sm text-muted-foreground space-y-1">
                              <p className="flex items-center gap-2">
                                <Users className="h-4 w-4" />
                                {lease.tenant_name || lease.tenant_email || 'Unknown Tenant'}
                                {lease.tenant_company && ` (${lease.tenant_company})`}
                              </p>
                              <p className="flex items-center gap-2">
                                <Calendar className="h-4 w-4" />
                                {format(new Date(lease.start_date), 'MMM d, yyyy')} - {format(new Date(lease.end_date), 'MMM d, yyyy')}
                              </p>
                              <p className="flex items-center gap-2">
                                <DollarSign className="h-4 w-4" />
                                ₦{lease.monthly_rent?.toLocaleString()}/mo • {lease.term_count} {lease.term_unit}(s)
                              </p>
                              <p className="text-xs">
                                Renewal deadline: {format(new Date(lease.renewal_deadline), 'MMM d, yyyy')}
                              </p>
                            </div>
                          </div>
                          <div className="flex flex-col gap-2">
                            {lease.status === 'ACTIVE' && (
                              <>
                                <Button 
                                  size="sm" 
                                  variant="outline"
                                  onClick={() => {
                                    setSelectedLease(lease);
                                    setShowRenewDialog(true);
                                  }}
                                >
                                  <CheckCircle className="h-4 w-4 mr-1" />
                                  Force Renew
                                </Button>
                                <Button 
                                  size="sm" 
                                  variant="destructive"
                                  onClick={() => {
                                    setSelectedLease(lease);
                                    setShowTerminateDialog(true);
                                  }}
                                >
                                  <XCircle className="h-4 w-4 mr-1" />
                                  Terminate
                                </Button>
                              </>
                            )}
                            {lease.invoice_id && (
                              <Button size="sm" variant="ghost">
                                <FileText className="h-4 w-4 mr-1" />
                                View Invoice
                              </Button>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })
              )}
            </div>
          </ScrollArea>
        </TabsContent>

        {/* Holds Tab */}
        <TabsContent value="holds">
          <ScrollArea className="h-[600px]">
            <div className="space-y-4">
              {holds.length === 0 ? (
                <Card>
                  <CardContent className="py-12 text-center">
                    <Clock className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <h3 className="text-lg font-semibold">No Holds</h3>
                    <p className="text-muted-foreground">No suite holds have been placed.</p>
                  </CardContent>
                </Card>
              ) : (
                holds.map((hold) => {
                  const isExpiringSoon = new Date(hold.hold_expires_at) < new Date(Date.now() + 24 * 60 * 60 * 1000);
                  
                  return (
                    <Card key={hold.id} className={hold.status === 'HOLD_ACTIVE' && isExpiringSoon ? 'border-amber-500' : ''}>
                      <CardContent className="pt-6">
                        <div className="flex items-start justify-between">
                          <div className="space-y-2">
                            <div className="flex items-center gap-3">
                              <h3 className="font-semibold text-lg">
                                {hold.suite?.name || 'Unknown Suite'}
                              </h3>
                              {getStatusBadge(hold.status)}
                              {hold.deposit_paid && (
                                <Badge variant="default" className="gap-1 bg-green-600">
                                  <DollarSign className="h-3 w-3" />
                                  Deposit Paid
                                </Badge>
                              )}
                            </div>
                            <div className="text-sm text-muted-foreground space-y-1">
                              <p className="flex items-center gap-2">
                                <Users className="h-4 w-4" />
                                {hold.lead_name} • {hold.lead_email}
                              </p>
                              <p className="flex items-center gap-2">
                                <Calendar className="h-4 w-4" />
                                Desired start: {format(new Date(hold.desired_start_date), 'MMM d, yyyy')}
                              </p>
                              <p className="text-xs">
                                Hold expires: {format(new Date(hold.hold_expires_at), 'MMM d, yyyy h:mm a')}
                              </p>
                              {hold.deposit_amount > 0 && (
                                <p className="flex items-center gap-2">
                                  <DollarSign className="h-4 w-4" />
                                  Deposit: ₦{hold.deposit_amount.toLocaleString()}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="flex flex-col gap-2">
                            {hold.status === 'HOLD_ACTIVE' && (
                              <>
                                <Button 
                                  size="sm" 
                                  onClick={() => handleConvertHold(hold)}
                                  disabled={actionLoading}
                                >
                                  <ArrowRightLeft className="h-4 w-4 mr-1" />
                                  Convert to Lease
                                </Button>
                                <Button 
                                  size="sm" 
                                  variant="destructive"
                                  onClick={() => {
                                    setSelectedHold(hold);
                                    setShowCancelHoldDialog(true);
                                  }}
                                >
                                  <XCircle className="h-4 w-4 mr-1" />
                                  Cancel Hold
                                </Button>
                              </>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })
              )}
            </div>
          </ScrollArea>
        </TabsContent>

        {/* Conflicts Tab */}
        <TabsContent value="conflicts">
          <ScrollArea className="h-[600px]">
            <div className="space-y-4">
              {conflicts.length === 0 ? (
                <Card>
                  <CardContent className="py-12 text-center">
                    <AlertTriangle className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <h3 className="text-lg font-semibold">No Conflicts</h3>
                    <p className="text-muted-foreground">No conflicts have been recorded.</p>
                  </CardContent>
                </Card>
              ) : (
                conflicts.map((conflict) => {
                  const isResolved = !!conflict.metadata?.resolved_at;
                  
                  return (
                    <Card key={conflict.id} className={!isResolved ? 'border-destructive' : ''}>
                      <CardContent className="pt-6">
                        <div className="flex items-start justify-between">
                          <div className="space-y-2">
                            <div className="flex items-center gap-3">
                              <h3 className="font-semibold text-lg">
                                {conflict.conflict_type.replace('_', ' ')}
                              </h3>
                              <Badge variant={isResolved ? 'default' : 'destructive'}>
                                {isResolved ? 'Resolved' : 'Open'}
                              </Badge>
                            </div>
                            <div className="text-sm text-muted-foreground space-y-1">
                              <p>Suite: {conflict.suite?.name || conflict.suite_resource_id}</p>
                              <p>Resolution: {conflict.resolution}</p>
                              <p className="text-xs">
                                Created: {format(new Date(conflict.created_at), 'MMM d, yyyy h:mm a')}
                              </p>
                            </div>
                          </div>
                          {!isResolved && (
                            <Button 
                              size="sm"
                              onClick={() => {
                                setSelectedConflict(conflict);
                                setShowResolveDialog(true);
                              }}
                            >
                              Resolve
                            </Button>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })
              )}
            </div>
          </ScrollArea>
        </TabsContent>
      </Tabs>

      {/* Force Renew Dialog */}
      <Dialog open={showRenewDialog} onOpenChange={setShowRenewDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Force Lease Renewal</DialogTitle>
            <DialogDescription>
              Initiate a renewal for {selectedLease?.tenant_name || 'this tenant'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Term Unit</Label>
                <Select value={renewTermUnit} onValueChange={setRenewTermUnit}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="month">Month</SelectItem>
                    <SelectItem value="quarter">Quarter</SelectItem>
                    <SelectItem value="year">Year</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Term Count</Label>
                <Input 
                  type="number" 
                  min={1} 
                  value={renewTermCount}
                  onChange={(e) => setRenewTermCount(parseInt(e.target.value) || 1)}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRenewDialog(false)}>Cancel</Button>
            <Button onClick={handleForceRenew} disabled={actionLoading}>
              {actionLoading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Initiate Renewal
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Cancel Hold Dialog */}
      <Dialog open={showCancelHoldDialog} onOpenChange={setShowCancelHoldDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel Hold</DialogTitle>
            <DialogDescription>
              Cancel the hold for {selectedHold?.lead_name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Reason for cancellation</Label>
              <Textarea 
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="Enter reason..."
              />
            </div>
            {selectedHold?.deposit_paid && (
              <div className="flex items-center justify-between">
                <Label>Issue deposit refund</Label>
                <Switch checked={issueRefund} onCheckedChange={setIssueRefund} />
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCancelHoldDialog(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleCancelHold} disabled={actionLoading || !cancelReason}>
              {actionLoading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Cancel Hold
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Terminate Lease Dialog */}
      <Dialog open={showTerminateDialog} onOpenChange={setShowTerminateDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Terminate Lease</DialogTitle>
            <DialogDescription>
              This action will end the lease immediately. This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Reason for termination</Label>
              <Textarea 
                value={terminateReason}
                onChange={(e) => setTerminateReason(e.target.value)}
                placeholder="Enter reason..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowTerminateDialog(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleTerminateLease} disabled={actionLoading || !terminateReason}>
              {actionLoading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Terminate Lease
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Resolve Conflict Dialog */}
      <Dialog open={showResolveDialog} onOpenChange={setShowResolveDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Resolve Conflict</DialogTitle>
            <DialogDescription>
              Choose how to resolve this conflict
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Resolution Action</Label>
              <Select value={resolveAction} onValueChange={(v: any) => setResolveAction(v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="keep_tenant">Keep Tenant (Cancel Hold)</SelectItem>
                  <SelectItem value="keep_prospect">Keep Prospect (Let Lease End)</SelectItem>
                  <SelectItem value="relocate_prospect">Relocate Prospect to Alternative</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Resolution Notes</Label>
              <Textarea 
                value={resolveNotes}
                onChange={(e) => setResolveNotes(e.target.value)}
                placeholder="Enter resolution details..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowResolveDialog(false)}>Cancel</Button>
            <Button onClick={handleResolveConflict} disabled={actionLoading || !resolveNotes}>
              {actionLoading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Resolve Conflict
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default OfficeLeasesAdminPage;
