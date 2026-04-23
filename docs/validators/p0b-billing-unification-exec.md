# P0B Billing Unification — Execution Report
**Executed:** 2026-02-15

---

## Inventory Checklist (from prep audit)

| # | File | Fix Applied | Status |
|---|------|-------------|--------|
| 1 | `payment-webhook/index.ts` | Already canonical (uses `generate_invoice_number` + `get_applicable_tax_policy`) | ✅ No change needed |
| 2 | `booking-payment-webhook/index.ts` | Replaced inline invoice insert with `rpc_generate_invoice_for_booking` RPC | ✅ FIXED |
| 3 | `handle-payment-success/index.ts` | Replaced inline invoice insert with `rpc_generate_invoice_for_booking` RPC | ✅ FIXED |
| 4 | `outbox-processor/index.ts` | Replaced inline invoice insert with `rpc_generate_invoice_for_booking` RPC | ✅ FIXED |
| 5 | `convert-quote-to-invoice/index.ts` | Replaced `INV-${Date.now()}` with `rpc_generate_invoice_number` RPC | ✅ FIXED |
| 6 | `po-create-invoice/index.ts` | Replaced `Date.now()` fallback with `rpc_generate_invoice_number` RPC | ✅ FIXED |
| 7 | `cw-init-payment/index.ts` | Replaced local `generateInvoiceNumber()` with async DB RPC | ✅ FIXED |
| 8 | `verify-subscription-payment/index.ts` | Replaced `INV-${Date.now()}` with `rpc_generate_invoice_number` RPC | ✅ FIXED |
| 9 | `vo-daily-renewals/index.ts` | Uses existing invoice number (no Date.now) | ✅ No change needed |
| 10 | `finance-management/index.ts` | Passthrough insert (no invoice_number gen) | ✅ No change needed |
| 11 | `src/services/invoiceService.ts` | Replaced both `generateInvoice` and `generateInvoiceForBooking` with RPC calls | ✅ FIXED |
| 12 | `src/hooks/accounting/useAccountingData.ts` | Replaced `INV-${Date.now()}` with `rpc_generate_invoice_number` RPC | ✅ FIXED |
| 13 | `EnhancedInvoiceManager.tsx` | Replaced `INV-${Date.now()}` with `rpc_generate_invoice_number` RPC | ✅ FIXED |
| 14 | `InvoiceCreationWizard.tsx` | Replaced initial state `INV-${Date.now()}` with async RPC fetch on mount | ✅ FIXED |
| 15 | `OfficeLeaseFlowPage.tsx` | Replaced `LEASE-${Date.now()}` with `rpc_generate_invoice_number` RPC | ✅ FIXED |

### Additional fixes:
| File | Fix Applied | Status |
|------|-------------|--------|
| `src/services/workspace/booking/invoiceService.ts` | Replaced local `generateInvoiceNumber()` with async DB RPC | ✅ FIXED |
| `ComprehensiveInvoiceForm.tsx` | Replaced local `generateInvoiceNumber()` with async DB RPC | ✅ FIXED |

---

## Legacy Write Kill-Switch

| File | Legacy Table | Action | Status |
|------|-------------|--------|--------|
| `BookingServices.ts` | `biz_reservations` | All INSERT/UPDATE replaced with throws + read-only redirects to `resource_bookings` | ✅ KILLED |
| `roomBookingService.ts` | `room_bookings` | All INSERT/UPDATE replaced with throws + read-only redirects to `resource_bookings` | ✅ KILLED |
| `seatBookingService.ts` | `seat_bookings` | All INSERT/UPDATE replaced with throws + read-only redirects to `coworking_access_orders` | ✅ KILLED |

---

## DB Changes

1. **`rpc_generate_invoice_for_booking`** — Canonical SECURITY DEFINER RPC for booking invoices
2. **`rpc_generate_invoice_number`** — Wrapper for `generate_invoice_number()` DB sequence
3. **`UNIQUE INDEX`** on `invoices.booking_id` (idempotency)
4. **`UNIQUE CONSTRAINT`** on `invoices.invoice_number`

---

## Drift Guard Scripts

- `scripts/check-billing-drift.sh` — Fails if Date.now invoice numbering or hardcoded VAT detected
- `scripts/check-legacy-writes.sh` — Fails if customer-facing code writes to legacy booking tables

---

## Edge Functions Deployed

All 7 modified edge functions successfully deployed:
- booking-payment-webhook, handle-payment-success, outbox-processor
- convert-quote-to-invoice, po-create-invoice, verify-subscription-payment, cw-init-payment
