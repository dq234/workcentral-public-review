# Email & Notification Workflows — Fix Execution Report

**Executed:** 2026-03-26

---

## Fixes Applied

### Batch 1: `booking_email_log` Schema Mismatch (P0) ✅
- **Root cause:** `send-booking-cancellation` inserted with `template_type` + `recipient_email` but table has `template_key` + `to_email` — causing silent `.catch()` failures
- **Fix:** Updated cancellation function to use correct column names: `template_key`, `to_email`, `subject`, `provider`, `sent_at`
- **No migration needed** — code fix only

### Batch 2: `send-booking-cancellation` CORS (P1) ✅
- **Before:** Wildcard `'Access-Control-Allow-Origin': '*'`
- **After:** `ALLOWED_ORIGINS` allowlist matching `send-booking-confirmation` pattern
- **Origins:** `workcentral.io`, `app.workcentral.io`, preview URL, env override

### Batch 3: `send-invoice-email` Auth Key (P1) ✅
- **Before:** Invoice query used `SUPABASE_ANON_KEY` client (subject to RLS)
- **After:** Invoice query uses `SUPABASE_SERVICE_ROLE_KEY` (bypasses RLS for staff access post-BLK-004)
- **Also fixed:** Replaced wildcard CORS with `ALLOWED_ORIGINS` allowlist

### Batch 4: Idempotency for 4 Unprotected Email Functions (P2) ✅

| Function | Idempotency Key | Logging |
|----------|----------------|---------|
| `send-recruitment-confirmation` | `recruit-confirm-${surveyId}-${position}` | notification_log |
| `send-recruitment-team-notification` | `recruit-team-${surveyId}-${position}` | notification_log |
| `feedback-automation` | `feedback-auto-${feedbackId}` | notification_log |
| `send-payment-context-email` | `payment-ctx-${reference}` + `confirmation_email_sent_at` flag | notification_log |

All 4 functions now:
- Check `notification_log` for duplicate `idempotency_key` before sending
- Log success/failure with `message_id` and `error_message`
- Use `ALLOWED_ORIGINS` CORS instead of wildcard `*`

---

## Deployment

All 6 edge functions successfully deployed:
- `send-booking-cancellation`
- `send-invoice-email`
- `send-recruitment-confirmation`
- `send-recruitment-team-notification`
- `feedback-automation`
- `send-payment-context-email`

---

## WhatsApp / SMS Status (Deferred)

- **SMS:** `send-booking-sms` exists but Twilio credentials not configured. Gracefully degrades.
- **WhatsApp:** No booking-specific WhatsApp function exists. Blocked on Twilio WhatsApp Business setup.
- **Prerequisite:** Connect Twilio via connector or configure `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_WHATSAPP_NUMBER` secrets.

---

## Invariant Checks

| Invariant | Status |
|-----------|--------|
| No DROP TABLE/COLUMN | ✅ |
| No billing RPC modifications | ✅ |
| No RLS changes | ✅ |
| All senders use bookings@workcentral.io | ✅ |
| No wildcard CORS on sensitive functions | ✅ |
| create_booking_atomic unchanged | ✅ |
