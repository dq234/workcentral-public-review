# P0B-fix3 Execution Log — Payment Webhook Canonicalization
**Date:** 2026-02-15

---

## Baseline Trace (Pre-Patch)

### File: `supabase/functions/payment-webhook/index.ts`

| Step | Line(s) | Description |
|------|---------|-------------|
| Payment status update | 132–149 | `updatePaymentStatus()` writes to `payment_transactions` |
| Booking confirmation | 170–181 | `resource_bookings.update()` with `.neq('payment_status', 'paid')` idempotency guard |
| Audit log | 191–198 | `booking_audit_log.insert()` with idempotency_key |
| **DRIFT: Direct invoice insert** | 224–238 | `from('invoices').insert(...)` — bypasses canonical RPC |
| **DRIFT: Direct invoice_items insert** | 246–256 | `from('invoice_items').insert(...)` — bypasses canonical RPC |
| **DRIFT: VAT fallback** | 217 | `vatRate = taxPolicy?.[0]?.vat_rate ?? 0.075` — hardcoded fallback |
| **DRIFT: Manual invoice number** | 209–210 | `generate_invoice_number` RPC with `FALLBACK` string — not canonical |
| Email notification | 266–271 | `send-booking-confirmation` invocation |

---

## Patch Applied

### Change: Replace lines 200–262 with canonical RPC call

**Before** (63 lines):
- Fetched `workspace_resources` for name/category/location
- Called `generate_invoice_number` RPC with string fallback
- Called `get_applicable_tax_policy` RPC with `?? 0.075` fallback
- Computed subtotal/tax/total locally
- Inserted into `invoices` directly
- Updated `resource_bookings.invoice_id`
- Inserted into `invoice_items` directly

**After** (21 lines):
```typescript
const { data: invoiceResult, error: rpcError } = await supabase.rpc(
  'rpc_generate_invoice_for_booking',
  {
    p_booking_id: booking.id,
    p_actor_id: null,
    p_source: 'payment-webhook',
    p_force: false
  }
);
```

### What the canonical RPC handles internally:
- Invoice number generation via `generate_invoice_number()` (DB sequence)
- Tax resolution via `get_applicable_tax_policy()` (DB policy table)
- Line item creation with correct tax amounts
- Idempotency (returns existing invoice if already generated)
- `invoice_id` linkage to `resource_bookings`

### What was preserved:
- Payment status update flow (unchanged)
- Booking confirmation with `.neq('payment_status', 'paid')` guard (unchanged)
- Audit log entry (unchanged)
- Email notification (unchanged)
- Analytics event logging (unchanged)

---

## Verification

- Zero `from('invoices').insert` in file: ✅
- Zero `from('invoice_items').insert` in file: ✅
- Zero `0.075` or `7.5` in file: ✅
- `rpc_generate_invoice_for_booking` called: ✅ (line 202–210)
- Idempotency preserved: ✅ (booking guard + RPC idempotency)
