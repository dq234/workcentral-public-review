/**
 * Automation Layer Types
 * 
 * Types for the canonical automation layer:
 * - Outbox jobs (reliable async processing)
 * - Domain events (audit + replay)
 * - State machines (lifecycle transitions)
 * - Webhook events (provider integrations)
 */

// ============================================
// OUTBOX JOBS
// ============================================

export type OutboxJobStatus = 'pending' | 'processing' | 'done' | 'failed' | 'dead';

export interface OutboxJob {
  id: string;
  workspace_id: string | null;
  topic: string;
  payload: Record<string, any>;
  status: OutboxJobStatus;
  run_after: string;
  attempts: number;
  max_attempts: number;
  last_error: string | null;
  dedupe_key: string | null;
  priority: number;
  locked_at: string | null;
  locked_by: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface EnqueueJobParams {
  topic: string;
  payload?: Record<string, any>;
  runAfter?: Date;
  dedupeKey?: string;
  workspaceId?: string;
  priority?: number;
  maxAttempts?: number;
}

// Known job topics
export type OutboxJobTopic =
  | 'booking.reminder.send'
  | 'booking.confirmation.send'
  | 'lease.renewal.notify'
  | 'lease.deposit.reminder'
  | 'subscription.renewal.notify'
  | 'subscription.verification.nudge'
  | 'payment.process'
  | 'payment.failed.notify'
  | 'esign.process'
  | 'esign.reminder.send'
  | 'access.provision'
  | 'access.revoke';

// ============================================
// DOMAIN EVENTS
// ============================================

export type ActorType = 'system' | 'user' | 'staff' | 'webhook' | 'cron';

export type EventDomain = 
  | 'booking' 
  | 'lease' 
  | 'subscription' 
  | 'payment' 
  | 'access' 
  | 'esign' 
  | 'outbox';

export interface DomainEvent {
  id: string;
  workspace_id: string | null;
  actor_user_id: string | null;
  actor_type: ActorType;
  domain: EventDomain;
  event_type: string;
  entity_table: string | null;
  entity_id: string | null;
  correlation_id: string | null;
  idempotency_key: string | null;
  payload: Record<string, any>;
  metadata: Record<string, any> | null;
  created_at: string;
}

export interface LogEventParams {
  domain: EventDomain;
  eventType: string;
  entityId?: string;
  payload?: Record<string, any>;
  actorUserId?: string;
  actorType?: ActorType;
  workspaceId?: string;
  idempotencyKey?: string;
  entityTable?: string;
  correlationId?: string;
  metadata?: Record<string, any>;
}

// Known event types by domain
export type BookingEventType =
  | 'booking.created'
  | 'booking.submitted'
  | 'booking.confirmed'
  | 'booking.cancelled'
  | 'booking.checked_in'
  | 'booking.completed'
  | 'booking.no_show';

export type LeaseEventType =
  | 'lease.inquiry'
  | 'lease.application.submitted'
  | 'lease.application.qualified'
  | 'lease.offer.sent'
  | 'lease.offer.accepted'
  | 'lease.signed'
  | 'lease.deposit.received'
  | 'lease.activated'
  | 'lease.renewal.requested'
  | 'lease.renewed'
  | 'lease.notice.given'
  | 'lease.ended';

export type SubscriptionEventType =
  | 'subscription.initiated'
  | 'subscription.activated'
  | 'subscription.renewed'
  | 'subscription.cancelled'
  | 'subscription.expired'
  | 'verification.started'
  | 'verification.approved'
  | 'verification.rejected';

export type PaymentEventType =
  | 'payment.initiated'
  | 'payment.succeeded'
  | 'payment.failed'
  | 'payment.refunded'
  | 'webhook.received';

// ============================================
// STATE MACHINES
// ============================================

export interface StateMachine {
  id: string;
  domain: string;
  name: string;
  description: string | null;
  initial_state: string;
  terminal_states: string[];
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface StateTransition {
  id: string;
  state_machine_id: string;
  from_state: string;
  to_state: string;
  trigger_event: string;
  requires_approval: boolean;
  guard: Record<string, any>;
  side_effects: Record<string, any> | null;
  created_at: string;
}

export interface EntityState {
  id: string;
  domain: string;
  entity_id: string;
  entity_table: string | null;
  current_state: string;
  previous_state: string | null;
  state_entered_at: string;
  metadata: Record<string, any> | null;
  updated_at: string;
}

export interface EntityStateHistory {
  id: string;
  domain: string;
  entity_id: string;
  from_state: string | null;
  to_state: string;
  trigger_event: string | null;
  actor_user_id: string | null;
  actor_type: string;
  notes: string | null;
  metadata: Record<string, any> | null;
  created_at: string;
}

export interface TransitionStateParams {
  domain: EventDomain;
  entityId: string;
  toState: string;
  triggerEvent?: string;
  actorUserId?: string;
  actorType?: ActorType;
  notes?: string;
  metadata?: Record<string, any>;
  entityTable?: string;
}

// Canonical states by domain
export type BookingState = 
  | 'draft' 
  | 'pending_payment' 
  | 'confirmed' 
  | 'checked_in' 
  | 'completed' 
  | 'cancelled' 
  | 'no_show';

export type LeaseState =
  | 'inquiry'
  | 'applied'
  | 'qualified'
  | 'rejected'
  | 'offered'
  | 'awaiting_signature'
  | 'withdrawn'
  | 'signed'
  | 'deposit_pending'
  | 'active'
  | 'renewal_due'
  | 'renewed'
  | 'notice_given'
  | 'ended'
  | 'cancelled';

export type SubscriptionState =
  | 'initiated'
  | 'verifying'
  | 'verification_pending'
  | 'active'
  | 'past_due'
  | 'cancelled'
  | 'expired';

// ============================================
// WEBHOOK EVENTS
// ============================================

export type WebhookStatus = 'received' | 'processing' | 'processed' | 'failed' | 'ignored';

export type WebhookProvider = 
  | 'paystack' 
  | 'stripe' 
  | 'flutterwave' 
  | 'esign_docusign' 
  | 'esign_hellosign' 
  | 'esign_adobe' 
  | 'esign_zoho';

export interface CanonicalWebhookEvent {
  id: string;
  workspace_id: string | null;
  provider: WebhookProvider;
  event_id: string | null;
  event_type: string;
  received_at: string;
  processed_at: string | null;
  status: WebhookStatus;
  attempts: number;
  last_error: string | null;
  payload: Record<string, any>;
  response_data: Record<string, any> | null;
  created_at: string;
}

// ============================================
// OUTBOX HEALTH METRICS (for admin dashboards)
// ============================================

export interface OutboxHealthMetrics {
  pending_jobs: number;
  processing_jobs: number;
  failed_jobs: number;
  dead_jobs: number;
  completed_last_hour: number;
  avg_processing_time_ms: number;
  oldest_pending_job_age_seconds: number;
  jobs_by_topic: Record<string, number>;
}

export interface OutboxJobSummary {
  id: string;
  topic: string;
  status: OutboxJobStatus;
  attempts: number;
  created_at: string;
  last_error: string | null;
}
