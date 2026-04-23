# P0B-fix2 RE-AUDIT — Evidence Document

**Date:** 2026-02-15

---

## E1 — Invoice Writer Path Evidence

### P4 (NON-CANONICAL): payment-webhook/index.ts
```typescript
// Lines 208-256 of supabase/functions/payment-webhook/index.ts
const { data: invoiceNumData } = await supabase.rpc('generate_invoice_number');
const invoiceNumber = invoiceNumData || `WC-INV-${new Date().getFullYear()}-FALLBACK`;

const { data: taxPolicy } = await supabase.rpc('get_applicable_tax_policy', {
  p_location_id: resource?.location_id || null,
  p_service_category: resource?.service_category || null,
});
const vatRate = taxPolicy?.[0]?.vat_rate ?? 0.075;  // ← HARDCODED FALLBACK
const isTaxExempt = taxPolicy?.[0]?.is_tax_exempt ?? false;

const { data: invoice } = await supabase
  .from('invoices')
  .insert({  // ← DIRECT INSERT, not canonical RPC
    booking_id: booking.id,
    invoice_number: invoiceNumber,
    // ...
  })
  .select('id')
  .single();

await supabase.from('invoice_items').insert({ ... });
```

### P1 (CANONICAL): booking-payment-webhook/index.ts
```typescript
// Lines 89-98 of supabase/functions/booking-payment-webhook/index.ts
const { data: invoiceResult, error: rpcError } = await supabaseClient.rpc(
  'rpc_generate_invoice_for_booking',
  {
    p_booking_id: booking.id,
    p_actor_id: null,
    p_source: 'booking-payment-webhook',
    p_force: false
  }
);
```

### P2 (CANONICAL): handle-payment-success/index.ts
```typescript
// Lines 85-93
const { data: invoiceResult, error: rpcError } = await supabase.rpc(
  'rpc_generate_invoice_for_booking',
  {
    p_booking_id: bookingId,
    p_actor_id: null,
    p_source: 'handle-payment-success',
    p_force: false
  }
);
```

### P3 (CANONICAL): outbox-processor/index.ts
```typescript
// Lines 311-319
const { data: invoiceResult, error: rpcError } = await supabase.rpc(
  'rpc_generate_invoice_for_booking',
  {
    p_booking_id: bookingId,
    p_actor_id: null,
    p_source: 'outbox-processor',
    p_force: false
  }
);
```

---

## E2 — Date.now Invoice Numbering Evidence

**Search:** `Date.now()` filtered for `inv|invoice|invoice_number`
**Result:** 0 matches in invoice numbering context across all src/ and supabase/functions/

All invoice numbers sourced from:
- `supabase.rpc('rpc_generate_invoice_number')` — 12 call sites
- `supabase.rpc('generate_invoice_number')` — 1 call site (payment-webhook)
- DB sequence `WC-INV-YYYY-NNNNNN` format

---

## E3 — Hardcoded VAT Evidence

### REACHABLE (production):
```
supabase/functions/payment-webhook/index.ts:217
  const vatRate = taxPolicy?.[0]?.vat_rate ?? 0.075;
```
This is a DB fallback — primary source IS the `get_applicable_tax_policy` RPC, but the `?? 0.075` creates a hardcoded fallback in a production computation path.

### NON-REACHABLE / Display-only (acceptable):
- `vo-daily-renewals/index.ts:495` — email template text `VAT (7.5%)`
- `src/lib/currency.ts:18` — reference config `standard: 0.075`, not used in invoice computation
- `src/utils/bookingPricing.ts:90` — discount rate `7.5`, not VAT
- `src/components/billing/VATBillingDashboard.tsx` — mock display data
- `src/config/privateOfficePricingPolicy.ts:47` — discount rate

---

## E4 — Legacy Write Evidence

### Kill-switched files (write-prohibited, verified):
| File | Status |
|------|--------|
| `src/services/booking/BookingServices.ts` | `@deprecated LEGACY KILL-SWITCH ACTIVE` — all writes removed |
| `src/services/workspace/booking/seatBookingService.ts` | `@deprecated LEGACY KILL-SWITCH ACTIVE` |
| `src/services/workspace/booking/roomBookingService.ts` | `@deprecated LEGACY KILL-SWITCH ACTIVE` |
| `src/services/meetingRoomsApi.ts` | `createBooking`/`updateBookingStatus` throw Error |

### Migrated files (now use resource_bookings):
| File | Evidence |
|------|----------|
| `src/services/business-setup/BusinessSetupService.ts:39` | `.from('resource_bookings')` |
| `src/services/workspace/virtualOffice/VirtualOfficeService.ts:101` | `.from('resource_bookings')` |
| `src/services/analytics/UnifiedAnalyticsService.ts:34` | `.from('resource_bookings')` |
| `src/services/workspace/booking/availabilityService.ts:37` | `.from('resource_bookings')` |
| `src/services/workspace/booking/enhancedConflictService.ts:66` | `.from('resource_bookings')` |

### Residual read (low risk):
- `src/services/workspace/booking/smartBookingService.ts:22` — SELECT from `unified_bookings` for booking history pattern analysis. Read-only, no writes.

---

## E5 — DB Function Evidence

```sql
SELECT proname, prosecdef, provolatile FROM pg_proc 
WHERE proname IN ('rpc_generate_invoice_for_booking','generate_invoice_number','get_applicable_tax_policy');

Result:
  generate_invoice_number          | SECURITY DEFINER | volatile
  get_applicable_tax_policy        | SECURITY DEFINER | volatile
  rpc_generate_invoice_for_booking | SECURITY DEFINER | volatile
```

---

## E6 — Invoice Constraints Evidence

```sql
SELECT conname, pg_get_constraintdef(oid) FROM pg_constraint WHERE conrelid = 'public.invoices'::regclass;

Result:
  invoices_invoice_number_unique | UNIQUE (invoice_number)
  invoices_booking_id_fkey       | FK → resource_bookings(id)
  invoices_pkey                  | PRIMARY KEY (id)
```

---

## E7 — Tax Policy Evidence

```sql
SELECT * FROM billing_tax_policies;

Result:
  country_code: NG
  service_category: NULL (default/catch-all)
  vat_rate: 0.075
  is_tax_exempt: false
  priority: 0
  effective_from: 2020-01-01
  effective_to: NULL (current)
```

---

## E8 — Invoice Duplicates Check

```sql
SELECT invoice_number, count(*) FROM invoices GROUP BY invoice_number HAVING count(*) > 1;
Result: 0 rows (no duplicates)
```

---

## E9 — RLS Policy Evidence

### resource_bookings (6 policies):
- `admin_full_access_bookings` (ALL) — admin role
- `anon_insert_bookings` (INSERT) — anon (guest bookings by design)
- `authenticated_insert_bookings` (INSERT) — authenticated users
- `owner_update_bookings` (UPDATE) — `created_by = auth.uid()`
- `staff_select_workspace_bookings` (SELECT) — workspace member via resource join
- `users_select_own_bookings` (SELECT) — `created_by = auth.uid()`

### invoices (4 policies):
- `Users can manage their workspace invoices` (ALL) — workspace member
- `Users can modify their workspace invoices` (ALL) — workspace member
- `Users can view invoices for their bookings` (SELECT) — booking owner
- `invoices_workspace_access` (ALL) — super_admin OR workspace owner/member

### booking_payments (2 policies):
- Staff workspace access (ALL) — workspace member via resource join, excludes orphans
- User own booking access (SELECT) — `created_by = auth.uid()`, excludes orphans

### invoice_items (2 policies):
- Workspace member modify (ALL)
- Workspace member view (SELECT)

**Security assessment:** No anon SELECT on invoices. Customer isolation enforced. Staff scoped by workspace.

---

## E10 — Guardrail Script Evidence

### check-legacy-writes.sh scans:
`src/pages`, `src/services`, `src/hooks`, `src/components`, `src/modules`, `src/portals`, `supabase/functions`

### check-billing-drift.sh scans:
`src/`, `supabase/functions/` for Date.now invoice numbering, hardcoded VAT, and direct invoice inserts.

Both scripts exit non-zero on violation (`exit 1`).
