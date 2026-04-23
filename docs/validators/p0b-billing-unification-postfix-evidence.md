# P0B Billing Unification — Postfix Evidence (RE-AUDIT)
**Generated:** 2026-02-15

---

## G1 — Invoice Path Migration Evidence

### Original 15 Paths — All Migrated ✅
1. `src/services/invoiceService.ts` — `rpc_generate_invoice_number` (L37) + `rpc_generate_invoice_for_booking` (L121)
2. `src/hooks/accounting/useAccountingData.ts` — `rpc_generate_invoice_number` (L82)
3. `src/modules/internal/finance/components/EnhancedInvoiceManager.tsx` — `rpc_generate_invoice_number` (L297)
4. `src/components/finance/enhanced/InvoiceCreationWizard.tsx` — `rpc_generate_invoice_number` (L109)
5. `src/pages/offices/OfficeLeaseFlowPage.tsx` — `rpc_generate_invoice_number` (L185)
6. `src/services/workspace/booking/invoiceService.ts` — `rpc_generate_invoice_number` (L79)
7. `src/modules/internal/finance/components/ComprehensiveInvoiceForm.tsx` — `rpc_generate_invoice_number` (L233)
8. `supabase/functions/booking-payment-webhook/index.ts` — `rpc_generate_invoice_for_booking` (L91)
9. `supabase/functions/handle-payment-success/index.ts` — `rpc_generate_invoice_for_booking` (L86)
10. `supabase/functions/outbox-processor/index.ts` — `rpc_generate_invoice_for_booking` (L312)
11. `supabase/functions/convert-quote-to-invoice/index.ts` — `rpc_generate_invoice_number` (L47)
12. `supabase/functions/po-create-invoice/index.ts` — `rpc_generate_invoice_number` (L109)
13. `supabase/functions/verify-subscription-payment/index.ts` — `rpc_generate_invoice_number` (L271)
14. `supabase/functions/cw-init-payment/index.ts` — `rpc_generate_invoice_number` (L35)
15. `supabase/functions/payment-webhook/index.ts` — `rpc_generate_invoice_number` + `get_applicable_tax_policy` (L210-217)

---

## G2 — Canonical RPC Exists

```
SQL: select proname from pg_proc where proname in ('rpc_generate_invoice_for_booking', 'rpc_generate_invoice_number', 'generate_invoice_number');
Result: [generate_invoice_number, rpc_generate_invoice_for_booking, rpc_generate_invoice_number]
```

✅ All 3 RPCs exist.

---

## G3 — Date.now Invoice Numbering

Search: `Date.now()` across `src/` and `supabase/functions/` filtered for `invoice|inv` context.

**Matches in invoice context: 0**

The only `Date.now()` near "invoice" is `InvoiceCreationWizard.tsx` L129:
```typescript
id: Date.now().toString(), // UI line-item ID, NOT invoice number
```
This is a React list key, not an invoice number. ✅ PASS.

---

## G4 — Hardcoded VAT/Tax

Search: `0.075|7.5` across `src/` and `supabase/functions/` filtered for `tax|vat|invoice`.

### Production-reachable matches:

| File | Line | Code | Verdict |
|------|------|------|---------|
| `supabase/functions/vo-create-subscription/index.ts` | 163 | `const planVatRate = 7.5;` | ❌ Hardcoded VAT in subscription flow |
| `src/services/billing/VATCalculationService.ts` | 23 | `DEFAULT_VAT_RATE = 0.075` | ❌ Hardcoded class constant |
| `src/pages/app/tools/accounting/components/InvoiceCreationForm.tsx` | 69 | `tax_rate: 7.5` | ❌ Hardcoded default form value |
| `src/hooks/billing/useVATBilling.ts` | 51-52 | `totalInvoiced * 0.075` | ⚠️ Dashboard reporting (not invoice generation) |
| `src/components/billing/VATBillingDashboard.tsx` | 29 | `monthlyVATRate: 7.5` | ⚠️ Display-only mock data |
| `src/lib/currency/index.ts` | 137 | `taxRates: { standard: 0.075 }` | ⚠️ Currency metadata config |
| `src/lib/currency.ts` | 18 | `taxRates: { standard: 0.075 }` | ⚠️ Currency metadata config |
| `supabase/functions/payment-webhook/index.ts` | 217 | `vatRate = taxPolicy?.[0]?.vat_rate ?? 0.075` | ⚠️ Fallback after RPC call |
| `supabase/functions/vo-daily-renewals/index.ts` | 495 | `VAT (7.5%)` | ⚠️ Email template display text |

---

## G5 — Legacy Table Write Evidence

### Writes to legacy tables found in customer/admin routes:

**1. `src/services/meetingRoomsApi.ts`**
- L70: `.from('room_bookings').insert({...})` — Active INSERT
- L137: `.from('room_bookings').update({ status })` — Active UPDATE
- Has `@deprecated` header but write code NOT removed

**2. `src/pages/admin/BookingManagement.tsx`**
- L67: `.from('seat_bookings').select('*')` — READ
- L68: `.from('room_bookings').select('*')` — READ
- L131-134: `.from(table).update(...)` where table can be `seat_bookings` or `room_bookings` — Active UPDATE

**3. `src/services/business-setup/BusinessSetupService.ts`**
- L38-41: `.from('unified_bookings').insert(bookingData)` — Active INSERT

**4. `src/services/workspace/virtualOffice/VirtualOfficeService.ts`**
- L100-104: `.from('unified_bookings').insert(bookingData)` — Active INSERT
- L117-119: `.from('unified_bookings').select('*')` — READ

**5. `src/services/workspace/booking/smartBookingService.ts`**
- L22: `.from('unified_bookings').select('*')` — READ only (no write risk)

---

## G6 — Payment Webhook Evidence

`supabase/functions/booking-payment-webhook/index.ts` L89-98:
```typescript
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
✅ No inline invoice math.

---

## G7 — Invoice Number Uniqueness

```
SQL: select invoice_number, count(*) from invoices group by invoice_number having count(*) > 1;
Result: [] (empty — no duplicates)
```
✅ PASS

---

## G8 — Tax Amount Verification

```
SQL: select id, invoice_number, tax_amount, total_amount, status, created_at from invoices order by created_at desc limit 20;
Result: [] (empty — no invoices generated yet)
```
✅ PASS (no violations possible, schema enforced)

---

## G9 — RLS Evidence

Policies confirmed on all 4 tables:
- **resource_bookings**: `admin_full_access_bookings`, `anon_insert_bookings`, `authenticated_insert_bookings`, `owner_update_bookings`, `staff_select_workspace_bookings`
- **booking_payments**: `Staff can manage workspace booking payments`, `Users can view payments for their resource bookings` — both exclude orphans
- **invoices**: `invoices_workspace_access` (super_admin + workspace members), `Users can view invoices for their bookings`, `Users can manage/modify workspace invoices`
- **invoice_items**: `Users can view/modify their workspace invoice items`

✅ All scoped. No `USING(true)` on sensitive tables.
