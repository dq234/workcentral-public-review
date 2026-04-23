# Portal Deep Audit — Booking → Billing Validator
**Date**: 2026-02-14

---

## PHASE 0 — SYSTEM MAP

### G0 — Map portal surfaces + routes 🔴

#### Customer Portal (AppPortal.tsx)

| Route | Component | Hook/Service | Purpose |
|---|---|---|---|
| `/app/dashboard` | `MemberDashboard` → `MemberBookingsCard` | `useBookingHistory` → `UnifiedBookingService.getUserBookings` | Upcoming bookings widget |
| `/app/coworking/dashboard` | `CoworkingMemberDashboard` | `useCoworkingAccess` | Coworking access, entitlements, invoices |
| `/app/billing` | `VOBillingPage` | Billing/subscription management | Plan billing |
| `/app/billing/general` | `BillingPage` | General billing | General billing |
| `/book` | `UnifiedBookingFlow` | `ResourceBookingWizard` + payment integration | New booking creation |
| `/app/office` | `PrivateOfficePortalPage` | Office suite management | Private office view |
| `/app/office-suites` | `OfficeCatalogPage` | Office catalog browsing | Suite browsing |

**Missing Customer Portal Surfaces:**
- ❌ No dedicated booking history page (only widget on dashboard)
- ❌ No booking detail view page
- ❌ No invoice list/detail for booking invoices (only coworking invoices in CoworkingMemberDashboard)
- ❌ No receipt/payment history page
- ❌ No cancel/reschedule self-service page

#### Internal Portal

| Route | Component | Hook/Service | Purpose |
|---|---|---|---|
| `/internal/hub-operations/bookings` | `HubOperationsBookingsPage` | Direct `supabase.from('resource_bookings')` | Full booking management |
| `/internal/hub-operations/today` | `HubOperationsTodayPage` | Daily ops view | Today's operations |
| `/internal/hub-operations/dashboard` | `HubOperationsDashboardPage` | Hub overview | Dashboard |
| `/internal/hub-operations/analytics` | `HubOperationsAnalyticsPage` | Analytics | Revenue analytics |
| `/internal/reception/checkin` | Reception check-in | Visitor management | Check-in flow |

**Internal Portal Strengths:**
- ✅ Full booking table with search, filter by date/status/location
- ✅ Confirm/cancel/complete actions with audit trail
- ✅ Calendar view (`StaffOperationsCalendar`)
- ✅ Real-time subscription for live updates
- ✅ Revenue stats per day

**Missing Internal Portal Surfaces:**
- ⚠️ No explicit check-in action (only confirm/complete/cancel)
- ⚠️ No invoice/payment status columns in booking table
- ⚠️ No refund workflow UI

### G0 Verdict: ⚠️ PARTIAL (1)

Internal portal is well-mapped. Customer portal has significant gaps — no dedicated booking history, detail, or invoice pages for resource bookings.

---

## PHASE 1 — CUSTOMER PORTAL: VISIBILITY + WORKFLOWS

### G1 — Customers can see upcoming bookings 🔴

**Component**: `MemberBookingsCard` → `useBookingHistory` → `UnifiedBookingService.getUserBookings(userId)`

**Query path**: `resource_bookings` filtered by `created_by = userId`, ordered by `created_at desc`, limit 50.

**UI**: Dashboard widget shows up to 3 upcoming bookings filtered by `isAfter(bookingDate, now)` with status `pending|confirmed|booked`.

**Includes**: service name, date, time, location, status badge.

**Limitation**: Only a widget (3 items max) on dashboard — no full upcoming bookings page.

### G1 Verdict: ⚠️ PARTIAL (1)

Data is DB-backed and correct, but limited to a 3-item widget. No full-page view.

---

### G2 — Customers can see booking history 🔴

**Component**: `BookingHistoryPanel` uses same `useBookingHistory` hook.

**Data**: All bookings (past + future) from `resource_bookings`. Past filtering happens client-side.

**Shows**: service name, date, time, amount, status, rebook button.

**Limitation**: `BookingHistoryPanel` is rendered inside booking wizard, not as a standalone page. No dedicated `/app/bookings` or `/app/booking-history` route exists.

### G2 Verdict: ⚠️ PARTIAL (1)

History data exists and is DB-backed, but no dedicated history page. Only accessible inside booking wizard.

---

### G3 — Booking detail view shows full commercial truth 🔴

**Finding**: No booking detail page exists in the customer portal. No route like `/app/bookings/:id`.

- ❌ No booking detail view
- ❌ No payment status display
- ❌ No invoice link
- ❌ No add-on line items
- ❌ No cancellation policy

### G3 Verdict: ❌ FAIL (0)

---

### G4 — Customer can see payments (RLS enforced) 🔴

**RLS on `booking_payments`**:
- `Users can view payments for their resource bookings`: `(is_orphan = false) AND EXISTS (SELECT 1 FROM resource_bookings rb WHERE rb.id = booking_payments.booking_id AND rb.created_by = auth.uid())`
- ✅ Properly scoped to customer's own bookings
- ✅ Orphan records excluded

**UI**: No dedicated payment list or payment section in customer portal. Payments are not surfaced anywhere in the customer experience.

**DB State**: `booking_payments` table has 0 rows currently (all payments unpaid).

### G4 Verdict: ❌ FAIL (0)

RLS is correct, but no UI surfaces payments to customers.

---

### G5 — Customer can see invoices and download PDF 🔴

**Coworking invoices**: `CoworkingMemberDashboard` has an "Invoice History" tab using `useCoworkingAccess` → queries `coworking_invoices` table. Shows invoice number, amount, status.

**Booking invoices**: No UI exists. The `InvoicesList` component queries `finance_invoices` (workspace-scoped, staff-facing), NOT `invoices` (booking-linked). No customer-facing invoice page for resource bookings.

**PDF Download**: No download functionality implemented for customers. CoworkingVerifyPage has a "Download Receipt" stub (`toast.info('Download coming soon')`).

**RLS on `invoices`**: `Users can view invoices for their bookings` — properly scoped via `resource_bookings.created_by = auth.uid()`.

**DB State**: 0 invoices in `invoices` table (no paid bookings yet).

### G5 Verdict: ❌ FAIL (0)

Coworking has partial invoice visibility. Resource booking invoices have zero customer-facing UI. No PDF download.

---

### G6 — Customer self-service actions

- ❌ No cancel booking UI in customer portal
- ❌ No reschedule UI
- ❌ No refund request UI
- Backend: `bookingCancellationService.ts` exists and is used by internal portal but not exposed to customers

### G6 Verdict: ❌ FAIL (0)

---

## PHASE 2 — INTERNAL PORTAL: OPS FULFILLMENT + REVENUE AWARENESS

### G7 — Internal schedule view exists 🔴

**Component**: `HubOperationsBookingsPage` at `/internal/hub-operations/bookings`

**Features**:
- ✅ Filter by date: today / tomorrow / week / all
- ✅ Filter by status: all / pending / confirmed / completed / cancelled
- ✅ Filter by service category (used as "location")
- ✅ Search by name, phone, reference
- ✅ Calendar view tab (`StaffOperationsCalendar`)
- ✅ Stats: today's bookings, pending count, today's revenue, total bookings
- ✅ Real-time subscription on `resource_bookings`

**Query**: `resource_bookings` with joined `workspace_resources(name, service_category)`, date-filtered.

### G7 Verdict: ✅ PASS (2)

---

### G8 — Staff can open booking detail with customer context 🔴

**In-table detail**: Booking row shows:
- ✅ Guest name, phone, email
- ✅ Resource name, service category
- ✅ Date, time range, duration
- ✅ Amount
- ✅ Status badge
- ✅ Resend confirmation email action

**Missing**:
- ❌ No dedicated detail page / modal with expanded view
- ❌ No add-ons display
- ❌ No invoice/payment status in the table
- ❌ No booking notes display in table (notes field exists in data but not rendered)

### G8 Verdict: ⚠️ PARTIAL (1)

Core customer context is visible in table rows. No expanded detail view or invoice/payment columns.

---

### G9 — Fulfillment actions are present + auditable 🔴

**Actions available**:
- ✅ Pending → Confirmed (button)
- ✅ Pending → Cancelled (button, uses `cancelResourceBooking` with credit restoration)
- ✅ Confirmed → Completed (button)
- ✅ Resend confirmation email

**Missing actions**:
- ❌ No explicit check-in action
- ❌ No no-show marking (though `no_show` status exists and is handled by lifecycle automation)
- ❌ No refund action in UI

**Audit trail**: `booking_audit_log` is populated by triggers. Evidence: 14+ audit entries found in DB with `event_type: 'updated'`, `actor_type: 'system'`, and old/new value snapshots.

**Mutation path**: Direct `supabase.update` for confirm/complete. Cancellation via `cancelResourceBooking` service.

### G9 Verdict: ⚠️ PARTIAL (1)

Core status transitions work and are audited. Missing check-in and no-show manual actions.

---

### G10 — Internal revenue awareness surfaces 🔴

**Available**:
- ✅ Today's Revenue stat card (sum of `total_amount` for today's bookings)
- ✅ Amount column in booking table

**Missing**:
- ❌ No payment status column (paid/unpaid) in booking table
- ❌ No invoice issued/sent indicator
- ❌ No outstanding payments view
- ❌ No revenue breakdown by service type

### G10 Verdict: ⚠️ PARTIAL (1)

Revenue total exists but no paid/unpaid/invoice visibility in the ops view.

---

## PHASE 3 — SERVICE-TYPE SPECIFIC WORKFLOWS

### G11 — Private offices: tenure + recurring billing 🔴

**Schema**: `resource_bookings` stores `duration_type: 'monthly'`, `start_date`, `end_date` for private offices.

**DB Evidence**: 2 private office bookings found (monthly, ₦550k and ₦500k).

**Portal**: `PrivateOfficePortalPage` exists at `/app/office`. `PrivateOfficeLeasePicker` handles tenure selection (daily/monthly/quarterly/bi-annual/annual).

**Missing**:
- ❌ No renewal reminder surface in customer portal
- ❌ No recurring billing automation visible
- ❌ No tenure period clearly shown in customer's booking view

### G11 Verdict: ⚠️ PARTIAL (1)

Tenure is captured in the booking correctly. No renewal/recurring billing visibility in portals.

---

### G12 — Coworking: membership/pass workflow 🔴

**Schema**: `coworking_access_orders` (order), `coworking_day_pass_entitlements` (day pass), `coworking_entitlements` (membership benefits), `coworking_memberships` (membership).

**Customer Portal**: `CoworkingMemberDashboard` at `/app/coworking/dashboard`:
- ✅ Active access display (membership or pass)
- ✅ Entitlements card (desk access, hours, refreshments, etc.)
- ✅ QR check-in code
- ✅ Invoice history tab
- ✅ Validity dates

**Internal Portal**: No dedicated coworking management view (check-in validation not in hub-ops).

**DB Evidence**: 2 coworking bookings in `resource_bookings` (30d). Coworking access orders exist in `coworking_access_orders`.

### G12 Verdict: ⚠️ PARTIAL (1)

Customer-facing is solid. Internal portal lacks coworking-specific management.

---

## PHASE 4 — BILLING INTEGRITY

### G13 — Payment success updates booking + creates invoice 🔴

**Code verification**: All 3 payment webhooks (`booking-payment-webhook`, `payment-webhook`, `handle-payment-success`) update `resource_bookings.payment_status = 'paid'` and generate invoice in `invoices` table.

**DB Evidence**: 0 paid bookings, 0 invoices. All 15 bookings are `payment_status: 'unpaid'`.

**Pipeline is wired but untested in production.**

### G13 Verdict: ⚠️ PARTIAL (1)

Code paths are correct and idempotent. Zero production evidence of end-to-end execution.

---

### G14 — No "paid without invoice" anomalies 🔴

**SQL Result**: 0 rows where `payment_status='paid' AND invoice IS NULL`.

**This is trivially true because there are 0 paid bookings.**

### G14 Verdict: ✅ PASS (2) (vacuously true)

---

### G15 — Invoice without paid payment anomalies

**SQL Result**: 0 invoices exist at all.

### G15 Verdict: ✅ PASS (2) (vacuously true)

---

## PHASE 5 — SECURITY / RLS

### G16 — RLS hardened for portal tables 🔴

| Table | Customer SELECT | Staff SELECT | Anon | Mutations |
|---|---|---|---|---|
| `resource_bookings` | `created_by = auth.uid()` | workspace-scoped via `workspace_resources.location_id → workspace_members` | INSERT allowed (guest booking) | owner UPDATE, admin ALL |
| `booking_payments` | `rb.created_by = auth.uid()` + `is_orphan = false` | workspace-scoped + `is_orphan = false` | ❌ Denied | Staff ALL (workspace) |
| `invoices` | `rb.created_by = auth.uid()` via booking_id join | workspace-scoped | ❌ Denied | Workspace member ALL |
| `invoice_items` | workspace-scoped (via invoice) | workspace-scoped | ❌ Denied | Workspace member ALL |
| `booking_audit_log` | ❌ No customer SELECT | staff via workspace join | `deny_anon: false` | INSERT denied (append-only trigger) |
| `coworking_access_orders` | `user_id = auth.uid()` | — | ❌ Denied | Owner insert/update(draft) |
| `coworking_day_pass_entitlements` | `user_id = auth.uid()` | workspace-scoped | ❌ Denied | Service insert/update |

**Issues**:
- ⚠️ `booking_audit_log` has no customer SELECT — customers cannot see their own audit trail (acceptable for ops-only table)
- ⚠️ `invoice_items` customer access is indirect via workspace membership, not direct via booking ownership

### G16 Verdict: ⚠️ PARTIAL (1)

Core tables are well-protected. Minor gap: `invoice_items` customer access requires workspace membership rather than booking ownership (may block non-member guests).

---

## PHASE 6 — PORTAL UX QUALITY

### G17 — Customer portal trust signals

- ✅ Status badges (pending/confirmed) on dashboard widget
- ❌ No invoice download
- ❌ No email receipt confirmation visible
- ❌ No cancellation policy display
- ⚠️ Coworking dashboard has good trust signals (entitlements, QR, invoices)

### G17 Verdict: ⚠️ PARTIAL (1)

---

### G18 — Internal portal ops readiness signals

- ✅ Day view with date filters
- ✅ Pending action count
- ✅ Revenue stat
- ❌ No unpaid booking warnings
- ❌ No no-show flagging button (automated only)

### G18 Verdict: ⚠️ PARTIAL (1)
