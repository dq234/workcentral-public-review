# Booking System MEGA VALIDATOR — Evidence Appendix

**Date**: 2026-02-13

---

## E1 — resource_bookings Schema
```
id              uuid        NOT NULL  DEFAULT gen_random_uuid()
resource_id     uuid        NOT NULL
start_date      date        NOT NULL
end_date        date        NOT NULL
start_time      time        NULLABLE
end_time        time        NULLABLE
duration_type   text        NOT NULL
duration_value  integer     NOT NULL  DEFAULT 1
status          text        NOT NULL  DEFAULT 'pending'
guest_name      text        NULLABLE
guest_email     text        NULLABLE
guest_phone     text        NULLABLE
total_amount    numeric     NULLABLE
notes           text        NULLABLE
invoice_id      uuid        NULLABLE
coupon_code     text        NULLABLE
discount_amount numeric     NULLABLE  DEFAULT 0
discount_reason text        NULLABLE
pricing_breakdown jsonb     NULLABLE  DEFAULT '{}'
created_at      timestamptz NOT NULL  DEFAULT now()
updated_at      timestamptz NOT NULL  DEFAULT now()
```

## E2 — Sample Bookings (5 most recent)
```
id: 051e69f3  resource: f63adfb6  date: 2026-02-13  time: 09:26-10:26  status: pending   amount: 25000
id: e53d0181  resource: 6e3f36c2  date: 2026-01-15  time: 16:29-17:29  status: pending   amount: 247000
id: f680c12e  resource: 334ae5f6  date: 2026-01-15  time: 14:38-20:38  status: pending   amount: 90000
id: 11bd7c4f  resource: e00d5fc0  date: 2026-01-13  time: 22:32-23:32  status: confirmed amount: 1000
id: c6a08058  resource: e00d5fc0  date: 2026-01-12  time: 07:13-08:13  status: pending   amount: 1000
```

## E3 — prevent_booking_overlap Trigger Function
```sql
-- Attached as: trg_prevent_booking_overlap BEFORE INSERT OR UPDATE ON resource_bookings
-- Hourly: checks start_time < NEW.end_time AND end_time > NEW.start_time (same date, same resource)
-- Daily: checks start_date <= NEW.end_date AND end_date >= NEW.start_date
-- Excludes: cancelled, rejected statuses
-- Excludes: same booking ID (for updates)
```

## E4 — Entitlement Tables Exist But Empty
```
virtual_office_booking_credits:  0 rows
virtual_office_credit_usage:     0 rows
company_service_entitlements:    0 rows
coworking_entitlements:          1 row
```

## E5 — deduct_vo_booking_credits() Function (Well-Designed)
```sql
-- FIFO deduction: processes credits oldest-expiry-first
-- Updates used_credits on virtual_office_booking_credits
-- Logs each deduction in virtual_office_credit_usage (credit_id, reservation_id, credits_used)
-- Returns: boolean (true if fully covered)
```

## E6 — check_vo_booking_credits() Function
```sql
-- Returns JSON: { available_credits, requested_hours, sufficient_credits }
-- Queries virtual_office_booking_credits WHERE available > 0 AND not expired
```

## E7 — check_service_access() Function
```sql
-- Checks: user → profile → workspace_id → company_subscriptions → plan
-- Returns: { allowed, reason, requires_payment, quota_limit, current_usage }
-- NOTE: Currently returns hardcoded quota_limit: 1000 without actual consumption check
```

## E8 — UnifiedBookingFlow.tsx Critical Path (lines 75-200)
```
handleProceedToPayment:
  1. Calculate dates from duration
  2. Compute pricing (always)
  3. Check conflicts via checkBookingConflicts()
  4. INSERT into resource_bookings (status: pending, total_amount: computed)
  5. Create invoice via createBookingInvoice()
  6. Link booking to invoice
  7. Set step to 'payment'
  
  *** NO entitlement check anywhere in this path ***
  *** NO call to check_vo_booking_credits ***
  *** NO conditional skip of payment ***
```

## E9 — EnhancedServiceAccessGuard (Exists but Unused in Main Flow)
```
File: src/components/booking/EnhancedServiceAccessGuard.tsx
- Calls checkServiceAccess() on mount
- Renders children only if access.allowed
- Has onPaymentRequired callback
- NOT imported/used in UnifiedBookingFlow.tsx
```

## E10 — RLS on resource_bookings
```
SELECT: USING(true) — Anyone can see all bookings ⚠️
INSERT: authenticated + auth.uid() IS NOT NULL
UPDATE: authenticated + auth.uid() IS NOT NULL
DELETE: no policy (blocked by default)
```

## E11 — booking_payments Table (11 rows)
```
Columns: id, booking_id, booking_type, payment_method, payment_reference, amount, currency, status, paid_at
```

## E12 — UnifiedBookingService.createBooking() — MOCK
```typescript
// File: src/services/workspace/booking/unifiedBookingService.ts
// Lines 7-44: Returns hardcoded mock response with fake ID `booking-${Date.now()}`
// getUserBookings(): Returns hardcoded mock array with fake bookings
// Does NOT interact with any database table
```
