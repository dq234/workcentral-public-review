# P0B Billing Unification — Execution Evidence
**Generated:** 2026-02-15

---

## E1: Canonical RPC Created

```sql
CREATE OR REPLACE FUNCTION public.rpc_generate_invoice_for_booking(
  p_booking_id uuid, p_actor_id uuid, p_source text, p_force boolean
) RETURNS jsonb
-- Uses generate_invoice_number() for DB-issued numbers
-- Uses get_applicable_tax_policy() for dynamic VAT
-- Idempotent: returns existing invoice if p_force=false
-- Audit logged to booking_audit_log
```

## E2: Date.now Elimination

All 12 occurrences replaced:
- `booking-payment-webhook`: Full invoice block → `rpc_generate_invoice_for_booking` RPC
- `handle-payment-success`: Full invoice block → `rpc_generate_invoice_for_booking` RPC
- `outbox-processor`: Full invoice block → `rpc_generate_invoice_for_booking` RPC
- `convert-quote-to-invoice`: `INV-${Date.now()}` → `rpc_generate_invoice_number` RPC
- `po-create-invoice`: `Date.now()` fallback → `rpc_generate_invoice_number` RPC
- `verify-subscription-payment`: `INV-${Date.now()}` → `rpc_generate_invoice_number` RPC
- `cw-init-payment`: Local random function → async `rpc_generate_invoice_number` RPC
- `invoiceService.ts` (2 occurrences): Both → RPC calls
- `useAccountingData.ts`: → `rpc_generate_invoice_number` RPC
- `EnhancedInvoiceManager.tsx`: → `rpc_generate_invoice_number` RPC
- `InvoiceCreationWizard.tsx`: → async RPC fetch on mount
- `OfficeLeaseFlowPage.tsx`: `LEASE-${Date.now()}` → `rpc_generate_invoice_number` RPC

## E3: Hardcoded VAT Elimination

3 edge functions that had `* 0.075` replaced with canonical RPC:
- `booking-payment-webhook`: Full block replaced with RPC (handles tax internally)
- `handle-payment-success`: Full block replaced with RPC
- `outbox-processor`: Full block replaced with RPC

1 client service:
- `invoiceService.ts`: `generateInvoiceForBooking` now delegates to `rpc_generate_invoice_for_booking`

Remaining `0.075` references (non-drift):
- `VATCalculationService.ts` — display-only default
- `adminService.ts` — config default
- `payment-webhook/index.ts` — fallback after RPC (`COALESCE`)
- RPC itself uses `COALESCE(v_vat_rate, 0.075)` as safe fallback

## E4: Legacy Write Kill-Switch

3 files rewritten with kill-switch:
- `BookingServices.ts`: `ReservationsService.create()` → throws Error
- `roomBookingService.ts`: `createRoomBooking()` → throws Error
- `seatBookingService.ts`: `createSeatBooking()` → throws Error

Read-only methods redirected to SSOT tables.

## E5: Edge Functions Deployed

All 7 modified functions deployed successfully.
