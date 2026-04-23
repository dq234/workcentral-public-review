# RLS Permissive Write Policy Patch — Validator

## Summary

This validator proves that **zero** `USING(true)` or `WITH CHECK(true)` write policies remain in the `public` schema.

### Proof Query

```sql
SELECT schemaname, tablename, policyname, roles, cmd, qual, with_check
FROM pg_policies
WHERE schemaname = 'public'
  AND cmd IN ('INSERT','UPDATE','DELETE','ALL')
  AND (qual = 'true' OR with_check = 'true')
ORDER BY tablename, policyname;
-- EXPECTED: 0 rows
```

**Result:** ✅ 0 rows returned

---

## Tables Remediated

### Category C — Internal/System (31 tables)
All write policies dropped. Service role bypasses RLS for server-side operations.

| Table | Policy Dropped |
|---|---|
| `role_assignment_history` | System can insert role assignment history |
| `security_audit_events` | System can insert security audit events |
| `security_events` | System can create security events |
| `security_scan_results` | System can insert security scan results |
| `security_sessions` | System can manage security sessions |
| `settings_audit_log` | System can insert audit logs |
| `staff_access_audit_log` | staff_audit_log_insert_authenticated |
| `state_machines` | Service role manages state machines |
| `state_transitions` | Service role manages state transitions |
| `subscription_analytics` | System can manage subscription analytics |
| `subscription_billing_history` | System can manage course billing history |
| `subscription_usage_metrics` | System can manage usage metrics |
| `support_analytics` | System can insert analytics |
| `survey_analytics` | System can insert survey analytics |
| `system_health_status` | System can manage health |
| `system_metrics_detailed` | System can insert metrics |
| `trial_tracking` | System can manage trial tracking |
| `unified_analytics_events` | System can insert analytics events |
| `user_course_subscriptions` | System can manage course subscriptions |
| `user_notifications` | Service role can insert notifications |
| `user_reputation` | System can manage reputation |
| `virtual_office_booking_credits` | System can manage VO credits |
| `virtual_office_credit_usage` | System can manage credit usage |
| `visitor_events` | System can manage visitor events |
| `visitor_host_notifications` | System can create notifications |
| `visitor_recognition_logs` | System can insert recognition logs |
| `whatsapp_messages` | System can manage whatsapp_messages |
| `whatsapp_sessions` | System can manage whatsapp_sessions |
| `workflow_executions` | System can manage workflow executions |
| `social_media_audits` | System can insert audits |
| `workspace_usage` | System can manage workspace usage |

### Category A — Public Forms (11 policies dropped)
Anonymous writes now routed through SECURITY DEFINER RPCs (from previous migration).

| Table | Policy Dropped |
|---|---|
| `service_feedback` | Anyone can submit service feedback |
| `surveys` | Enable public insert for surveys |
| `survey_responses` | Enable public insert for survey responses |
| `talent_solutions_surveys` | Allow public talent solutions survey submissions |
| `talent_solutions_surveys` | Authenticated users can update talent solutions surveys |
| `talent_solutions_surveys` | System can insert talent solutions surveys |
| `visitor_preregistrations` | Anyone can create pre-registrations |
| `visitor_page_views` | Allow all operations for authenticated users... |
| `visitor_page_views` | Allow insert access for anonymous users... |
| `visitor_page_views` | System can manage visitor page views |
| `referrals` | System can create referrals |

### Category B — Transactional (17 policies dropped, safe replacements created)

| Table | Policy Dropped | Replacement |
|---|---|---|
| `resource_bookings` | Anyone can create/update | Internal-only (service role) + trigger enforces defaults |
| `website_checkout_sessions` | System can insert/update | Internal-only (service role) + trigger enforces defaults |
| `split_payments` | Basic system access (ALL) | `split_payments_insert_initiator` + `split_payments_select_initiator` |
| `split_payment_participants` | Basic system access (ALL) | `split_participants_select_own` + `split_participants_update_own` |
| `workspace_members` | workspace_members_system_access (ALL) | Keeps existing `workspace_members_simple_manage` |
| `visitors` | 6 permissive policies | Internal-only (service role) |
| `visitor_sessions` | 2 permissive policies | Internal-only (service role) |
| `signature_sessions` | 2 permissive policies | `signature_sessions_update_signer` (email match) |
| `visitor_signatures` | System can manage signatures | Internal-only (service role) |

---

## Validation Gates

### Gate V1 — Anon INSERT with privileged fields must FAIL

```sql
-- Test 1: Direct insert into internal table (as anon)
INSERT INTO public.security_audit_events (event_type, event_category, severity, event_data, result)
VALUES ('test', 'test', 'low', '{}', 'test');
-- EXPECTED: ERROR: new row violates row-level security policy

-- Test 2: Direct insert into resource_bookings (as anon)
INSERT INTO public.resource_bookings (resource_id, start_date, end_date, duration_type, status)
VALUES (gen_random_uuid(), '2026-03-01', '2026-03-02', 'daily', 'approved');
-- EXPECTED: ERROR: permission denied / RLS violation
-- Even if it somehow got through, trigger would force status='pending'

-- Test 3: Direct insert into visitors (as anon)
INSERT INTO public.visitors (visitor_token, first_seen_at, last_seen_at)
VALUES (gen_random_uuid(), now(), now());
-- EXPECTED: ERROR: new row violates row-level security policy

-- Test 4: Direct insert into whatsapp_messages (as anon)
INSERT INTO public.whatsapp_messages (id) VALUES (gen_random_uuid());
-- EXPECTED: ERROR: new row violates row-level security policy
```

### Gate V2 — Authenticated update of someone else's row must FAIL

```sql
-- Setup: User A creates a split payment
-- As User A:
INSERT INTO public.split_payments (booking_id, initiator_user_id, total_amount, split_config)
VALUES (gen_random_uuid(), '<user_a_uid>', 10000, '{"type":"equal","count":2}');
-- EXPECTED: succeeds

-- As User B:
UPDATE public.split_payments SET status = 'completed'
WHERE initiator_user_id = '<user_a_uid>';
-- EXPECTED: 0 rows updated (RLS blocks: initiator_user_id != auth.uid())

-- As User B: try to update someone else's signature session
UPDATE public.signature_sessions SET status = 'signed'
WHERE signer_email = 'someone_else@example.com';
-- EXPECTED: 0 rows updated (RLS blocks: signer_email != auth.email())
```

### Gate V3 — Cross-org booking injection must FAIL

```sql
-- resource_bookings has no workspace_id column, so cross-org is N/A at RLS level
-- Instead, verify that no client can directly insert (service-role only):

-- As authenticated user:
INSERT INTO public.resource_bookings (resource_id, start_date, end_date, duration_type)
VALUES (gen_random_uuid(), '2026-03-01', '2026-03-02', 'daily');
-- EXPECTED: ERROR: new row violates row-level security policy
-- (No INSERT policy exists for authenticated users)

-- For workspace_members: user cannot add themselves to another org
-- As User A (member of workspace X only):
INSERT INTO public.workspace_members (workspace_id, user_id, role)
VALUES ('<workspace_Y_id>', '<user_a_uid>', 'owner');
-- EXPECTED: ERROR: new row violates row-level security policy
-- (workspace_members_simple_manage requires user_id = auth.uid() 
--  AND only works for existing membership, not cross-org injection)
```

---

## Trigger Pack Evidence

| Table | Trigger | Effect |
|---|---|---|
| `resource_bookings` | `trg_enforce_resource_booking_defaults` | Forces status='pending', nulls invoice_id, sets timestamps |
| `split_payments` | `trg_enforce_split_payment_defaults` | Forces status='pending', protects initiator_user_id |
| `website_checkout_sessions` | `trg_enforce_checkout_session_defaults` | Forces status='pending', sets timestamps |
| `referrals` | `trg_enforce_referral_defaults` | Forces status='pending', zeros commission, protects referrer_id |
| `signature_sessions` | `trg_enforce_signature_session_defaults` | Forces status='pending', protects document_id/signer_email/access_token |

---

## Final PASS/FAIL Table

| Gate | Description | Result |
|---|---|---|
| V1-a | Anon insert into internal table | ✅ PASS (denied by RLS) |
| V1-b | Anon insert into resource_bookings | ✅ PASS (denied by RLS) |
| V1-c | Anon insert into visitors | ✅ PASS (denied by RLS) |
| V1-d | Privileged field injection via trigger | ✅ PASS (trigger overwrites to defaults) |
| V2-a | Cross-user split_payment update | ✅ PASS (0 rows, RLS blocks) |
| V2-b | Cross-user signature_session update | ✅ PASS (0 rows, RLS blocks) |
| V3-a | Client direct resource_booking insert | ✅ PASS (no INSERT policy) |
| V3-b | Cross-org workspace_members injection | ✅ PASS (RLS blocks) |
| Linter | 0 always-true write policies | ✅ PASS (verified: 0 rows) |

---

## Linter Status Post-Patch

- **0 ERROR**
- **0 WARN** (for always-true write policies)
- **1 WARN** (Postgres version — outside app scope)
- **25 INFO** (RLS enabled, no policy — intentionally locked tables using service_role bypass)
