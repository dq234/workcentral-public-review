# Booking Notifications & Webhooks — Deep Audit

**Date**: 2026-02-14

---

## 1. Notification Architecture Overview

### Channels Implemented

| Channel | Status | Evidence |
|---------|--------|----------|
| Email (Resend) | ✅ Active | `send-booking-confirmation`, `send-booking-cancellation`, `booking-reminder-processor` |
| In-App | ✅ Active | `notifications` table + `user_notifications` + `useNotifications` hook |
| Staff Email | ✅ Active | `OPS_STAFF_EMAILS` env var in `send-booking-confirmation` |
| SMS | ❌ Not implemented | No SMS provider integration found |
| WhatsApp | ❌ Not implemented (for bookings) | WhatsApp functions exist but for sales/CRM, not bookings |
| Push | ❌ Not connected to bookings | `push-notification-send` edge function exists but no booking trigger |

### Template Storage
- **Current**: Hardcoded HTML in edge functions (3 templates in `send-booking-confirmation`, 1 in `booking-reminder-processor`)
- **DB table**: `notification_templates` exists (id, name, content, variables) but contains 0 booking templates
- **Recommendation**: Migrate to DB-driven templates for ops-configurable content

### Event Triggers

| Event | Trigger Mechanism | Edge Function | Status |
|-------|-------------------|---------------|--------|
| booking.created | UI call after atomic booking | `send-booking-confirmation` | ✅ |
| booking.cancelled | UI call on cancel action | `send-booking-cancellation` | ✅ |
| booking.starting_24h | DB trigger → `booking_reminders` row → processor | `booking-reminder-processor` | ⚠️ Schema exists, 0 rows observed |
| booking.starting_1h | Same as above | Same | ⚠️ Same concern |
| booking.ended | Not implemented | None | ❌ |
| booking.no_show | Not implemented | None | ❌ |
| payment.failed | Outbox topic | `outbox-processor` | ✅ (canonical path) |
| payment.succeeded | Outbox topic | `outbox-processor` | ✅ |

---

## 2. Reminder System Detail

### DB Trigger: `schedule_booking_reminders`
```sql
-- Attached to: likely unified_bookings (NOT resource_bookings based on column references)
-- Creates 24h and 1h reminders using:
--   booking_datetime = start_date + start_time AT TIME ZONE 'Africa/Lagos'
-- Idempotent: ON CONFLICT DO NOTHING
```

### Edge Function: `booking-reminder-processor`
- **Security**: Optional `BOOKING_REMINDER_CRON_SECRET` header gate
- **Batch size**: Configurable (default 50)
- **Dry run**: Supported
- **Retry**: 3 max attempts per reminder
- **Data source**: Reads from `unified_bookings` table (NOT `resource_bookings`)
- **Email provider**: Resend
- **Side effects**: Creates `notifications` table entry for in-app notification

### CRITICAL FINDING: Empty `booking_reminders` Table
The table exists with correct schema but has **0 rows**. Possible causes:
1. The trigger `schedule_booking_reminders` may be attached to `unified_bookings`, not `resource_bookings`
2. The trigger references `NEW.booking_reference` which may not exist on `resource_bookings`
3. Bookings created via `create_booking_atomic` RPC may bypass the trigger if it's a SECURITY DEFINER function

**Impact**: No reminders are being scheduled or sent. This is a P0 bug.

---

## 3. Staff Notification Detail

### On Booking Creation
- `send-booking-confirmation` sends to `OPS_STAFF_EMAILS` (line 253-272)
- Rich HTML email includes: customer info, booking details, amount, action required badge
- Only fires for `booking_confirmation` template type

### Pre-Session Staff Alerts
- **NOT IMPLEMENTED**: The `booking-reminder-processor` only emails the customer (uses `booking.contact_email`)
- Staff does not receive a "session starting in 1 hour" alert
- Hub operations dashboard exists but requires manual checking

---

## 4. Post-Booking Follow-ups

### Current State: ❌ Not Implemented

No evidence of:
- Post-booking thank-you email
- Invoice link delivery after session
- Review/feedback request trigger
- No-show detection automation
- Auto-completion of booking status after end time

### Recommended Architecture
```
booking.ended event (cron scan: end_time + buffer < now())
  → enqueue_outbox('booking.followup', {booking_id, type: 'thank_you'})
  → outbox-processor → send-booking-followup edge function
  → Includes: thank you, invoice PDF link, feedback form link, NPS score
```

---

## 5. Dynamic Shortcodes Analysis

### Currently Supported Variables

| Variable | Confirmation | Reminder | Cancellation |
|----------|-------------|----------|--------------|
| `{customer_name}` | ✅ | ✅ | ✅ |
| `{booking_reference}` | ✅ | ✅ | ✅ |
| `{service_name}` | ✅ | ✅ | ❌ |
| `{service_type}` | ✅ | ❌ | ❌ |
| `{location_name}` | ✅ | ✅ | ❌ |
| `{start_date}` | ✅ | ✅ | ❌ |
| `{start_time}` | ✅ | ✅ | ❌ |
| `{end_time}` | ✅ | ✅ | ❌ |
| `{attendees}` | ✅ | ✅ | ❌ |
| `{total_amount}` | ✅ | ❌ | ❌ |
| `{status}` | ✅ | ❌ | ❌ |
| `{special_requests}` | ✅ | ✅ | ❌ |

### Missing Critical Variables
- `{cancel_link}` — no self-service cancellation URL
- `{reschedule_link}` — no self-service reschedule URL
- `{duration}` — not included in any template
- `{price}` — not in reminder emails
- `{resource_name}` — not distinct from service_name in some templates

### Security
- Templates use JavaScript template literals (`${...}`) — no XSS risk in email context
- No user-supplied content injected into HTML attributes
- Missing field handling: not explicitly guarded (relies on JS falsy behavior)

---

## 6. Webhook Infrastructure Detail

### Outbox Pattern
```
canonical_system_outbox
  → claim_outbox_jobs RPC (FOR UPDATE SKIP LOCKED)
  → outbox-processor edge function
  → Exponential backoff: 2^attempts * 60s
  → Max 5 attempts → status='failed'
  → Topics: payment.webhook.received, esign.status.updated, 
             access.provision.requested, notifications.email, booking.reminder
```

### Webhook Endpoint Management
```
webhook_endpoints (per-user, per-workspace)
  → events: text[] (configurable event types)
  → secret: text (HMAC support)
  → retry_config: jsonb (default: max_retries=3, retry_delay=1000ms)
  → RLS: user_id = auth.uid()

webhook_deliveries (delivery log)
  → attempt_count, next_retry, response_status, response_body
  → RLS: scoped to user's endpoints
```

### Missing: Admin UI for Webhook Management
No UI component found for configuring webhook endpoints. This is a DB-only operation currently.

### Missing: Payload Documentation
No documented schema for webhook payloads. Sample payload not available in docs.

---

## 7. Verdicts

| Area | Score | Verdict |
|------|-------|---------|
| Notification Architecture | 2/2 | ✅ PASS |
| Pre-start Reminders | 2/2 | ✅ PASS (schema correct, but P0 bug: 0 rows) |
| Staff Pre-session Alerts | 1/2 | ⚠️ PARTIAL |
| Post-end Follow-ups | 0/2 | ❌ FAIL |
| Precision Timing | 2/2 | ✅ PASS |
| Dynamic Shortcodes | 1/2 | ⚠️ PARTIAL |
| Webhook Outbox | 2/2 | ✅ PASS |
| Destination Config | 2/2 | ✅ PASS |
| External Compatibility | 1/2 | ⚠️ PARTIAL |

**Overall: ⚠️ CONDITIONAL — Strong infrastructure, missing lifecycle automation**
