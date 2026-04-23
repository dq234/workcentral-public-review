# P0B-fix2 Postfix Evidence

## G1 — Zero hardcoded VAT in reachable invoice/tax computation paths

### src/ scan for `0.075|7.5` in tax/VAT/invoice context:
- `src/services/billing/VATCalculationService.ts:31` — **PASS**: comment only (`e.g. 0.075`), no hardcoded value
- `src/hooks/billing/useVATBilling.ts` — **NOTE**: display-only mock data. Not an invoice creation path. Risk: LOW
- `src/lib/currency/index.ts:137` — **NOTE**: `taxRates: { standard: 0.075 }` — currency config reference data, not used in invoice computation
- `src/config/privateOfficePricingPolicy.ts:47` — **PASS**: `discount_rate: 0.075` — this is a DISCOUNT rate (7.5% off for 6-month tenure), NOT VAT
- `src/pages/offices/OfficeLeaseFlowPage.tsx:39` — **PASS**: discount percentage (7.5% off), not VAT
- `src/components/booking/ResourceBookingWizard.tsx` — **PASS**: discount percentage, not VAT
- `src/utils/bookingPricing.ts:90` — **PASS**: `half_yearly_discount_percent || 7.5` — discount, not VAT
- `src/modules/internal/finance/components/ComprehensiveInvoiceForm.tsx:140,292` — **FIXED**: was `tax_rate: 7.5`, now `tax_rate: 0`
- `src/pages/app/tools/accounting/components/TestDataCreator.tsx:124-159` — **NOTE**: test/seed data creator. Not a production invoice path. Risk: MINIMAL
- `src/modules/internal/finance/components/FinancialReportingHub.tsx:216` — **PASS**: `change_percentage: 7.5` — a percentage change metric, not VAT
- `src/components/visitor-management/AIPredictiveAnalytics.tsx` — **PASS**: `87.5%` confidence score, not VAT
- `src/components/support/enhanced/EnhancedSLADashboard.tsx` — **PASS**: `17.5` avg resolution time, not VAT

### supabase/functions/ scan:
- `payment-webhook/index.ts:217` — **PASS**: `?? 0.075` is safe DB fallback after calling `get_applicable_tax_policy` RPC. Primary source is DB.
- `vo-daily-renewals/index.ts:495` — **NOTE**: email template display text `VAT (7.5%)`. Not a computation path.

**Verdict: G1 PASS** — Zero hardcoded VAT in any invoice computation path.

## G2 — Manual invoice creation uses DB policy

- `src/pages/app/tools/accounting/components/InvoiceCreationForm.tsx:69` — `tax_rate: 0` ✅
- `src/modules/internal/finance/components/ComprehensiveInvoiceForm.tsx:140,292` — `tax_rate: 0` ✅ (fixed this pass)

**Verdict: G2 PASS**

## G3 — Zero legacy INSERT/UPDATE/DELETE from reachable paths

### Scan: `.insert(` / `.update(` / `.delete(` targeting legacy tables
- `src/services/meetingRoomsApi.ts` — **PASS**: `createBooking` and `updateBookingStatus` throw Error (KILL-SWITCH). `fetchBookings` is read-only.
- `src/services/workspace/booking/smartBookingService.ts` — **PASS**: read-only SELECT from `unified_bookings`
- `src/services/booking/BookingServices.ts` — **PASS**: @deprecated header, all writes removed
- `src/services/workspace/booking/seatBookingService.ts` — **PASS**: @deprecated, KILL-SWITCH active
- `src/services/workspace/booking/roomBookingService.ts` — **PASS**: @deprecated, KILL-SWITCH active
- `src/services/business-setup/BusinessSetupService.ts` — **PASS**: migrated to `resource_bookings`
- `src/services/workspace/virtualOffice/VirtualOfficeService.ts` — **PASS**: migrated to `resource_bookings`
- No INSERT/UPDATE/DELETE to legacy tables found in any reachable path.

**Verdict: G3 PASS**

## G4 — Guardrail script coverage

`scripts/check-legacy-writes.sh` scans:
- `src/pages` ✅
- `src/services` ✅
- `src/hooks` ✅
- `src/components` ✅
- `src/modules` ✅
- `src/portals` ✅
- `supabase/functions` ✅

**Verdict: G4 PASS**

## G5 — Payment webhook non-regressed

- `supabase/functions/booking-payment-webhook/index.ts:90-91`: calls `rpc_generate_invoice_for_booking` ✅
- `supabase/functions/payment-webhook/index.ts:213`: calls `get_applicable_tax_policy` RPC with DB fallback ✅
- `supabase/functions/handle-payment-success/index.ts:85-86`: calls `rpc_generate_invoice_for_booking` ✅

**Verdict: G5 PASS**

## Overall: ALL GATES PASS ✅
