# Booking Entitlements — "No Double Charge" Validator

## Purpose
Proves four truths about the entitlement-first booking flow:

| # | Truth | Query |
|---|-------|-------|
| 1 | Covered bookings create NO invoice/payment | `SELECT count(*) FROM finance_invoices fi JOIN resource_bookings rb ON fi.id = rb.invoice_id WHERE rb.covered_by_plan = true` → 0 |
| 2 | Covered bookings decrement credits (ledger rows exist) | `SELECT count(*) FROM virtual_office_credit_usage WHERE reservation_id = :booking_id AND credits_used > 0` → ≥1 |
| 3 | Overage bookings DO create invoice/payment | `SELECT count(*) FROM finance_invoices fi JOIN resource_bookings rb ON fi.id = rb.invoice_id WHERE rb.covered_by_plan = false` → ≥1 (when overage occurs) |
| 4 | Cancellation restores credits (reversal ledger) | `SELECT count(*) FROM virtual_office_credit_usage WHERE reservation_id = :booking_id AND credits_used < 0` → ≥1 |

## Architecture

### Entitlement Decision Module
**File:** `src/services/workspace/booking/voCredits.ts`

Exports:
- `checkCoverage(params)` → calls `check_vo_booking_credits` RPC
- `deductCoverage(params)` → calls `deduct_vo_booking_credits` RPC
- `restoreCoverage(params)` → calls `restore_vo_booking_credits` RPC

### Booking Flow Integration
**File:** `src/components/booking/UnifiedBookingFlow.tsx`

Decision point in `handleProceedToPayment()`:
1. After conflict check, before booking creation
2. Calls `checkCoverage()` with user context
3. If `covered === true`: creates booking with `covered_by_plan=true`, calls `deductCoverage()`, skips invoice/payment, goes directly to confirmation
4. If `covered === false`: continues existing invoice → payment flow

### Payment Guard (Invariant)
**File:** `src/services/workspace/booking/invoiceService.ts`

`createBookingInvoice()` now checks `covered_by_plan` on the booking record. If true → throws invariant violation. This prevents regressions.

### Cancellation Restoration
**Files:** 
- `src/services/workspace/booking/roomBookingService.ts`
- `src/services/workspace/booking/bookingCancellationService.ts`

After setting status to `cancelled`, checks `covered_by_plan`. If true → calls `restoreCoverage()`.

### DB Function: restore_vo_booking_credits
- Idempotent (checks for existing reversals)
- Policy: only restores if `start_date > CURRENT_DATE`
- Inserts negative `credits_used` entries as reversal ledger rows
- Returns `{ok, restored_total, ledger_ids, actor, reason}`

## Tables & Functions Used

| Artifact | Type |
|----------|------|
| `resource_bookings` | table (added: covered_by_plan, coverage_type, coverage_minutes) |
| `virtual_office_booking_credits` | table (credit buckets) |
| `virtual_office_credit_usage` | table (ledger entries) |
| `canonical_virtual_office_subscriptions` | table (user ↔ VO link) |
| `check_vo_booking_credits(vo_id, hours)` | RPC function |
| `deduct_vo_booking_credits(vo_id, booking_id, hours)` | RPC function |
| `restore_vo_booking_credits(booking_id, actor, reason)` | RPC function |

## Test Scenarios

### Scenario A — COVERED booking
1. Member with ≥ 2 hrs credits books 1-hr meeting room
2. Verify: `covered_by_plan = true`, no invoice, ledger deduction exists, credits decremented

### Scenario B — OVERAGE booking
1. Member with 0 hrs (or non-member guest) books meeting room
2. Verify: `covered_by_plan = false`, invoice created, no ledger deduction

### Scenario C — CANCEL + RESTORE
1. Cancel Scenario A booking (future start date)
2. Verify: status = cancelled, reversal ledger row exists, credits restored

## Validation Queries

```sql
-- Truth 1: No invoice for covered bookings
SELECT count(*) AS covered_with_invoice
FROM resource_bookings rb
WHERE rb.covered_by_plan = true 
  AND rb.invoice_id IS NOT NULL;
-- Expected: 0

-- Truth 2: Covered bookings have ledger deductions
SELECT rb.id, cu.credits_used
FROM resource_bookings rb
JOIN virtual_office_credit_usage cu ON cu.reservation_id = rb.id
WHERE rb.covered_by_plan = true AND cu.credits_used > 0;
-- Expected: rows exist for each covered booking

-- Truth 3: Overage bookings have invoices
SELECT rb.id, rb.invoice_id
FROM resource_bookings rb
WHERE rb.covered_by_plan = false AND rb.invoice_id IS NOT NULL;
-- Expected: rows exist for overage bookings

-- Truth 4: Cancelled covered bookings have reversals
SELECT rb.id, cu.credits_used
FROM resource_bookings rb
JOIN virtual_office_credit_usage cu ON cu.reservation_id = rb.id
WHERE rb.status = 'cancelled' AND rb.covered_by_plan = true AND cu.credits_used < 0;
-- Expected: rows exist for restored credits
```
