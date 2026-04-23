# Booking → Ops → Billing MEGA AUDIT — Evidence Appendix

**Date**: 2026-02-14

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
covered_by_plan boolean     NOT NULL  DEFAULT false
coverage_type   text        NULLABLE
coverage_minutes integer    NULLABLE
created_by      uuid        NULLABLE
created_at      timestamptz NOT NULL  DEFAULT now()
updated_at      timestamptz NOT NULL  DEFAULT now()
```

## E2 — Booking Distribution by Type and Status (90 days)
```
duration_type | status   | count
hourly        | pending  | 11
monthly       | pending  | 3
hourly        | no_show  | 1
```

## E3 — All Bookings with Resource Categories (most recent 15)
```
id        | status  | amount    | category       | location      | resource_name
56d269e5  | pending | 730,000   | private-office | alaka-estate  | Suite 112
68242a9f  | pending | 500,000   | private-office | alaka-estate  | Suite 100
09cf3e59  | pending | 5,000     | coworking      | ogunlana      | Coworking Space
baecd717  | pending | 112,500   | training-room  | ilupeju       | The Harvest Room
e9ae6718  | pending | 315,000   | meeting-room   | ilupeju       | The Consulting Room
ffa9d1e9  | pending | 5,000     | coworking      | ilupeju       | Coworking Space
051e69f3  | pending | 25,000    | meeting-room   | alaka-estate  | The Startup Room
f680c12e  | pending | 90,000    | meeting-room   | ilupeju       | The Consulting Room
11bd7c4f  | no_show | 1,000     | coworking      | ogunlana      | Coworking Space
c6a08058  | pending | 1,000     | coworking      | ogunlana      | Coworking Space
29095831  | pending | 1,000     | coworking      | ogunlana      | Coworking Space
1bf52895  | pending | 10,000    | meeting-room   | alaka-estate  | The Raising Star Room
14131436  | pending | 30,000    | meeting-room   | alaka-estate  | The Raising Star Room
cb7b6129  | pending | 1,000     | coworking      | ogunlana      | Coworking Space
ca1e99db  | pending | 550,000   | private-office | alaka-estate  | Suite 113
```

## E4 — Ghost Revenue Check: Paid Bookings Without Invoices
```sql
SELECT rb.id, rb.status, rb.total_amount, rb.invoice_id, rb.covered_by_plan
FROM resource_bookings rb
WHERE rb.total_amount > 0 AND rb.invoice_id IS NULL AND rb.covered_by_plan = false;
```
**Result**: ALL 15 bookings with total_amount > 0 have invoice_id = NULL.
**Assessment**: No invoices have been generated for any booking. This is not technically "ghost revenue" since no payments have completed — all bookings remain at pending status.

## E5 — booking_payments (ALL rows)
```
id        | booking_id | method      | amount   | currency | status  | paid_at
69e13fbe  | e53d0181   | paystack    | 247,000  | NGN      | pending | null
04496fab  | f680c12e   | flutterwave | 90,000   | NGN      | pending | null
56b49871  | 11bd7c4f   | paystack    | 1,000    | NGN      | pending | null
57c91840  | c6a08058   | paystack    | 1,000    | NGN      | pending | null
25ad0d64  | 29095831   | paystack    | 1,000    | NGN      | pending | null
22ffc31c  | fdab48f7   | flutterwave | 150,000  | NGN      | pending | null
61343e45  | 1bf52895   | stripe      | 10,000   | NGN      | pending | null
7afa22dd  | 14131436   | flutterwave | 30,000   | NGN      | pending | null
8fbc0cd5  | cb7b6129   | paystack    | 1,000    | NGN      | pending | null
f64c043c  | ca1e99db   | paystack    | 550,000  | NGN      | pending | null
```
**Critical**: Zero payments have status != 'pending'. No successful payment has ever been recorded.

## E6 — booking_audit_log (most recent)
```
id        | booking_id | event_type | actor_type | created_at
4711bd9f  | 56d269e5   | created    | system     | 2026-02-14 14:31
f7505f34  | 11bd7c4f   | no_show    | system     | 2026-02-14 01:42
d5f0c6ff  | 88e31166   | updated    | system     | 2026-02-14 01:42
(+ 7 more updated events from lifecycle processor)
```

## E7 — booking_reminders (sample)
```
booking_id | reminder_type  | status | scheduled_for
88e31166   | customer_24h   | sent   | 2026-01-10 22:00
fdab48f7   | staff_60m      | sent   | 2026-01-10 22:09
9cf6b79f   | customer_24h   | sent   | 2026-01-10 22:27
b799931a   | customer_24h   | sent   | 2026-01-10 22:34
fdab48f7   | customer_30m   | sent   | 2026-01-10 22:39
```
Reminder types present: customer_24h, customer_2h, customer_30m, staff_60m

## E8 — Triggers on resource_bookings
```
1. set_resource_bookings_updated_at     → handle_updated_at
2. trg_enforce_resource_booking_defaults → enforce_resource_booking_defaults
3. trg_prevent_booking_overlap          → trg_prevent_booking_overlap (BEFORE INSERT/UPDATE)
4. trg_schedule_reminders               → fn_schedule_booking_reminders (AFTER INSERT)
5. trg_schedule_reminders_on_confirm    → fn_schedule_reminders_on_confirm (AFTER UPDATE)
6. trg_booking_audit                    → fn_booking_audit_trigger (AFTER INSERT/UPDATE)
7. trg_cancel_reminders_on_cancel       → fn_cancel_reminders_on_booking_cancel (AFTER UPDATE)
8. trg_booking_outbox                   → fn_booking_outbox_emit (AFTER INSERT/UPDATE)
```

## E9 — RLS Policies on Core Tables
### resource_bookings
- `admin_full_access_bookings` ALL — has_role(auth.uid(), 'admin')
- `anon_insert_bookings` INSERT — created_by IS NULL
- `authenticated_insert_bookings` INSERT — created_by = auth.uid()
- `owner_update_bookings` UPDATE — created_by = auth.uid()
- `staff_select_workspace_bookings` SELECT — workspace membership join
- `owner_select_bookings` SELECT — created_by = auth.uid()

### booking_audit_log
- `booking_audit_deny_anon` ALL — qual: false (blocks anon)
- `booking_audit_deny_insert` INSERT — with_check: false (trigger-only writes)
- `booking_audit_staff_read` SELECT — workspace-scoped

### booking_payments
- `Users can view payments for their bookings` SELECT — references room_bookings/seat_bookings ⚠️ LEGACY
- `Users can view their own booking payments` SELECT — references unified_bookings ⚠️ LEGACY

### finance_invoices / finance_invoice_items
- Workspace-scoped ALL policies ✅
- **No customer-scoped read policy** ❌

## E10 — Accounting Tables Status
```
chart_of_accounts:  1 row  (Accounts Receivable only)
ledger_balances:    0 rows
revenue_analytics:  0 rows
revenue_metrics:    0 rows
```

## E11 — booking-payment-webhook Critical Code Path
```typescript
// File: supabase/functions/booking-payment-webhook/index.ts
// Lines 60-82:
if (payment && status === "success") {
  // ❌ Updates biz_reservations (WRONG TABLE)
  await supabaseClient
    .from("biz_reservations")  // Should be resource_bookings
    .update({ status: "paid" })
    .eq("id", payment.reservation_id);
  
  // Sends confirmation email (correct)
  await supabaseClient.functions.invoke("send-booking-confirmation", {...});
}
```
**CRITICAL BUG**: Payment success handler targets `biz_reservations` instead of `resource_bookings`.

## E12 — Invoice Service Code Path
```typescript
// File: src/services/workspace/booking/invoiceService.ts
// createBookingInvoice():
// 1. Checks covered_by_plan guard ✅
// 2. Ensures finance_customer exists ✅
// 3. Generates INV-YYMM-RANDOM number ✅
// 4. Inserts into finance_invoices (workspace_id, customer_id, amounts) ✅
// 5. Inserts line items into finance_invoice_items ✅
// 6. Records coupon redemption if applicable ✅

// linkBookingToInvoice():
// Updates resource_bookings with invoice_id, coupon_code, pricing_breakdown ✅
```

## E13 — Cron Jobs
```
booking-reminder-processor   | */5 * * * *  (every 5 minutes)
booking-lifecycle-processor  | */10 * * * * (every 10 minutes)
```

## E14 — Private Office / Coworking Invoice Tables
### po_invoices
```
id, checkout_id, user_id, invoice_number, status, amount_subtotal, amount_total,
currency, provider, provider_reference, idempotency_key, line_items (jsonb),
issued_at, paid_at
```

### coworking_invoices
```
id, user_id, order_id, membership_id, invoice_number, status, amount, currency,
description, line_items (jsonb), due_at, paid_at, voided_at, provider, metadata
```

### coworking_payments
```
id, user_id, invoice_id, provider, provider_reference, status, amount, currency,
idempotency_key, provider_response (jsonb), verified_at, failed_at, failure_reason
```

## E15 — finance_invoices Table (Existing Data)
```
id        | invoice_number | status | total_amount | currency | customer_id
319ace3d  | INV-20240002   | sent   | 3,520.00     | USD      | null
2169547b  | INV-20240003   | draft  | 8,250.00     | USD      | null
051f85bd  | INV-20240001   | paid   | 5,500.00     | USD      | null
a7795ba6  | INV-20240004   | paid   | 2,100.00     | USD      | null
7a2e49a2  | INV-20240005   | paid   | 4,750.00     | USD      | null
```
**Note**: These are SEED data in USD with no customer_id — not booking-generated invoices.

## E16 — Workspace Resources Inventory (sample)
```
service_category | location      | name                    | hourly_rate | monthly_rate
coworking        | ilupeju       | Coworking Space         | 1,000       | —
coworking        | ogunlana      | Coworking Space         | 1,000       | —
meeting-room     | ilupeju       | The Consulting Room     | 15,000      | —
meeting-room     | ogunlana      | The Entrepreneur        | 15,000      | —
meeting-room     | alaka-estate  | The Raising Star Room   | 10,000      | —
meeting-room     | alaka-estate  | The Startup Room        | 30,000      | —
private-office   | alaka-estate  | Suite 100               | —           | 500,000
private-office   | alaka-estate  | Suite 101               | —           | 370,000
...
private-office   | alaka-estate  | Suite 113               | —           | 700,000
```
