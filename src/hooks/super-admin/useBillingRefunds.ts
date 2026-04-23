/**
 * Hook for managing refunds with governance (Founder approval workflow)
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { logAdminAction, logFailedAdminAction } from '@/lib/audit/logAdminAction';
import { toast } from 'sonner';

export interface RefundApprovalRequest {
  id: string;
  refund_id: string | null;
  payment_transaction_id: string | null;
  company_id: string | null;
  requested_amount: number;
  currency: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected' | 'executed' | 'cancelled';
  requested_by: string | null;
  approved_by: string | null;
  approved_at: string | null;
  decision_note: string | null;
  threshold_amount: number;
  created_at: string;
  updated_at: string;
  metadata: Record<string, unknown>;
}

export interface CreateRefundRequestInput {
  payment_transaction_id: string;
  company_id: string;
  requested_amount: number;
  reason: string;
}

// Default threshold in NGN - amounts >= this require founder approval
const DEFAULT_THRESHOLD = 50000;

export function useBillingRefunds() {
  const queryClient = useQueryClient();

  // Fetch all refund approval requests
  const {
    data: refundRequests = [],
    isLoading,
    error,
    refetch
  } = useQuery({
    queryKey: ['refund-approval-requests'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('refund_approval_requests')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as RefundApprovalRequest[];
    }
  });

  // Get pending requests count
  const pendingCount = refundRequests.filter(r => r.status === 'pending').length;

  // Create refund request
  const createRefundRequest = useMutation({
    mutationFn: async (input: CreateRefundRequestInput) => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        
        const requiresApproval = input.requested_amount >= DEFAULT_THRESHOLD;
        
        const { data, error } = await supabase
          .from('refund_approval_requests')
          .insert({
            payment_transaction_id: input.payment_transaction_id,
            company_id: input.company_id,
            requested_amount: input.requested_amount,
            currency: 'NGN',
            reason: input.reason,
            status: 'pending',
            requested_by: user?.id,
            threshold_amount: DEFAULT_THRESHOLD,
            metadata: {
              requires_approval: requiresApproval,
              auto_approve_eligible: !requiresApproval
            }
          })
          .select()
          .single();

        if (error) throw error;

        await logAdminAction({
          eventType: 'refund_requested',
          companyId: input.company_id,
          paymentTransactionId: input.payment_transaction_id,
          amount: input.requested_amount,
          metadata: {
            request_id: data.id,
            reason: input.reason,
            requires_approval: requiresApproval
          }
        });

        return data;
      } catch (error) {
        await logFailedAdminAction(
          { 
            eventType: 'refund_requested', 
            companyId: input.company_id,
            amount: input.requested_amount,
            metadata: { input } 
          },
          error instanceof Error ? error.message : 'Unknown error'
        );
        throw error;
      }
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['refund-approval-requests'] });
      const message = data.requested_amount >= DEFAULT_THRESHOLD
        ? 'Refund request created - pending founder approval'
        : 'Refund request created';
      toast.success(message);
    },
    onError: (error) => {
      toast.error(`Failed to create refund request: ${error.message}`);
    }
  });

  // Approve refund (founder only)
  const approveRefund = useMutation({
    mutationFn: async ({ 
      requestId, 
      decisionNote 
    }: { 
      requestId: string; 
      decisionNote?: string 
    }) => {
      try {
        const { data: { user } } = await supabase.auth.getUser();

        const { data, error } = await supabase
          .from('refund_approval_requests')
          .update({
            status: 'approved',
            approved_by: user?.id,
            approved_at: new Date().toISOString(),
            decision_note: decisionNote
          })
          .eq('id', requestId)
          .eq('status', 'pending')
          .select()
          .single();

        if (error) throw error;

        await logAdminAction({
          eventType: 'refund_approved',
          companyId: data.company_id || undefined,
          paymentTransactionId: data.payment_transaction_id || undefined,
          amount: data.requested_amount,
          metadata: {
            request_id: requestId,
            decision_note: decisionNote
          }
        });

        return data;
      } catch (error) {
        await logFailedAdminAction(
          { eventType: 'refund_approved', metadata: { requestId } },
          error instanceof Error ? error.message : 'Unknown error'
        );
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['refund-approval-requests'] });
      toast.success('Refund approved - ready for execution');
    },
    onError: (error) => {
      toast.error(`Failed to approve refund: ${error.message}`);
    }
  });

  // Reject refund (founder only)
  const rejectRefund = useMutation({
    mutationFn: async ({ 
      requestId, 
      decisionNote 
    }: { 
      requestId: string; 
      decisionNote: string 
    }) => {
      try {
        const { data: { user } } = await supabase.auth.getUser();

        const { data, error } = await supabase
          .from('refund_approval_requests')
          .update({
            status: 'rejected',
            approved_by: user?.id,
            approved_at: new Date().toISOString(),
            decision_note: decisionNote
          })
          .eq('id', requestId)
          .eq('status', 'pending')
          .select()
          .single();

        if (error) throw error;

        await logAdminAction({
          eventType: 'refund_rejected',
          companyId: data.company_id || undefined,
          paymentTransactionId: data.payment_transaction_id || undefined,
          amount: data.requested_amount,
          metadata: {
            request_id: requestId,
            decision_note: decisionNote
          }
        });

        return data;
      } catch (error) {
        await logFailedAdminAction(
          { eventType: 'refund_rejected', metadata: { requestId } },
          error instanceof Error ? error.message : 'Unknown error'
        );
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['refund-approval-requests'] });
      toast.success('Refund rejected');
    },
    onError: (error) => {
      toast.error(`Failed to reject refund: ${error.message}`);
    }
  });

  // Execute refund (calls edge function)
  const executeRefund = useMutation({
    mutationFn: async (requestId: string) => {
      try {
        // Call edge function to execute refund
        const { data, error } = await supabase.functions.invoke('execute-refund', {
          body: { approval_request_id: requestId }
        });

        if (error) throw error;

        if (!data.success) {
          throw new Error(data.error || 'Refund execution failed');
        }

        return data;
      } catch (error) {
        await logFailedAdminAction(
          { eventType: 'refund_executed', metadata: { requestId } },
          error instanceof Error ? error.message : 'Unknown error'
        );
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['refund-approval-requests'] });
      queryClient.invalidateQueries({ queryKey: ['billing-payments'] });
      toast.success('Refund executed successfully');
    },
    onError: (error) => {
      toast.error(`Failed to execute refund: ${error.message}`);
    }
  });

  // Cancel refund request
  const cancelRefundRequest = useMutation({
    mutationFn: async (requestId: string) => {
      const { data, error } = await supabase
        .from('refund_approval_requests')
        .update({ status: 'cancelled' })
        .eq('id', requestId)
        .in('status', ['pending'])
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['refund-approval-requests'] });
      toast.success('Refund request cancelled');
    },
    onError: (error) => {
      toast.error(`Failed to cancel refund request: ${error.message}`);
    }
  });

  return {
    refundRequests,
    pendingCount,
    isLoading,
    error,
    refetch,
    threshold: DEFAULT_THRESHOLD,
    createRefundRequest: createRefundRequest.mutate,
    approveRefund: approveRefund.mutate,
    rejectRefund: rejectRefund.mutate,
    executeRefund: executeRefund.mutate,
    cancelRefundRequest: cancelRefundRequest.mutate,
    isCreating: createRefundRequest.isPending,
    isApproving: approveRefund.isPending,
    isExecuting: executeRefund.isPending
  };
}
