# P0B Billing Unification — Postfix Validator (RE-AUDIT)
**Generated:** 2026-02-15 (Post-patch re-verification)

---

## Validation Gates

| Gate | Check | Method | Result |
|------|-------|--------|--------|
| G1 | All 15 original paths migrated | Code search | ⚠️ PARTIAL — 15 original paths fixed, but 5 NEW legacy writers discovered |
| G2 | Canonical RPC exists + idempotent | `pg_proc` query | ✅ PASS — `rpc_generate_invoice_for_booking`, `rpc_generate_invoice_number`, `generate_invoice_number` all exist |
| G3 | Zero Date.now invoice numbering (reachable) | grep | ✅ PASS — 0 matches in invoice number context (Date.now in InvoiceCreationWizard L129 is UI element ID, not invoice number) |
| G4 | Zero hardcoded VAT in invoice calc paths | grep | ❌ FAIL — 3 production-reachable files still hardcode VAT |
| G5 | Legacy customer write paths removed | grep | ❌ FAIL — 5 files still INSERT/UPDATE legacy booking tables |
| G6 | Payment webhook uses canonical RPC | File evidence | ✅ PASS — `booking-payment-webhook/index.ts` calls `rpc_generate_invoice_for_booking` |
| G7 | Invoice numbers DB-issued and unique | SQL query | ✅ PASS — 0 duplicate invoice_numbers; all RPCs exist |
| G8 | Tax amount matches policy | SQL query | ✅ PASS — No invoices in DB yet (empty table), no violations possible |
| G9 | RLS intact | `pg_policies` query | ✅ PASS — Scoped policies on invoices, invoice_items, booking_payments, resource_bookings |

---

## Residual Drift — Files NOT Fixed by P0B Patch

### G4 FAIL — Hardcoded VAT (3 production-reachable files)

| File | Line | Value | Context |
|------|------|-------|---------|
| `supabase/functions/vo-create-subscription/index.ts` | 163 | `planVatRate = 7.5` | Hardcoded in subscription item creation |
| `src/services/billing/VATCalculationService.ts` | 23 | `DEFAULT_VAT_RATE = 0.075` | Class-level constant |
| `src/pages/app/tools/accounting/components/InvoiceCreationForm.tsx` | 69 | `tax_rate: 7.5` | Default form value |

**Note:** `src/lib/currency/index.ts` and `src/lib/currency.ts` contain `0.075` as currency metadata (not invoice calc) — informational only.
**Note:** `src/hooks/billing/useVATBilling.ts` uses `0.075` in a reporting/dashboard context, not invoice generation.
**Note:** `supabase/functions/payment-webhook/index.ts` L217 uses `0.075` as FALLBACK after calling `get_applicable_tax_policy` RPC — acceptable defensive default.

### G5 FAIL — Legacy Table Writes (5 files still writing)

| File | Table | Operation | Reachability |
|------|-------|-----------|-------------|
| `src/services/meetingRoomsApi.ts` L70 | `room_bookings` | INSERT | ⚠️ @deprecated header but still has active write code |
| `src/services/meetingRoomsApi.ts` L137 | `room_bookings` | UPDATE | ⚠️ Same file |
| `src/pages/admin/BookingManagement.tsx` L67-68 | `seat_bookings`, `room_bookings` | SELECT + UPDATE (L131-134) | Admin page — reads legacy + updates legacy |
| `src/services/business-setup/BusinessSetupService.ts` L39 | `unified_bookings` | INSERT | Customer-facing business setup flow |
| `src/services/workspace/virtualOffice/VirtualOfficeService.ts` L101 | `unified_bookings` | INSERT | Customer-facing VO booking flow |

**Note:** `src/services/workspace/booking/smartBookingService.ts` reads from `unified_bookings` (SELECT only) — read drift, not write risk.

---

## Overall: ❌ FAIL — P0B Patch Incomplete

### What Was Fixed (✅)
- 15 original invoice paths migrated to canonical RPC
- Date.now invoice numbering eliminated
- 3 original @deprecated files kill-switched (BookingServices, roomBookingService, seatBookingService)
- Canonical RPCs deployed and functional
- Drift guard scripts created

### What Remains (❌)
- 3 files with hardcoded VAT in production calc paths
- 5 files still writing to legacy booking tables
- `scripts/check-legacy-writes.sh` does NOT catch `meetingRoomsApi.ts`, `BusinessSetupService.ts`, or `VirtualOfficeService.ts`
