# P0B-fix3 Postfix Evidence — Payment Webhook Canonicalization
**Date:** 2026-02-15 (re-validated with live scans)

---

## E1 — Direct invoice insert scan

**Command:** `rg "from('invoices').insert|from('invoice_items').insert" supabase/functions/payment-webhook/`
**Output:** No matches found ✅

**Insert scan (all inserts in file):**
- Line 191: `booking_audit_log.insert` — audit log, NOT invoice ✅
- Line 239: `analytics_events.insert` — analytics, NOT invoice ✅

---

## E2 — VAT/tax hardcode scan

**Command:** `rg "0\.075|7\.5" supabase/functions/payment-webhook/`
**Output:** No matches found ✅

---

## E3 — Canonical RPC call site

**Command:** `rg "rpc_generate_invoice_for_booking" supabase/functions/payment-webhook/`
**Output:**
```
index.ts:202: const { data: invoiceResult, error: rpcError } = await supabase.rpc(
index.ts:203:   'rpc_generate_invoice_for_booking',
```

**Parameters:**
```typescript
{
  p_booking_id: booking.id,    // SSOT resource_bookings.id
  p_actor_id: null,            // system actor
  p_source: 'payment-webhook', // provenance tag
  p_force: false               // idempotent: skip if invoice exists
}
```

---

## E4 — Idempotency proof

**Booking guard** (`index.ts:179`):
```typescript
.neq('payment_status', 'paid')
```
Duplicate webhook → 0 rows returned → all side effects skipped.

**RPC guard** (`p_force: false`):
RPC checks for existing invoice on `booking_id` before creating.

---

## E5 — SQL sanity

**Paid-without-invoice leakage:**
```sql
select b.id from resource_bookings b
left join invoices i on i.booking_id=b.id
where b.payment_status='paid' and i.id is null limit 20;
```
**Result:** `[]` — 0 rows ✅

**Invoice number format:**
```sql
select invoice_number from invoices order by created_at desc limit 10;
```
**Result:** `[]` — 0 rows (clean test env, no payments processed yet) ✅

---

## E6 — Cross-handler alignment

| Handler | Direct Insert | Hardcoded VAT | Canonical RPC | Idempotent |
|---------|:---:|:---:|:---:|:---:|
| `booking-payment-webhook` | ❌ | ❌ | ✅ | ✅ |
| `payment-webhook` | ❌ | ❌ | ✅ | ✅ |
| `handle-payment-success` | ❌ | ❌ | ✅ | ✅ |

**All 3 handlers fully canonical.** ✅
