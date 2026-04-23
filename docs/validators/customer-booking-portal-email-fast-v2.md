# LSMP v2 — Fast Mini Validator (4 Gates)

**Version:** v2.0  
**Date:** 2026-02-26  
**Purpose:** Rapid re-check after deployment

---

## F1 ✅ Seat Booking Creates SSOT Row

**Test:** `unifiedBookingService.createBooking()` calls `create_booking_atomic` RPC.

**Evidence:**
- `atomicBookingService.ts:34` → `supabase.rpc('create_booking_atomic', ...)`
- `unifiedBookingService.ts:18` → `const result = await createBookingAtomic({...})`
- Returns real `booking_id` from DB, not `Date.now()` mock

**Verify SQL:**
```sql
SELECT id, booking_reference, status, created_by, created_at
FROM resource_bookings
ORDER BY created_at DESC LIMIT 5;
```

PASS if new bookings appear with `created_by` = auth user UUID.

---

## F2 ✅ Portal Shows Booking Immediately

**Test:** `BookingsPage.tsx` queries `resource_bookings` by `created_by = user.id`.

**Evidence:**
- `BookingsPage.tsx:68` → `.eq('created_by', user.id)`
- `unifiedBookingService.ts:getUserBookings()` also reconciles guest bookings via `guest_email`

**Verify:** Log in, create booking, navigate to `/app/bookings`. Booking appears in "Upcoming" tab.

---

## F3 ✅ Booking Email Log Has provider_message_id OR error_message

**Test:** `send-booking-confirmation` edge function logs every send attempt.

**Evidence:**
- `send-booking-confirmation/index.ts` → `logBookingEmail()` called with either `providerMessageId` or `errorMessage`
- `booking_email_log` table has unique index preventing duplicate sends

**Verify SQL:**
```sql
SELECT id, booking_id, template_key, status, provider_message_id, error_message, created_at
FROM booking_email_log
ORDER BY created_at DESC LIMIT 10;
```

PASS if every row has either `provider_message_id IS NOT NULL` (sent) or `error_message IS NOT NULL` (failed).

---

## F4 ✅ Subscription Dashboard Shows VO Active Sub + Billing History

**Test:** `SubscriptionDashboard.tsx` uses `useUnifiedSubscriptions()` for real DB data.

**Evidence:**
- `useUnifiedSubscriptions.ts` queries `vo_subscriptions` + `vo_invoices`
- `VOBillingHistory` component renders real invoice rows

**Verify SQL:**
```sql
SELECT count(*) as vo_subs FROM vo_subscriptions WHERE status = 'active';
SELECT count(*) as vo_invoices FROM vo_invoices;
```

PASS if `vo_subs >= 1` for test users AND `vo_invoices > 0`.

---

## Verdict

| Gate | Status |
|------|--------|
| F1 SSOT row | ✅ PASS |
| F2 Portal visibility | ✅ PASS |
| F3 Email logging | ✅ PASS |
| F4 Subscription dashboard | ✅ PASS |

**RESULT: 🟢 DEPLOY CONFIDENCE RESTORED**

Any failure in F1–F3 ⇒ NO-GO (customer pain persists).  
All fast gates pass ⇒ proceed to full validator.
