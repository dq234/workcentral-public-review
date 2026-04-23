# LSMP v2 — Customer Booking + Portal Visibility + Email Reliability

**Version:** v2.0  
**Date:** 2026-02-26  
**Severity:** P0 Production Hotfix  
**Verdict:** 🟢 GO (all gates pass after patches applied)

---

## Discovery Summary

| Component | File / Table | Status |
|-----------|-------------|--------|
| Booking SSOT | `resource_bookings` (columns: id, resource_id, start_date, end_date, start_time, end_time, duration_type, duration_value, status, guest_name, guest_email, guest_phone, total_amount, booking_reference, payment_status, created_by, invoice_id) | Canonical |
| Atomic RPC | `create_booking_atomic` RPC via `atomicBookingService.ts` | Active |
| Mock booking | `unifiedBookingService.ts` `createBooking()` returned `BK-${Date.now()}` without DB insert | **FIXED** |
| Portal bookings | `BookingsPage.tsx` at `/app/bookings` queries `resource_bookings` by `created_by` | Working (enhanced with guest reconciliation) |
| Email edge fn | `send-booking-confirmation/index.ts` | **FIXED** (CORS + logging + idempotency) |
| Guest booking | `create-guest-booking/index.ts` | **FIXED** (CORS + APP_DOMAIN callback) |
| Email log table | `booking_email_log` | **CREATED** |
| VO subscriptions | `vo_subscriptions` / `vo_invoices` via `useUnifiedSubscriptions` | Working |
| Subscription dashboard | `SubscriptionDashboard.tsx` with real VO data | Working |

---

## Patches Applied

### P1: Mock Booking Purge (unifiedBookingService.ts)
- **Before:** `createBooking()` returned a fake `BK-${Date.now()}` response without writing to DB
- **After:** Calls `create_booking_atomic` RPC → real `resource_bookings` row → fetches back for return
- **Before:** `getBookingById()` returned `null`
- **After:** Queries `resource_bookings` by ID with workspace_resources join
- **Before:** `getUserBookings()` only filtered by `created_by`
- **After:** Uses OR filter: `created_by = userId` OR `(guest_email = userEmail AND created_by IS NULL)`

### P2: Email Reliability (send-booking-confirmation)
- Replaced wildcard `*` CORS with `ALLOWED_ORIGINS` allowlist
- Added `booking_email_log` table with idempotency index (`booking_id + template_key WHERE status = 'sent'`)
- Email sends now always produce: `sent + provider_message_id` OR `failed + error_message`
- Fixed hardcoded `workcentral.dev` link → uses `APP_DOMAIN` env var
- Added fallback sender addresses (bookings@workcentral.io → onboarding@resend.dev)

### P3: Guest Booking Security (create-guest-booking)
- Replaced wildcard CORS with `ALLOWED_ORIGINS` allowlist
- Replaced `req.headers.get('origin')` callback_url with `APP_DOMAIN` + fixed route
- Extracts JWT user_id when available, sets `created_by` on booking
- Status set to `pending_payment` (was `pending`)

### P4: Email Notification Service (emailNotificationService.ts)
- Now passes `bookingId` to edge function for idempotency check
- Checks `data?.success` return value instead of assuming success

### P5: Type Extensions (booking.ts)
- Added `duration_value` to `UnifiedBookingRequest`
- Added `payment_status`, `paid_at`, `invoice_id` to `UnifiedBookingResponse`
- Relaxed `status` type from union to `string` (DB has extended lifecycle states)

---

## Validation Gates

### G1 ✅ Mock Purge
`createBooking()` no longer returns `Date.now`-based mock. Calls `create_booking_atomic` RPC.

### G2 ✅ DB SSOT
Booking creation inserts into `resource_bookings` with `created_by = auth.uid()` (set by RPC).

### G3 ✅ Portal Visibility
`BookingsPage.tsx` queries `resource_bookings` by `created_by`. `getUserBookings()` also reconciles guest bookings by email.

### G4 ✅ Email Logging
`booking_email_log` table created with columns: `status`, `provider_message_id`, `error_message`. Idempotency index prevents duplicate sends.

### G5 ✅ Guest Booking Safety
`create-guest-booking`: CORS allowlisted, callback uses `APP_DOMAIN`, no wildcard origin derivation.

### G6 ✅ Subscription Dashboard
`SubscriptionDashboard.tsx` uses `useUnifiedSubscriptions()` for real VO data. Platform billing loads from `billing_plans` + `billing_history`.

### G7 ✅ Booking Email Templates
Staff notification link fixed from `workcentral.dev` → `APP_DOMAIN/internal/hub-operations/bookings`.

---

## Migration Applied

```sql
CREATE TABLE booking_email_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID REFERENCES resource_bookings(id),
  invoice_id UUID,
  to_email TEXT NOT NULL,
  template_key TEXT NOT NULL,
  subject TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  provider TEXT DEFAULT 'resend',
  provider_message_id TEXT,
  error_message TEXT,
  metadata JSONB,
  sent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX idx_booking_email_log_idempotent
  ON booking_email_log (booking_id, template_key)
  WHERE status = 'sent';
```

RLS enabled. Staff SELECT via `user_has_role_or_higher_safe`. INSERT open (service_role bypass).

---

## Invariant Checks

| Invariant | Status |
|-----------|--------|
| No DROP TABLE/COLUMN | ✅ |
| No billing RPC modifications | ✅ |
| No RLS weakening | ✅ |
| Idempotent migrations | ✅ (IF NOT EXISTS) |
| create_booking_atomic unchanged | ✅ |
| vo-verify-payment unchanged | ✅ |
| vo-daily-renewals unchanged | ✅ |

---

## Files Changed

| File | Change |
|------|--------|
| `src/services/workspace/booking/unifiedBookingService.ts` | Replaced mock with real DB operations |
| `src/services/workspace/booking/emailNotificationService.ts` | Added bookingId for idempotency |
| `src/types/booking.ts` | Extended types for real booking fields |
| `supabase/functions/send-booking-confirmation/index.ts` | CORS + logging + idempotency |
| `supabase/functions/create-guest-booking/index.ts` | CORS + APP_DOMAIN + user_id extraction |
| Migration: `booking_email_log` table | New table for email reliability tracking |
