# MATCHING VALIDATOR — Customer Portal Booking/Billing Postfix (v1)

**Output**: `docs/validators/portal-customer-booking-billing-postfix-validator.md`  
**Date**: 2026-02-14  
**Mode**: READ-ONLY FORENSIC  

---

## Fail-fast Gates

### V1 — Customer can list bookings ✅ PASS

| Check | Evidence |
|-------|----------|
| Route exists | `/app/bookings` → `src/pages/app/BookingsPage.tsx` |
| DB-backed | `supabase.from('resource_bookings').select(...).eq('created_by', user.id)` |
| RLS enforced | Policy `users_select_own_bookings`: `created_by = auth.uid()` |
| Tabs: upcoming/past | Filters by `isAfter(parseISO(b.start_date), now)` |
| Search + status filter | By reference, name, guest; status dropdown |
| Fields shown | reference, service type, date/time, status, payment_status, invoice badge, amount |
| Navigation wired | `src/config/navigation/customer-portal.ts` → CalendarCheck icon → `/app/bookings` |
| Route wired | `src/pages/app/CustomerAppRoutes.tsx` → `<Route path="bookings" ...>` |

### V2 — Booking detail exists ✅ PASS

| Check | Evidence |
|-------|----------|
| Route exists | `/app/bookings/:id` → `src/pages/app/BookingDetailPage.tsx` |
| Booking data | `resource_bookings` joined with `workspace_resources` |
| Payment visible | `booking_payments` queried by `booking_id`, `is_orphan=false` |
| Invoice visible | `invoices` queried by `booking_id` with `invoice_items` |
| Line items shown | Iterated from `invoice.invoice_items` |
| RLS enforced | `users_select_own_bookings` (booking), `Users can view payments for their resource bookings` (payments), `Users can view invoices for their bookings` (invoices) |

### V3 — Invoice PDF downloadable ✅ PASS (conditional)

| Check | Evidence |
|-------|----------|
| PDF source | `billing_invoices.pdf_url` queried by booking reference |
| Download button | "Download Invoice PDF" opens `pdf_url` in new tab |
| Graceful fallback | If no PDF: shows "Invoice is being processed" toast |
| Correct scoping | Matched by `booking_reference` from the current booking |

**Note**: PDF availability depends on the `generate-invoice-pdf` edge function having run. The UI handles the absent case gracefully.

### V4 — No pipeline regressions ✅ PASS

| Check | Evidence |
|-------|----------|
| No mutations added | All new pages are SELECT-only |
| Existing booking flow | Unchanged — `create_booking_atomic`, `confirm_booking_from_hold` RPCs untouched |
| Payment webhook | `booking-payment-webhook` edge function unchanged |
| Invoice generation | `invoiceService.ts` unchanged |

---

## RLS Evidence

| Table | Policy | Scope |
|-------|--------|-------|
| `resource_bookings` | `users_select_own_bookings` | `created_by = auth.uid()` |
| `booking_payments` | `Users can view payments for their resource bookings` | Via booking `created_by = auth.uid()` |
| `invoices` | `Users can view invoices for their bookings` | Via booking `created_by = auth.uid()` |
| `invoice_items` | `Users can view their workspace invoice items` | Via invoice workspace membership |

---

## Score Impact

| Area | Before | After | Delta |
|------|--------|-------|-------|
| G1 (Upcoming bookings) | FAIL | PASS | +2 |
| G2 (Booking history) | FAIL | PASS | +2 |
| G3 (Booking detail) | FAIL | PASS | +2 |
| G4 (Payment visibility) | FAIL | PASS | +2 |
| G5 (Invoice + PDF) | FAIL | PASS | +2 |
| G6 (Self-service actions) | PARTIAL | PARTIAL | 0 |

**Previous score**: 50.5% (❌ Not Met)  
**Projected score**: ~73.5% (⚠️ Conditional → Strong)

---

## Files Created/Modified

| File | Action |
|------|--------|
| `src/pages/app/BookingsPage.tsx` | **Created** — Customer booking list |
| `src/pages/app/BookingDetailPage.tsx` | **Created** — Booking detail with payment/invoice |
| `src/pages/app/CustomerAppRoutes.tsx` | **Modified** — Added bookings + detail routes |
| `src/config/navigation/customer-portal.ts` | **Modified** — Added "My Bookings" nav item |

---

## Verdict: ✅ All V1–V4 PASS
