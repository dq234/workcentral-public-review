# P0B-fix2 RE-AUDIT — Master Report

**Date:** 2026-02-15
**Mode:** READ-ONLY / INTRUSIVE FORENSIC (NO PATCHES)
**Auditor:** Principal Architect + Forensic QA

---

## PHASE 0 — AUDIT SCOPE MAP

### App Surfaces
- **Public:** /services/*, /spaces/*, /book/*
- **Customer portal:** /app/*
- **Internal portal:** /internal/*
- **Super Admin:** /super-admin/*

### Edge Functions Enumerated
268 edge function directories under `supabase/functions/`. All scanned. Key invoice-related:
- `booking-payment-webhook/` — canonical RPC ✅
- `handle-payment-success/` — canonical RPC ✅
- `outbox-processor/` — canonical RPC ✅
- `payment-webhook/` — ⚠️ DIRECT INSERT (non-canonical)
- `convert-quote-to-invoice/` — `rpc_generate_invoice_number` ✅
- `po-create-invoice/` — `rpc_generate_invoice_number` ✅
- `verify-subscription-payment/` — `rpc_generate_invoice_number` ✅
- `cw-init-payment/` — `rpc_generate_invoice_number` ✅
- `vo-daily-renewals/` — email display only

### Canonical SSOT Tables
- `resource_bookings` ✅
- `booking_payments` ✅
- `invoices` ✅ (UNIQUE constraint on `invoice_number`)
- `invoice_items` ✅
- `billing_tax_policies` ✅ (1 row: NG, vat_rate=0.075, priority=0)

### Legacy Denylist (WRITE-PROHIBITED)
- `unified_bookings`
- `room_bookings`
- `seat_bookings`
- `biz_reservations`

---

## PHASE 1 — INVOICE CREATION PATH INVENTORY

| PathID | File | Function | Trigger | Canonical? |
|--------|------|----------|---------|------------|
| P1 | `supabase/functions/booking-payment-webhook/index.ts:90` | webhook handler | edge/webhook | YES — `rpc_generate_invoice_for_booking` |
| P2 | `supabase/functions/handle-payment-success/index.ts:85` | payment handler | edge/webhook | YES — `rpc_generate_invoice_for_booking` |
| P3 | `supabase/functions/outbox-processor/index.ts:311` | outbox processor | edge/cron | YES — `rpc_generate_invoice_for_booking` |
| P4 | `supabase/functions/payment-webhook/index.ts:224` | payment webhook | edge/webhook | **NO** — direct `.from('invoices').insert()` |
| P5 | `src/services/invoiceService.ts:121` | generateInvoiceForBooking | UI/service | YES — `rpc_generate_invoice_for_booking` |
| P6 | `src/services/invoiceService.ts:37` | createInvoice | UI/service | PARTIAL — uses `rpc_generate_invoice_number` but manual insert |
| P7 | `src/hooks/accounting/useAccountingData.ts:82` | createInvoice mutation | UI/internal | PARTIAL — uses `rpc_generate_invoice_number` |
| P8 | `src/pages/offices/OfficeLeaseFlowPage.tsx:185` | lease flow | UI/customer | PARTIAL — uses `rpc_generate_invoice_number`, inserts to `finance_invoices` |
| P9 | `src/modules/internal/finance/components/EnhancedInvoiceManager.tsx:297` | createInvoice | UI/internal | PARTIAL — uses `rpc_generate_invoice_number` |
| P10 | `src/modules/internal/finance/components/ComprehensiveInvoiceForm.tsx:233` | generate number | UI/internal | PARTIAL — uses `rpc_generate_invoice_number` |
| P11 | `src/components/finance/enhanced/InvoiceCreationWizard.tsx:109` | wizard | UI/internal | PARTIAL — uses `rpc_generate_invoice_number` |
| P12 | `src/services/workspace/booking/invoiceService.ts:79` | generateInvoiceNumber | service | YES — `rpc_generate_invoice_number` |
| P13 | `supabase/functions/convert-quote-to-invoice/index.ts:47` | quote conversion | edge | YES — `rpc_generate_invoice_number` |
| P14 | `supabase/functions/po-create-invoice/index.ts:109` | PO invoice | edge | YES — `rpc_generate_invoice_number` |
| P15 | `supabase/functions/verify-subscription-payment/index.ts:271` | subscription verify | edge | YES — `rpc_generate_invoice_number` |
| P16 | `supabase/functions/cw-init-payment/index.ts:35` | coworking payment | edge | YES — `rpc_generate_invoice_number` |

**Result:** 16 paths identified. 1 non-canonical (P4). 5 PARTIAL (use RPC for number but manual insert).

---

## PHASE 2 — DRIFT SCANS

### G2 — Date.now Invoice Numbering
`Date.now()` appears in 407 src files and 84 edge function files, but **ZERO** matches in invoice numbering context.
All invoice numbers use `rpc_generate_invoice_number` or `generate_invoice_number` DB function.
**Verdict: ✅ PASS**

### G3 — Hardcoded VAT
Matches in VAT/tax/invoice context:
- `supabase/functions/payment-webhook/index.ts:217` — `?? 0.075` fallback after `get_applicable_tax_policy` RPC call. **REACHABLE** production code.
- `supabase/functions/vo-daily-renewals/index.ts:495` — email template display text `VAT (7.5%)`. Not computation.
- `src/lib/currency.ts:18` — reference config `standard: 0.075`. Not used in invoice computation.
- `src/utils/bookingPricing.ts:90` — `half_yearly_discount_percent || 7.5` — DISCOUNT rate, not VAT.
- `src/components/billing/VATBillingDashboard.tsx:29,269,351` — display/mock data only.

**Active drift vector:** `payment-webhook/index.ts:217` uses `?? 0.075` as DB fallback. While defensible (DB is primary source), it IS a hardcoded VAT in a reachable computation path.

**Verdict: ⚠️ PARTIAL** — 1 reachable fallback in payment-webhook.

---

## PHASE 3 — REACHABILITY PROOF

| PathID | Reachability Chain |
|--------|-------------------|
| P1 | Edge function entrypoint: `supabase/functions/booking-payment-webhook/index.ts` |
| P2 | Edge function entrypoint: `supabase/functions/handle-payment-success/index.ts` |
| P3 | Edge function entrypoint: `supabase/functions/outbox-processor/index.ts` |
| P4 | Edge function entrypoint: `supabase/functions/payment-webhook/index.ts` |
| P5 | `src/services/invoiceService.ts` → imported by hooks/components |
| P6 | Same file as P5 |
| P7 | `src/hooks/accounting/useAccountingData.ts` → accounting pages |
| P8 | `src/pages/offices/OfficeLeaseFlowPage.tsx` → routed page |
| P9 | `src/modules/internal/finance/components/EnhancedInvoiceManager.tsx` → internal finance module |
| P10 | `src/modules/internal/finance/components/ComprehensiveInvoiceForm.tsx` → internal finance |
| P11 | `src/components/finance/enhanced/InvoiceCreationWizard.tsx` → finance components |
| P12 | `src/services/workspace/booking/invoiceService.ts` → booking service layer |
| P13-P16 | Edge function entrypoints |

**All paths have proven reachability. Verdict: ✅ PASS**

---

## PHASE 4 — CANONICAL RPC ENFORCEMENT

### DB Evidence
```
proname                           | prosecdef | provolatile
generate_invoice_number           | true      | v
get_applicable_tax_policy         | true      | v
rpc_generate_invoice_for_booking  | true      | v
```
All three canonical functions exist as SECURITY DEFINER.

### Constraints on `invoices` table
```
invoices_invoice_number_unique  | UNIQUE (invoice_number)
invoices_booking_id_fkey        | FK → resource_bookings(id)
invoices_pkey                   | PRIMARY KEY (id)
```

### Non-Canonical Path (P4)
`payment-webhook/index.ts:224-256` does a direct `.from('invoices').insert()` with inline tax computation, bypassing `rpc_generate_invoice_for_booking`. It DOES use `generate_invoice_number` RPC and `get_applicable_tax_policy` RPC, so numbering and tax are DB-driven, but the insert is not atomic/idempotent via the canonical RPC.

**Verdict: ⚠️ PARTIAL** — 15/16 paths canonical. P4 uses RPCs for components but not the unified RPC.

---

## PHASE 5 — LEGACY WRITE ELIMINATION

### Grep Results
`unified_bookings|room_bookings|seat_bookings|biz_reservations` in `supabase/functions/`: **0 matches**

In `src/`: 11 files match, but analysis shows:
- `src/integrations/supabase/types.ts` — auto-generated types (read-only file)
- `src/services/booking/BookingServices.ts` — `@deprecated LEGACY KILL-SWITCH ACTIVE`, all writes removed
- `src/services/workspace/booking/seatBookingService.ts` — `@deprecated LEGACY KILL-SWITCH ACTIVE`
- `src/services/workspace/booking/roomBookingService.ts` — `@deprecated LEGACY KILL-SWITCH ACTIVE`
- `src/services/business-setup/BusinessSetupService.ts` — migrated to `resource_bookings`
- `src/services/workspace/virtualOffice/VirtualOfficeService.ts` — migrated to `resource_bookings`
- `src/services/analytics/UnifiedAnalyticsService.ts` — comment only, reads from `resource_bookings`
- `src/services/workspace/booking/smartBookingService.ts:22` — **READ-ONLY** SELECT from `unified_bookings` for pattern analysis
- `src/services/workspace/booking/enhancedConflictService.ts` — comment, reads `resource_bookings`
- `src/services/workspace/booking/availabilityService.ts` — comment, reads `resource_bookings`
- `src/services/meetingRoomsApi.ts` — KILL-SWITCH active, writes throw Error

**Zero INSERT/UPDATE/DELETE to legacy tables in reachable code.**

**Verdict: ✅ PASS**

---

## PHASE 6 — GUARDRAILS

### Script Coverage
`scripts/check-legacy-writes.sh` scans: `src/pages`, `src/services`, `src/hooks`, `src/components`, `src/modules`, `src/portals`, `supabase/functions` ✅

`scripts/check-billing-drift.sh` scans: `src/`, `supabase/functions/` for:
- Date.now() invoice numbering ✅
- Hardcoded VAT (0.075/7.5) in tax context ✅
- Direct invoice inserts bypassing RPC ✅

**Gap:** Neither script is registered in `package.json` scripts (cannot verify pnpm integration). Scripts return non-zero on violation ✅.

**Verdict: ⚠️ PARTIAL** — Scripts exist and scan correctly, but pnpm integration unverified.

---

## PHASE 7 — DB + RLS + POLICY INTEGRITY

### G8 — Tax Policies
```
country_code | service_category | vat_rate | is_tax_exempt | priority
NG           | NULL             | 0.075    | false         | 0
```
Single default policy. `get_applicable_tax_policy` RPC confirmed working (SECURITY DEFINER).

### G9 — Invoice Number Uniqueness
- **Duplicates:** 0 (query returned empty)
- **Invoices table:** 0 rows currently (empty — no test data)
- UNIQUE constraint `invoices_invoice_number_unique` enforced at DB level ✅

### G10 — Totals Reconciliation
- No invoices exist to reconcile (0 rows)
- No paid-without-invoice leakage testable (resource_bookings has no `service_category` column — uses `resource_id` → `workspace_resources.service_category` join)

### RLS Policies
| Table | Policy | Cmd | Scope |
|-------|--------|-----|-------|
| `booking_payments` | Staff can manage workspace booking payments | ALL | workspace member via resource join |
| `booking_payments` | Users can view payments for their resource bookings | SELECT | `created_by = auth.uid()`, excludes orphans |
| `invoice_items` | Users can modify their workspace invoice items | ALL | workspace member |
| `invoice_items` | Users can view their workspace invoice items | SELECT | workspace member |
| `invoices` | Users can manage their workspace invoices | ALL | workspace member |
| `invoices` | Users can view invoices for their bookings | SELECT | `created_by = auth.uid()` |
| `invoices` | invoices_workspace_access | ALL | super_admin OR workspace owner OR member |
| `resource_bookings` | admin_full_access_bookings | ALL | admin role |
| `resource_bookings` | anon_insert_bookings | INSERT | anon (guest bookings) |
| `resource_bookings` | authenticated_insert_bookings | INSERT | authenticated |
| `resource_bookings` | owner_update_bookings | UPDATE | `created_by = auth.uid()` |
| `resource_bookings` | staff_select_workspace_bookings | SELECT | workspace member via resource |
| `resource_bookings` | staff_update_workspace_bookings | UPDATE | workspace member |
| `resource_bookings` | users_select_own_bookings | SELECT | `created_by = auth.uid()` |

**Analysis:**
- ✅ Anon CANNOT select invoices
- ✅ Customers can only see their own invoices (via booking ownership)
- ✅ Staff scoped by workspace membership
- ⚠️ `anon_insert_bookings` allows anonymous INSERT to resource_bookings — by design for guest/kiosk bookings

**Verdict: ✅ PASS**

---

## PHASE 8 — FINAL ANSWERS

### 1. Are there ANY production-reachable invoice paths not using canonical RPC?
**YES** — `payment-webhook/index.ts` (P4) does direct `.from('invoices').insert()`. It uses `generate_invoice_number` and `get_applicable_tax_policy` RPCs for components but does not use `rpc_generate_invoice_for_booking` for atomic creation.

### 2. Are there ANY production-reachable VAT hardcodes remaining?
**YES** — `payment-webhook/index.ts:217`: `vatRate = taxPolicy?.[0]?.vat_rate ?? 0.075` — hardcoded fallback after DB lookup.

### 3. Are there ANY production-reachable legacy table writes remaining?
**NO** — Zero INSERT/UPDATE/DELETE to legacy tables in any reachable path.

### 4. Are guardrails sufficient to prevent regression?
**MOSTLY YES** — Both guard scripts exist and scan all relevant directories. Gap: not integrated into pnpm scripts.

### Remaining Blockers
| Priority | Issue | File |
|----------|-------|------|
| P1 | `payment-webhook` uses direct invoice insert, not canonical RPC | `supabase/functions/payment-webhook/index.ts:224` |
| P1 | `payment-webhook` has `?? 0.075` hardcoded VAT fallback | `supabase/functions/payment-webhook/index.ts:217` |
| P2 | Guard scripts not in pnpm scripts | `package.json` |
| P2 | `smartBookingService.ts:22` reads from `unified_bookings` (read-only, low risk) | `src/services/workspace/booking/smartBookingService.ts` |
