# P0B Billing Drift — Forensic Evidence
**Generated:** 2026-02-15

---

## Evidence E1: Date.now Invoice Numbering (grep)

```
rg "INV-.*Date\.now|Date\.now.*invoice|invoice_number.*Date\.now" -n
```

### Matches (13 files):

| File | Line | Code |
|------|------|------|
| `supabase/functions/outbox-processor/index.ts` | 317 | `const invoiceNumber = \`INV-${Date.now().toString().slice(-8)}\`;` |
| `src/services/invoiceService.ts` | 32 | `const invoiceNumber = \`INV-${Date.now().toString().slice(-8)}\`;` |
| `src/services/invoiceService.ts` | 161 | `const invoiceNumber = \`INV-${Date.now().toString().slice(-8)}\`;` |
| `src/hooks/accounting/useAccountingData.ts` | 86 | `invoice_number: \`INV-${Date.now().toString().slice(-8)}\`` |
| `src/components/finance/enhanced/InvoiceCreationWizard.tsx` | 81 | `invoiceNumber: \`INV-${Date.now()}\`` |
| `supabase/functions/convert-quote-to-invoice/index.ts` | 47 | `const invoiceNumber = \`INV-${Date.now()}\`;` |
| `supabase/functions/booking-payment-webhook/index.ts` | 96 | `const invoiceNumber = \`INV-${Date.now().toString().slice(-8)}\`;` |
| `src/modules/internal/finance/components/EnhancedInvoiceManager.tsx` | 301 | `invoice_number: \`INV-${Date.now()}\`` |
| `src/pages/offices/OfficeLeaseFlowPage.tsx` | 189 | `invoice_number: \`LEASE-${Date.now()}\`` |
| `supabase/functions/verify-subscription-payment/index.ts` | 271 | `invoice_number: \`INV-${Date.now()}\`` |
| `supabase/functions/handle-payment-success/index.ts` | 101 | `const invoiceNumber = \`INV-${Date.now().toString().slice(-8)}\`;` |
| `supabase/functions/po-create-invoice/index.ts` | 110 | `Date.now()` as fallback in padStart |

### Only migrated path:
| `supabase/functions/payment-webhook/index.ts` | 209 | `supabase.rpc('generate_invoice_number')` ✅ |

---

## Evidence E2: Hardcoded VAT (grep)

```
rg "0\.075|7\.5" supabase/functions src/services -n | rg -i "tax|vat|invoice"
```

### Production-reachable matches:

| File | Line | Code |
|------|------|------|
| `supabase/functions/handle-payment-success/index.ts` | 99 | `const taxAmount = Math.round(subtotal * 0.075 * 100) / 100;` |
| `supabase/functions/handle-payment-success/index.ts` | 131 | `tax_rate: 7.5` |
| `supabase/functions/outbox-processor/index.ts` | 319 | `const taxAmount = subtotal * 0.075;` |
| `supabase/functions/outbox-processor/index.ts` | 346 | `tax_rate: 7.5` |
| `supabase/functions/booking-payment-webhook/index.ts` | 98 | `const taxAmount = subtotal * 0.075; // 7.5% VAT` |
| `supabase/functions/booking-payment-webhook/index.ts` | 135 | `tax_rate: 7.5` |
| `src/services/invoiceService.ts` | 158 | `const taxAmount = Math.round(taxableAmount * 0.075 * 100) / 100;` |
| `src/services/invoiceService.ts` | 206 | `tax_rate: 7.5` |
| `src/services/billing/VATCalculationService.ts` | 23 | `private static readonly DEFAULT_VAT_RATE = 0.075;` |
| `src/services/admin/adminService.ts` | 167 | `tax_rate: 0.075` |

### Only migrated path:
| `supabase/functions/payment-webhook/index.ts` | 217 | `const vatRate = taxPolicy?.[0]?.vat_rate ?? 0.075;` (fallback after RPC) ✅ |

---

## Evidence E3: Invoice Path Reachability Traces

### Path 11 — `invoiceService.ts` → UnifiedBookingFlow
```
src/services/invoiceService.ts
  → imported by src/components/booking/UnifiedBookingFlow.tsx (line 14: createBookingInvoice)
    → imported by src/pages/website/UnifiedBookingPage.tsx (line 5)
      → registered as route `/book` in App.tsx (line 71, lazy import)
```
**Verdict: PRODUCTION-REACHABLE** ✅

### Path 12 — `useAccountingData.ts` → InvoicesTab
```
src/hooks/accounting/useAccountingData.ts
  → imported by src/pages/app/tools/accounting/tabs/InvoicesTab.tsx (line 34: useCreateInvoice)
    → imported by src/pages/app/tools/AccountingTool.tsx (line 11)
      → registered via appUserRoutes (route `/app/tools/accounting`)
```
**Verdict: PRODUCTION-REACHABLE** ✅

### Path 13 — `EnhancedInvoiceManager` → UnifiedFinanceHQ
```
src/modules/internal/finance/components/EnhancedInvoiceManager.tsx
  → imported by src/modules/internal/finance/components/UnifiedFinanceHQ.tsx (line 25)
    → imported by src/pages/internal/FinanceHQ.tsx (line 20)
      → registered via internalRoutes (route `/internal/finance`)
```
**Verdict: PRODUCTION-REACHABLE** ✅

### Path 14 — `InvoiceCreationWizard` → ModernFinanceDashboard
```
src/components/finance/enhanced/InvoiceCreationWizard.tsx
  → imported by src/components/finance/enhanced/ModernFinanceDashboard.tsx (line 31)
    → imported by src/pages/app/FinancePage.tsx (line 7)
      → registered via appUserRoutes (route `/app/finance`)
```
**Verdict: PRODUCTION-REACHABLE** ✅

### Path 15 — `OfficeLeaseFlowPage`
```
src/pages/offices/OfficeLeaseFlowPage.tsx
  → registered as route `/offices/lease` and `/offices/:slug/:slug/lease` in App.tsx (lines 530-539)
```
**Verdict: PRODUCTION-REACHABLE** ✅

---

## Evidence E4: Deprecated File Reachability

### `BookingServices.ts` (biz_reservations)
```
src/services/booking/BookingServices.ts
  → imported by src/components/booking/UserBookings.tsx (line 8: ReservationsService)
    → UserBookings renders booking list with cancel actions
    → Component is importable from any route
```
**Verdict: REACHABLE** — Active INSERT/UPDATE to `biz_reservations`

### `roomBookingService.ts` (room_bookings)
```
src/services/workspace/booking/roomBookingService.ts
  → imported by:
    - src/pages/app/services/physical-office/components/tabs/bookings/RoomBookingsList.tsx (line 5)
    - src/pages/app/services/physical-office/components/tabs/bookings/BookingDetails.tsx (line 8)
    - src/pages/app/services/physical-office/components/tabs/bookings/BookingCard.tsx (line 9)
    - src/pages/admin/BookingManagement.tsx (line 28)
```
**Verdict: REACHABLE** — Active INSERT/UPDATE to `room_bookings`

### `seatBookingService.ts` (seat_bookings)
```
src/services/workspace/booking/seatBookingService.ts
  → imported by:
    - src/pages/app/services/physical-office/components/tabs/bookings/SeatBookingsList.tsx (line 8)
    - src/pages/admin/BookingManagement.tsx (line 27)
```
**Verdict: REACHABLE** — Active INSERT/UPDATE to `seat_bookings`

---

## Evidence E5: Canonical Path Confirmation

Only ONE invoice creation path is properly migrated:

```
supabase/functions/payment-webhook/index.ts:
  Line 209: const { data: invoiceNumData } = await supabase.rpc('generate_invoice_number');
  Line 210: const invoiceNumber = invoiceNumData || `WC-INV-${new Date().getFullYear()}-FALLBACK`;
  Line 213: const { data: taxPolicy } = await supabase.rpc('get_applicable_tax_policy', {...});
  Line 217: const vatRate = taxPolicy?.[0]?.vat_rate ?? 0.075;
```

This is the ONLY path using DB-issued invoice numbers AND DB-driven tax policy.
