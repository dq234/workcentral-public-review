# Pre-Implementation Verification — P0B Billing Drift Risk + Legacy Reachability
**Generated:** 2026-02-15  
**Mode:** INVASIVE FORENSIC AUDIT (READ-ONLY, NO PATCHES)

---

## Repo Map

### App Surfaces
- **Public site:** `/` (marketing), `/services/*`, `/offices/*`, `/book/*`
- **Customer portal:** `/app/*` (bookings, finance, tools/accounting)
- **Internal portal:** `/internal/*` (finance, HR, reception, LMS)
- **Super Admin:** `/super-admin/*`
- **Kiosk:** `/kiosk/*`

### Edge Functions (Invoice-Related)
| Function | Trigger |
|----------|---------|
| `payment-webhook` | Paystack/Flutterwave webhook POST |
| `booking-payment-webhook` | Legacy booking payment webhook |
| `handle-payment-success` | Post-payment callback |
| `outbox-processor` | Internal event queue processor |
| `convert-quote-to-invoice` | Admin action: quote → invoice |
| `po-create-invoice` | Private office lease checkout |
| `cw-init-payment` | Coworking checkout payment init |
| `vo-daily-renewals` | Cron: VO subscription renewals |
| `verify-subscription-payment` | Subscription verification |
| `finance-management` | General finance CRUD RPC |
| `bulk-import-processor` | CSV import |
| `generate-invoice-pdf` | PDF generation (read-only) |

---

## PHASE 1 — INVOICE CREATION PATH INVENTORY (G1)

| # | File | Function/Context | Trigger Surface | Date.now? | Hardcoded VAT? | Reachability |
|---|------|-----------------|-----------------|-----------|----------------|-------------|
| 1 | `supabase/functions/payment-webhook/index.ts:209` | `generate_invoice_number()` RPC | Paystack/FW webhook | ❌ Uses DB RPC | ❌ Uses `get_applicable_tax_policy` RPC | ✅ **Production-reachable** |
| 2 | `supabase/functions/booking-payment-webhook/index.ts:96` | Inline invoice insert | Legacy webhook | ✅ `INV-${Date.now()}` | ✅ `0.075` hardcoded | ⚠️ **Production-reachable** (if webhook URL configured) |
| 3 | `supabase/functions/handle-payment-success/index.ts:101` | Inline invoice insert | Post-payment callback | ✅ `INV-${Date.now()}` | ✅ `0.075` hardcoded | ⚠️ **Production-reachable** (if invoked) |
| 4 | `supabase/functions/outbox-processor/index.ts:317` | Inline invoice insert | Event queue | ✅ `INV-${Date.now()}` | ✅ `0.075` hardcoded | ⚠️ **Production-reachable** (if outbox events exist) |
| 5 | `supabase/functions/convert-quote-to-invoice/index.ts:47` | Quote conversion | Admin action | ✅ `INV-${Date.now()}` | ❌ Uses quote amounts | ⚠️ **Production-reachable** (internal finance) |
| 6 | `supabase/functions/po-create-invoice/index.ts:110` | PO lease invoice | Lease checkout | ⚠️ `Date.now()` fallback | ❌ No tax calc | ✅ **Production-reachable** (route `/offices/lease`) |
| 7 | `supabase/functions/cw-init-payment/index.ts:34` | Coworking invoice | Checkout page | ⚠️ Random string | ❌ Unknown | ✅ **Production-reachable** (route `/services/coworking/checkout`) |
| 8 | `supabase/functions/verify-subscription-payment/index.ts:271` | Subscription invoice | Payment verification | ✅ `INV-${Date.now()}` | ❌ | ⚠️ **Production-reachable** |
| 9 | `supabase/functions/vo-daily-renewals/index.ts:247` | VO renewal invoice | Cron | ❌ Uses existing number | ❌ | ✅ **Production-reachable** (cron) |
| 10 | `supabase/functions/finance-management/index.ts:209` | `createInvoice()` | Internal finance API | ❌ No invoice_number gen | ❌ | ⚠️ **Production-reachable** (internal) |
| 11 | `src/services/invoiceService.ts:32,161` | `generateInvoice()`, `generateInvoiceForBooking()` | Client-side service | ✅ `INV-${Date.now()}` | ✅ `0.075` hardcoded | ✅ **Production-reachable** (via UnifiedBookingFlow) |
| 12 | `src/hooks/accounting/useAccountingData.ts:86` | `useCreateInvoice` mutation | Accounting tool | ✅ `INV-${Date.now()}` | ❌ | ✅ **Production-reachable** (route `/app/tools/accounting`) |
| 13 | `src/modules/internal/finance/components/EnhancedInvoiceManager.tsx:301` | Manual invoice create | Internal finance | ✅ `INV-${Date.now()}` | ❌ | ✅ **Production-reachable** (route `/internal/finance`) |
| 14 | `src/components/finance/enhanced/InvoiceCreationWizard.tsx:81` | Invoice wizard default | App finance page | ✅ `INV-${Date.now()}` | ❌ | ✅ **Production-reachable** (route `/app/finance`) |
| 15 | `src/pages/offices/OfficeLeaseFlowPage.tsx:189` | Lease invoice | Lease checkout | ✅ `LEASE-${Date.now()}` | ❌ | ✅ **Production-reachable** (route `/offices/lease`) |

**G1 Verdict: ✅ PASS** — 15 invoice creation paths identified with complete reachability classification.

---

## PHASE 2 — DRIFT DETECTION (G2 + G3)

### G2 🔴 Date.now Invoice Numbering

**11 production-reachable files still use `Date.now()` for invoice numbers:**

| # | File:Line | Pattern | Reachable? |
|---|-----------|---------|------------|
| 1 | `booking-payment-webhook/index.ts:96` | `INV-${Date.now()...}` | ⚠️ Yes (webhook) |
| 2 | `handle-payment-success/index.ts:101` | `INV-${Date.now()...}` | ⚠️ Yes |
| 3 | `outbox-processor/index.ts:317` | `INV-${Date.now()...}` | ⚠️ Yes |
| 4 | `convert-quote-to-invoice/index.ts:47` | `INV-${Date.now()}` | ⚠️ Yes |
| 5 | `verify-subscription-payment/index.ts:271` | `INV-${Date.now()}` | ⚠️ Yes |
| 6 | `po-create-invoice/index.ts:110` | `Date.now()` fallback | ⚠️ Yes |
| 7 | `src/services/invoiceService.ts:32` | `INV-${Date.now()...}` | ✅ Yes |
| 8 | `src/services/invoiceService.ts:161` | `INV-${Date.now()...}` | ✅ Yes |
| 9 | `src/hooks/accounting/useAccountingData.ts:86` | `INV-${Date.now()...}` | ✅ Yes |
| 10 | `src/modules/.../EnhancedInvoiceManager.tsx:301` | `INV-${Date.now()}` | ✅ Yes |
| 11 | `src/components/.../InvoiceCreationWizard.tsx:81` | `INV-${Date.now()}` | ✅ Yes |
| 12 | `src/pages/offices/OfficeLeaseFlowPage.tsx:189` | `LEASE-${Date.now()}` | ✅ Yes |

**Only `payment-webhook/index.ts` uses `generate_invoice_number()` RPC.**

**G2 Verdict: ❌ FAIL** — 12 production-reachable occurrences remain.

---

### G3 🔴 Hardcoded VAT/Tax

**Production-reachable hardcoded VAT:**

| # | File:Line | Value | Context | Reachable? |
|---|-----------|-------|---------|------------|
| 1 | `booking-payment-webhook/index.ts:98` | `* 0.075` | Invoice tax calc | ⚠️ Yes |
| 2 | `handle-payment-success/index.ts:99` | `* 0.075` | Invoice tax calc | ⚠️ Yes |
| 3 | `outbox-processor/index.ts:319` | `* 0.075` | Invoice tax calc | ⚠️ Yes |
| 4 | `src/services/invoiceService.ts:158` | `* 0.075` | Booking invoice | ✅ Yes |
| 5 | `src/services/billing/VATCalculationService.ts:23` | `0.075` default | VAT service | ✅ Yes |
| 6 | `src/services/admin/adminService.ts:167` | `0.075` | Config default | ✅ Yes |

**Non-drift (reference data / display only):**
- `src/lib/currency.ts:18` — NGN tax rate config (display)
- `src/lib/currency/index.ts:137` — Same (display)
- `src/config/privateOfficePricingPolicy.ts:47` — Discount rate 0.075, NOT VAT
- `src/pages/app/tools/accounting/components/TestDataCreator.tsx` — Test fixtures
- `src/hooks/billing/useVATBilling.ts:51` — Dashboard display calc

**Only `payment-webhook/index.ts` uses `get_applicable_tax_policy()` RPC.**

**G3 Verdict: ❌ FAIL** — 6 production-reachable hardcoded VAT occurrences.

---

## PHASE 3 — REACHABILITY ANALYSIS (G4)

### Invoice Path Reachability Proof

| Path | Import Chain / Route | Classification |
|------|---------------------|---------------|
| `payment-webhook` | Paystack/FW webhook POST → edge function | **Production-reachable** (canonical) |
| `booking-payment-webhook` | External webhook POST → edge function | **Production-reachable** (if webhook configured) |
| `handle-payment-success` | Payment gateway callback → edge function | **Production-reachable** |
| `outbox-processor` | Internal event queue → edge function | **Production-reachable** |
| `convert-quote-to-invoice` | Internal finance action → `supabase.functions.invoke` | **Production-reachable** |
| `po-create-invoice` | `/offices/lease` route → checkout → edge function | **Production-reachable** |
| `cw-init-payment` | `/services/coworking/checkout` → `fetch()` call | **Production-reachable** |
| `verify-subscription-payment` | Subscription flow → edge function | **Production-reachable** |
| `invoiceService.ts` | `UnifiedBookingFlow` → `UnifiedBookingPage` (route `/book`) | **Production-reachable** |
| `useAccountingData.ts` | `InvoicesTab` → `AccountingTool` (route `/app/tools/accounting`) | **Production-reachable** |
| `EnhancedInvoiceManager` | `UnifiedFinanceHQ` → `FinanceHQ` (route `/internal/finance`) | **Production-reachable** |
| `InvoiceCreationWizard` | `ModernFinanceDashboard` → `FinancePage` (route `/app/finance`) | **Production-reachable** |
| `OfficeLeaseFlowPage` | Route `/offices/lease`, `/offices/:slug/:slug/lease` | **Production-reachable** |

**G4 Verdict: ❌ FAIL** — All 15 paths are production-reachable. 12 of 15 use Date.now numbering. Zero "unknown".

---

## PHASE 4 — LEGACY @DEPRECATED FILES (G5 + G6)

### G5 — Deprecated Files Inventory

| File | Legacy Table | Read? | Write? | Route-Reachable? |
|------|-------------|-------|--------|-----------------|
| `src/services/booking/BookingServices.ts` | `biz_reservations`, `biz_price_books` | ✅ | ✅ INSERT+UPDATE | ✅ Via `UserBookings` component |
| `src/services/workspace/booking/roomBookingService.ts` | `room_bookings` | ✅ | ✅ INSERT+UPDATE | ✅ Via `RoomBookingsList` → `/app/services` |
| `src/services/workspace/booking/seatBookingService.ts` | `seat_bookings` | ✅ | ✅ INSERT+UPDATE | ✅ Via `SeatBookingsList` → `/app/services` |
| `src/hooks/useEnhancedBookingSystem.ts` | `meeting_rooms` | ✅ | ❌ | ⚠️ Importable |
| `src/services/workspace/meeting-room/meetingRoomService.ts` | `meeting_rooms` | ✅ | ❌ | ⚠️ Importable |
| `src/services/workspace/community/eventsService.ts` | N/A (stub) | ❌ | ❌ | ❌ Dead wrapper |
| `src/hooks/useAttendance.ts` (partial) | N/A | ❌ | ❌ | ⚠️ Legacy hook |

### G6 — Deprecated Reachability Proof

| File | Imported By | Route Chain | Verdict |
|------|------------|-------------|---------|
| `BookingServices.ts` | `UserBookings.tsx` | `/app/services` (implied) | **REACHABLE** ❌ |
| `roomBookingService.ts` | `RoomBookingsList.tsx`, `BookingDetails.tsx`, `BookingCard.tsx`, `BookingManagement.tsx` | `/app/services/.../bookings` tab | **REACHABLE** ❌ |
| `seatBookingService.ts` | `SeatBookingsList.tsx`, `BookingManagement.tsx` | `/app/services/.../bookings` tab | **REACHABLE** ❌ |
| `meetingRoomService.ts` | Type imports only in booking details | **PARTIAL** — types only |
| `eventsService.ts` | Not imported by routes | **DEAD** ✅ |

**G5 Verdict: ⚠️ PARTIAL** — 5 deprecated files found, 3 are route-reachable with active writes.

**G6 Verdict: ❌ FAIL** — 3 deprecated files (`BookingServices`, `roomBookingService`, `seatBookingService`) are reachable from production routes and perform active reads+writes to legacy tables.

---

## PHASE 5 — DECISION (G7)

### Fail-Fast Rules Applied:

| Rule | Evidence | Result |
|------|----------|--------|
| Any production-reachable path uses Date.now invoice numbering? | 12 paths | ❌ **MUST UNIFY** |
| Any production-reachable path hardcodes VAT? | 6 paths | ❌ **MUST UNIFY** |
| Only payment-webhook generates invoices in production? | No — 14 other paths exist | ❌ **CANNOT DEFER** |
| Legacy/deprecated files reachable? | 3 files with active writes | ❌ **MUST FIX** |

### **G7 Verdict: ❌ MUST UNIFY NOW**

**Rationale:** 
The billing system has **15 independent invoice creation paths**, of which **12 use `Date.now()` for numbering** and **6 hardcode 7.5% VAT**. Only `payment-webhook` was migrated to DB-driven numbering and tax policy. The remaining paths are **all production-reachable** through routes, webhooks, and edge functions. Additionally, 3 `@deprecated` legacy service files are actively reachable from customer portal routes with INSERT/UPDATE operations on legacy tables.

**Deferral is unsafe.** Any invoice generated outside `payment-webhook` will:
1. Produce non-sequential, non-auditable invoice numbers
2. Apply incorrect tax rates if policy changes
3. Create data inconsistency between canonical and legacy tables

---

## Files Causing Drift Risk (Priority Order)

### Critical (Invoice Numbering + VAT)
1. `supabase/functions/booking-payment-webhook/index.ts`
2. `supabase/functions/handle-payment-success/index.ts`
3. `supabase/functions/outbox-processor/index.ts`
4. `src/services/invoiceService.ts`

### High (Invoice Numbering)
5. `supabase/functions/convert-quote-to-invoice/index.ts`
6. `supabase/functions/verify-subscription-payment/index.ts`
7. `supabase/functions/po-create-invoice/index.ts`
8. `src/hooks/accounting/useAccountingData.ts`
9. `src/modules/internal/finance/components/EnhancedInvoiceManager.tsx`
10. `src/components/finance/enhanced/InvoiceCreationWizard.tsx`
11. `src/pages/offices/OfficeLeaseFlowPage.tsx`

### Medium (Legacy Table Writes)
12. `src/services/booking/BookingServices.ts`
13. `src/services/workspace/booking/roomBookingService.ts`
14. `src/services/workspace/booking/seatBookingService.ts`
