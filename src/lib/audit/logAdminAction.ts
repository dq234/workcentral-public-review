/**
 * Audit logging helper for privileged admin actions
 * All mutations write to both billing_events and audit_logs
 */

import { supabase } from '@/integrations/supabase/client';
import type { Json } from '@/integrations/supabase/types';

export type BillingEventType = 
  | 'plan_created'
  | 'plan_updated'
  | 'plan_activated'
  | 'plan_deactivated'
  | 'coupon_created'
  | 'coupon_updated'
  | 'coupon_applied'
  | 'coupon_deactivated'
  | 'proration_applied'
  | 'refund_requested'
  | 'refund_approved'
  | 'refund_rejected'
  | 'refund_executed'
  | 'invoice_pdf_generated'
  | 'subscription_status_changed'
  | 'invoice_voided'
  | 'subscription_upgraded'
  | 'subscription_downgraded';

export interface AdminActionParams {
  eventType: BillingEventType;
  companyId?: string;
  workspaceId?: string;
  subscriptionId?: string;
  invoiceId?: string;
  paymentTransactionId?: string;
  amount?: number;
  currency?: string;
  metadata?: Record<string, unknown>;
  correlationId?: string;
}

export interface AdminActionResult {
  success: boolean;
  billingEventId?: string;
  auditLogId?: string;
  error?: string;
}

/**
 * Log an admin action to both billing_events and audit_logs
 */
export async function logAdminAction(params: AdminActionParams): Promise<AdminActionResult> {
  const {
    eventType,
    companyId,
    workspaceId,
    subscriptionId,
    invoiceId,
    paymentTransactionId,
    amount,
    currency = 'NGN',
    metadata = {},
    correlationId
  } = params;

  try {
    // Get current user
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return { success: false, error: 'No authenticated user' };
    }

    const generatedCorrelationId = correlationId || crypto.randomUUID();

    // Insert billing event
    const { data: billingEvent, error: billingError } = await supabase
      .from('billing_events')
      .insert([{
        company_id: companyId,
        workspace_id: workspaceId,
        subscription_id: subscriptionId,
        invoice_id: invoiceId,
        payment_transaction_id: paymentTransactionId,
        event_type: eventType,
        event_status: 'success',
        amount,
        currency,
        actor_user_id: user.id,
        correlation_id: generatedCorrelationId,
        metadata: metadata as Json
      }])
      .select('id')
      .single();

    if (billingError) {
      console.error('Failed to log billing event:', billingError);
    }

    // Insert audit log
    const { data: auditLog, error: auditError } = await supabase
      .from('audit_logs')
      .insert({
        user_id: user.id,
        action: eventType,
        resource_type: determineResourceType(eventType),
        resource_id: subscriptionId || invoiceId || companyId,
        severity: determineSeverity(eventType),
        session_id: generatedCorrelationId,
        details: {
          ...metadata,
          amount,
          currency,
          company_id: companyId,
          workspace_id: workspaceId,
          subscription_id: subscriptionId,
          invoice_id: invoiceId,
          payment_transaction_id: paymentTransactionId
        } as Json
      })
      .select('id')
      .single();

    if (auditError) {
      console.error('Failed to log audit event:', auditError);
    }

    return {
      success: true,
      billingEventId: billingEvent?.id,
      auditLogId: auditLog?.id
    };

  } catch (error) {
    console.error('Error logging admin action:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

function determineResourceType(eventType: BillingEventType): string {
  if (eventType.startsWith('plan_')) return 'subscription_plan';
  if (eventType.startsWith('coupon_')) return 'coupon';
  if (eventType.startsWith('proration_')) return 'proration';
  if (eventType.startsWith('refund_')) return 'refund';
  if (eventType.startsWith('invoice_')) return 'invoice';
  if (eventType.startsWith('subscription_')) return 'subscription';
  return 'billing';
}

function determineSeverity(eventType: BillingEventType): string {
  // High severity for financial mutations
  if (eventType.includes('refund') || eventType.includes('void')) {
    return 'high';
  }
  // Medium for plan/subscription changes
  if (eventType.includes('plan') || eventType.includes('subscription')) {
    return 'medium';
  }
  // Low for reads and PDF generation
  return 'low';
}

/**
 * Log a failed admin action
 */
export async function logFailedAdminAction(
  params: AdminActionParams,
  error: string
): Promise<void> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    await supabase.from('billing_events').insert([{
      company_id: params.companyId,
      workspace_id: params.workspaceId,
      subscription_id: params.subscriptionId,
      invoice_id: params.invoiceId,
      event_type: params.eventType,
      event_status: 'failed',
      amount: params.amount,
      currency: params.currency || 'NGN',
      actor_user_id: user?.id,
      correlation_id: params.correlationId || crypto.randomUUID(),
      metadata: {
        ...params.metadata,
        error_message: error
      } as Json
    }]);
  } catch (logError) {
    console.error('Failed to log failed admin action:', logError);
  }
}
