/**
 * Billing Refunds Manager - Super Admin
 * Refund requests with founder approval workflow
 */

import React, { useState } from 'react';
import { useBillingRefunds, CreateRefundRequestInput } from '@/hooks/super-admin/useBillingRefunds';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Plus, Loader2, RefreshCw, AlertTriangle, CheckCircle, XCircle, Clock, Play } from 'lucide-react';
import { formatNGN } from '@/lib/billing/proration';
import { format } from 'date-fns';

export default function BillingRefundsManager() {
  const {
    refundRequests,
    pendingCount,
    isLoading,
    threshold,
    createRefundRequest,
    approveRefund,
    rejectRefund,
    executeRefund,
    cancelRefundRequest,
    isCreating,
    isApproving,
    isExecuting
  } = useBillingRefunds();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<string | null>(null);
  const [decisionNote, setDecisionNote] = useState('');
  const [formData, setFormData] = useState<Partial<CreateRefundRequestInput>>({
    payment_transaction_id: '',
    company_id: '',
    requested_amount: 0,
    reason: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createRefundRequest({
      payment_transaction_id: formData.payment_transaction_id || '',
      company_id: formData.company_id || '',
      requested_amount: formData.requested_amount || 0,
      reason: formData.reason || ''
    });
    setIsDialogOpen(false);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      payment_transaction_id: '',
      company_id: '',
      requested_amount: 0,
      reason: ''
    });
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'pending':
        return { icon: Clock, color: 'text-yellow-500', badge: 'outline' as const };
      case 'approved':
        return { icon: CheckCircle, color: 'text-green-500', badge: 'default' as const };
      case 'rejected':
        return { icon: XCircle, color: 'text-red-500', badge: 'destructive' as const };
      case 'executed':
        return { icon: CheckCircle, color: 'text-blue-500', badge: 'default' as const };
      case 'cancelled':
        return { icon: XCircle, color: 'text-gray-500', badge: 'secondary' as const };
      default:
        return { icon: Clock, color: 'text-gray-500', badge: 'outline' as const };
    }
  };

  const pendingRequests = refundRequests.filter(r => r.status === 'pending');
  const approvedRequests = refundRequests.filter(r => r.status === 'approved');
  const completedRequests = refundRequests.filter(r => ['executed', 'rejected', 'cancelled'].includes(r.status));

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Refund Management</h1>
          <p className="text-muted-foreground">
            Process refunds with founder approval for amounts ≥ {formatNGN(threshold)}
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              New Refund Request
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Refund Request</DialogTitle>
              <DialogDescription>
                Amounts ≥ {formatNGN(threshold)} require founder approval
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="payment_transaction_id">Payment Transaction ID</Label>
                <Input
                  id="payment_transaction_id"
                  value={formData.payment_transaction_id}
                  onChange={(e) => setFormData({ ...formData, payment_transaction_id: e.target.value })}
                  placeholder="Transaction UUID"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="company_id">Company ID</Label>
                <Input
                  id="company_id"
                  value={formData.company_id}
                  onChange={(e) => setFormData({ ...formData, company_id: e.target.value })}
                  placeholder="Company UUID"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="requested_amount">Amount (₦)</Label>
                <Input
                  id="requested_amount"
                  type="number"
                  min="0"
                  step="100"
                  value={formData.requested_amount}
                  onChange={(e) => setFormData({ ...formData, requested_amount: parseFloat(e.target.value) || 0 })}
                  required
                />
                {(formData.requested_amount || 0) >= threshold && (
                  <Alert variant="destructive" className="mt-2">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle>Founder Approval Required</AlertTitle>
                    <AlertDescription>
                      This amount exceeds the {formatNGN(threshold)} threshold
                    </AlertDescription>
                  </Alert>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="reason">Reason</Label>
                <Textarea
                  id="reason"
                  value={formData.reason}
                  onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                  placeholder="Reason for refund..."
                  required
                />
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isCreating}>
                  {isCreating && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  Submit Request
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {pendingCount > 0 && (
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Pending Approvals</AlertTitle>
          <AlertDescription>
            {pendingCount} refund request{pendingCount !== 1 ? 's' : ''} awaiting founder approval
          </AlertDescription>
        </Alert>
      )}

      <Tabs defaultValue="pending">
        <TabsList>
          <TabsTrigger value="pending" className="relative">
            Pending
            {pendingCount > 0 && (
              <Badge variant="destructive" className="ml-2 h-5 w-5 p-0 flex items-center justify-center text-xs">
                {pendingCount}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="approved">
            Ready to Execute
            {approvedRequests.length > 0 && (
              <Badge variant="default" className="ml-2 h-5 w-5 p-0 flex items-center justify-center text-xs">
                {approvedRequests.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="completed">Completed</TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Pending Approval
              </CardTitle>
              <CardDescription>
                Refund requests awaiting founder decision
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Amount</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead>Requested</TableHead>
                    <TableHead>Threshold</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pendingRequests.map((request) => (
                    <TableRow key={request.id}>
                      <TableCell className="font-mono font-medium">
                        {formatNGN(request.requested_amount)}
                      </TableCell>
                      <TableCell className="max-w-[200px] truncate">
                        {request.reason}
                      </TableCell>
                      <TableCell>
                        {format(new Date(request.created_at), 'MMM d, yyyy HH:mm')}
                      </TableCell>
                      <TableCell>
                        {request.requested_amount >= request.threshold_amount ? (
                          <Badge variant="destructive">Above Threshold</Badge>
                        ) : (
                          <Badge variant="outline">Below Threshold</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right space-x-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedRequest(request.id);
                            approveRefund({ requestId: request.id, decisionNote: 'Approved' });
                          }}
                          disabled={isApproving}
                        >
                          <CheckCircle className="h-4 w-4 mr-1" />
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => {
                            const note = prompt('Rejection reason:');
                            if (note) {
                              rejectRefund({ requestId: request.id, decisionNote: note });
                            }
                          }}
                        >
                          <XCircle className="h-4 w-4 mr-1" />
                          Reject
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  {pendingRequests.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                        No pending refund requests
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="approved" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Play className="h-5 w-5" />
                Ready to Execute
              </CardTitle>
              <CardDescription>
                Approved refunds waiting for execution
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Amount</TableHead>
                    <TableHead>Approved By</TableHead>
                    <TableHead>Approved At</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {approvedRequests.map((request) => (
                    <TableRow key={request.id}>
                      <TableCell className="font-mono font-medium">
                        {formatNGN(request.requested_amount)}
                      </TableCell>
                      <TableCell>
                        {request.approved_by || 'N/A'}
                      </TableCell>
                      <TableCell>
                        {request.approved_at 
                          ? format(new Date(request.approved_at), 'MMM d, yyyy HH:mm')
                          : 'N/A'
                        }
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          size="sm"
                          onClick={() => executeRefund(request.id)}
                          disabled={isExecuting}
                        >
                          {isExecuting && <Loader2 className="h-4 w-4 mr-1 animate-spin" />}
                          <RefreshCw className="h-4 w-4 mr-1" />
                          Execute Refund
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  {approvedRequests.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                        No approved refunds waiting for execution
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="completed" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Completed Refunds</CardTitle>
              <CardDescription>
                History of executed, rejected, and cancelled refunds
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead>Decision Note</TableHead>
                    <TableHead>Completed</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {completedRequests.map((request) => {
                    const status = getStatusConfig(request.status);
                    const StatusIcon = status.icon;
                    return (
                      <TableRow key={request.id}>
                        <TableCell className="font-mono font-medium">
                          {formatNGN(request.requested_amount)}
                        </TableCell>
                        <TableCell>
                          <Badge variant={status.badge} className="capitalize">
                            <StatusIcon className={`h-3 w-3 mr-1 ${status.color}`} />
                            {request.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="max-w-[150px] truncate">
                          {request.reason}
                        </TableCell>
                        <TableCell className="max-w-[150px] truncate">
                          {request.decision_note || 'N/A'}
                        </TableCell>
                        <TableCell>
                          {format(new Date(request.updated_at), 'MMM d, yyyy')}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                  {completedRequests.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                        No completed refunds yet
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
