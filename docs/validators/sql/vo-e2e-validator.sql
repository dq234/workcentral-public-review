-- ═══════════════════════════════════════════════════════════════
-- VO E2E Validator — DB Reality Gates (v2.0)
-- Run against Supabase SQL Editor or psql
-- ═══════════════════════════════════════════════════════════════

-- ─── D1: Core tables exist with RLS ────────────────────────────
-- Expected: all tables present, rowsecurity = true
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
AND tablename IN (
  'vo_customers','vo_subscriptions','vo_invoices','vo_entitlements','vo_email_log',
  'virtual_office_booking_credits','vo_credit_applications','vo_addons','vo_subscription_items',
  'vo_payments','vo_audit_log','vo_plans','vo_billing_cycles','vo_locations',
  'vo_renewal_schedule','vo_documents','canonical_virtual_office_subscriptions'
)
ORDER BY tablename;

-- RLS policies (should NOT have "true" for all)
SELECT tablename, policyname, cmd, qual
FROM pg_policies
WHERE schemaname = 'public'
AND tablename IN (
  'vo_customers','vo_subscriptions','vo_invoices','vo_entitlements',
  'vo_email_log','virtual_office_booking_credits','vo_credit_applications',
  'vo_payments','vo_subscription_items'
)
ORDER BY tablename, policyname;

-- ─── D2: Customer identity chain for a paid subscription ───────
-- Verify: vo_customers.user_id linked, profiles row exists
SELECT
  c.id AS customer_id,
  c.email,
  c.user_id,
  c.user_id IS NOT NULL AS has_auth_link,
  p.id IS NOT NULL AS has_profile,
  c.first_name,
  c.last_name,
  c.company_name
FROM vo_customers c
LEFT JOIN profiles p ON p.id = c.user_id
WHERE c.user_id IS NOT NULL
LIMIT 5;

-- Orphan check: customers with paid subscriptions but no user_id
SELECT c.id, c.email, s.status
FROM vo_customers c
JOIN vo_subscriptions s ON s.customer_id = c.id AND s.status = 'active'
WHERE c.user_id IS NULL;

-- ─── D3: Subscription SSOT correctness ─────────────────────────
SELECT
  s.id,
  s.status,
  s.current_period_start,
  s.current_period_end,
  s.auto_renew,
  s.plan_id,
  s.activated_at,
  s.payment_method,
  s.payment_provider,
  pl.name AS plan_name,
  bc.name AS billing_cycle_name,
  bc.months AS billing_months
FROM vo_subscriptions s
JOIN vo_plans pl ON pl.id = s.plan_id
LEFT JOIN vo_billing_cycles bc ON bc.id = s.billing_cycle_id
WHERE s.status = 'active'
ORDER BY s.created_at DESC
LIMIT 5;

-- Check for active subscriptions with missing period dates
SELECT id, status, current_period_start, current_period_end
FROM vo_subscriptions
WHERE status = 'active'
AND (current_period_start IS NULL OR current_period_end IS NULL);

-- ─── D4: Invoice SSOT correctness ──────────────────────────────
SELECT
  i.id,
  i.invoice_number,
  i.subscription_id,
  i.status,
  i.total,
  i.paid_at,
  i.invoice_type,
  i.created_at
FROM vo_invoices i
WHERE i.status = 'paid'
ORDER BY i.created_at DESC
LIMIT 5;

-- Check for "paid without payment" (invoice paid but no vo_payments row with successful)
SELECT i.id AS orphan_invoice_id, i.invoice_number, i.status, i.total
FROM vo_invoices i
LEFT JOIN vo_payments p ON p.invoice_id = i.id AND p.status = 'successful'
WHERE i.status = 'paid' AND p.id IS NULL
LIMIT 10;

-- Invoice type distribution
SELECT invoice_type, status, COUNT(*) as cnt
FROM vo_invoices
GROUP BY invoice_type, status
ORDER BY invoice_type, status;

-- ─── D5: Entitlements exist and reflect plan + addons ──────────
-- Plan entitlements
SELECT
  e.subscription_id,
  e.entitlement_key,
  e.value_type,
  e.value_boolean,
  e.value_number,
  e.value_string,
  e.source_type,
  e.is_active,
  e.limit_value,
  e.used_value
FROM vo_entitlements e
WHERE e.is_active = true AND e.source_type = 'plan'
ORDER BY e.subscription_id, e.entitlement_key
LIMIT 20;

-- Addon entitlements (should only exist after webhook confirmation)
SELECT
  e.subscription_id,
  e.entitlement_key,
  e.source_type,
  e.source_id,
  e.is_active
FROM vo_entitlements e
WHERE e.source_type = 'addon'
LIMIT 10;

-- Check: any entitlements on cancelled subscriptions still active?
SELECT e.id, e.subscription_id, e.entitlement_key, s.status
FROM vo_entitlements e
JOIN vo_subscriptions s ON s.id = e.subscription_id
WHERE e.is_active = true AND s.status IN ('cancelled', 'expired');

-- ─── D6: Credits allocated + consumable ────────────────────────
SELECT
  c.virtual_office_id,
  c.credit_type,
  c.total_credits,
  c.available_credits,
  c.used_credits,
  c.created_at,
  c.updated_at
FROM virtual_office_booking_credits c
ORDER BY c.created_at DESC
LIMIT 10;

-- Credit applications (idempotency check: no duplicate invoice_ids)
SELECT invoice_id, COUNT(*) AS cnt
FROM vo_credit_applications
GROUP BY invoice_id
HAVING COUNT(*) > 1;

-- Credit balance validation: used + available should equal total
SELECT id, virtual_office_id, credit_type,
  total_credits, available_credits, used_credits,
  (available_credits + used_credits) AS computed_total,
  total_credits = (available_credits + used_credits) AS balanced
FROM virtual_office_booking_credits
WHERE total_credits != (available_credits + used_credits);

-- ─── D7: Email log SSOT is active ──────────────────────────────
SELECT
  el.id,
  el.email_type,
  el.recipient_email,
  el.status,
  el.provider_message_id,
  el.provider,
  el.sent_at,
  el.error_message,
  el.created_at
FROM vo_email_log el
ORDER BY el.created_at DESC
LIMIT 20;

-- Welcome emails specifically
SELECT
  el.subscription_id,
  el.status,
  el.provider_message_id,
  el.sent_at,
  el.error_message
FROM vo_email_log el
WHERE el.email_type = 'welcome'
ORDER BY el.created_at DESC
LIMIT 10;

-- Email type distribution
SELECT email_type, status, COUNT(*) as cnt
FROM vo_email_log
GROUP BY email_type, status
ORDER BY email_type, status;

-- Duplicate welcome email check (should have at most 1 per subscription)
SELECT subscription_id, COUNT(*) as cnt
FROM vo_email_log
WHERE email_type = 'welcome' AND status = 'sent'
GROUP BY subscription_id
HAVING COUNT(*) > 1;

-- ─── D8: Canonical bridge table populated ──────────────────────
SELECT
  cvs.id,
  cvs.customer_user_id,
  cvs.plan_name,
  cvs.billing_cycle,
  cvs.status,
  cvs.current_period_start,
  cvs.current_period_end,
  cvs.auto_renew
FROM canonical_virtual_office_subscriptions cvs
WHERE cvs.status = 'active'
LIMIT 5;

-- ─── D9: Renewal schedule integrity ────────────────────────────
SELECT
  rs.subscription_id,
  rs.scheduled_date,
  rs.renewal_type,
  rs.status,
  rs.reminder_7_sent_at,
  rs.reminder_3_sent_at,
  rs.attempt_count,
  rs.invoice_id
FROM vo_renewal_schedule rs
ORDER BY rs.scheduled_date DESC
LIMIT 10;
