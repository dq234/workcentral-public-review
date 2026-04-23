import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Workflow, 
  Plus, 
  CheckCircle, 
  Clock, 
  AlertTriangle, 
  User, 
  Calendar,
  FileText,
  Eye
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface ContractApproval {
  id: string;
  contract_id: string;
  contract_title: string;
  contract_counterparty: string;
  current_step: number;
  total_steps: number;
  status: string;
  notes?: string;
  created_at: string;
}

const ApprovalWorkflowEngine: React.FC = () => {
  const [approvals, setApprovals] = useState<ContractApproval[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchApprovals();
  }, []);

  const fetchApprovals = async () => {
    try {
      const { data, error } = await supabase
        .from('contract_approvals')
        .select(`
          *,
          internal_contracts!inner(title, counterparty)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const transformedData = data.map(approval => ({
        id: approval.id,
        contract_id: approval.contract_id,
        contract_title: approval.internal_contracts.title,
        contract_counterparty: approval.internal_contracts.counterparty,
        current_step: approval.current_step,
        total_steps: approval.total_steps,
        status: approval.status,
        notes: approval.notes,
        created_at: approval.created_at
      }));

      setApprovals(transformedData);
    } catch (error: any) {
      console.error('Error fetching approvals:', error);
      toast.error('Failed to load approvals');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (approvalId: string) => {
    try {
      const { error } = await supabase
        .from('contract_approvals')
        .update({
          status: 'approved',
          approved_by: (await supabase.auth.getUser()).data.user?.id,
          approved_at: new Date().toISOString()
        })
        .eq('id', approvalId);

      if (error) throw error;
      
      toast.success('Contract approved successfully');
      fetchApprovals();
    } catch (error: any) {
      console.error('Error approving contract:', error);
      toast.error('Failed to approve contract');
    }
  };

  const handleReject = async (approvalId: string, reason: string) => {
    try {
      const { error } = await supabase
        .from('contract_approvals')
        .update({
          status: 'rejected',
          rejection_reason: reason,
          approved_by: (await supabase.auth.getUser()).data.user?.id,
          approved_at: new Date().toISOString()
        })
        .eq('id', approvalId);

      if (error) throw error;
      
      toast.success('Contract rejected');
      fetchApprovals();
    } catch (error: any) {
      console.error('Error rejecting contract:', error);
      toast.error('Failed to reject contract');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-green-100 text-green-800 border-green-200';
      case 'rejected': return 'bg-red-100 text-red-800 border-red-200';
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved': return <CheckCircle className="h-4 w-4" />;
      case 'rejected': return <AlertTriangle className="h-4 w-4" />;
      case 'pending': return <Clock className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  const filteredApprovals = approvals.filter(approval => 
    statusFilter === 'all' || approval.status === statusFilter
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Contract Approvals</h3>
          <p className="text-sm text-muted-foreground">Review and approve pending contracts</p>
        </div>
        <div className="flex items-center gap-4">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid gap-4">
        {filteredApprovals.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <Workflow className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">No approvals found</h3>
              <p className="text-muted-foreground">
                {statusFilter === 'all' 
                  ? 'There are no contract approvals to review at this time.'
                  : `No ${statusFilter} approvals found.`
                }
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredApprovals.map((approval) => (
            <Card key={approval.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-4">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <CardTitle className="text-lg">{approval.contract_title}</CardTitle>
                    <p className="text-sm text-muted-foreground">
                      Counterparty: {approval.contract_counterparty}
                    </p>
                  </div>
                  <Badge className={`${getStatusColor(approval.status)} flex items-center gap-1`}>
                    {getStatusIcon(approval.status)}
                    {approval.status.charAt(0).toUpperCase() + approval.status.slice(1)}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-6 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <User className="h-4 w-4" />
                      Step {approval.current_step} of {approval.total_steps}
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      {new Date(approval.created_at).toLocaleDateString()}
                    </div>
                  </div>
                  
                  {approval.status === 'pending' && (
                    <div className="flex items-center gap-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleReject(approval.id, 'Rejected by reviewer')}
                      >
                        Reject
                      </Button>
                      <Button 
                        size="sm"
                        onClick={() => handleApprove(approval.id)}
                      >
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Approve
                      </Button>
                    </div>
                  )}
                </div>
                
                {approval.notes && (
                  <div className="mt-4 p-3 bg-muted rounded-lg">
                    <p className="text-sm text-muted-foreground">{approval.notes}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default ApprovalWorkflowEngine;