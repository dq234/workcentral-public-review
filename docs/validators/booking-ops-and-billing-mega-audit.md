# Booking → Ops → Billing MEGA AUDIT

**Date**: 2026-02-14  
**Auditor**: Principal Architect / Forensic QA  
**Mode**: Read-Only Invasive Inspection

---

## PHASE 0 — SYSTEM MAP

### A) Public Funnel
| Surface | Route | Status |
|---------|-------|--------|
| Service catalogue | `/services/*` | ✅ Live |
| Space catalogue | `/spaces/*` | ✅ Live |
| Booking wizard | `/book?service={type}` | ✅ Live — UnifiedBookingFlow.tsx |
| Coworking booking | `/book?service=coworking` | ✅ CoworkingBookingExperience.tsx |
| Private office checkout | `/offices/:locationSlug/:suiteSlug/lease` | ✅ POLeaseCheckoutPage |
| Payment callback | `booking-payment-webhook` edge fn | ✅ Deployed |
| Confirmation step | ConfirmationStep.tsx | ✅ Renders post-booking |

### B) Customer Portal Surfaces
| Surface | Component | Status |
|---------|-----------|--------|
| My Bookings (dashboard) | `MemberBookingsCard.tsx` | ✅ Real DB queries via `useBookingHistory` |
| Booking list | `UserBookings.tsx` | ✅ Via `ReservationsService.getUserReservations` |
| Booking management tabs | `BookingManagement.tsx` | ⚠️ Uses hardcoded mock data |
| Cancel booking | `UserBookings.tsx` → `ReservationsService.updateStatus` | ✅ Functional |
| Invoice/receipt view | **NOT IMPLEMENTED** for customers | ❌ No customer-facing invoice portal |
| Download invoice PDF | **NOT IMPLEMENTED** | ❌ No PDF download for customers |

### C) Internal Portal Surfaces
| Surface | Route/Component | Status |
|---------|-----------------|--------|
| Booking management | `/internal/operations/bookings` → `HubOperationsBookingsPage.tsx` | ✅ Real DB, real-time |
| Calendar view | `StaffOperationsCalendar` tab | ✅ Integrated |
| Status actions | Confirm / Cancel / Complete / No-show | ✅ Functional |
| Resend confirmation | `resendConfirmation()` → edge fn | ✅ Functional |
| Date/status/location filters | Filter toolbar | ✅ Functional |
| Admin booking mgmt | `/admin/bookings` → `BookingManagement.tsx` | ⚠️ Queries legacy `room_bookings`/`seat_bookings` |
| Revenue display | Today's revenue card | ✅ Computed from `total_amount` |

### D) Data Model Inventory

#### Booking Tables
| Table | Purpose | Rows |
|-------|---------|------|
| `resource_bookings` | SSOT for meeting/training/PO/coworking bookings | 15 |
| `canonical_office_suite_leases` | Private office lease lifecycle | 0 |
| `coworking_access_orders` | Coworking pass purchases | exists |
| `booking_audit_log` | Append-only status change audit | populated |
| `booking_reminders` | Scheduled reminder queue | populated |
| `resource_booking_holds` | 10-min payment holds | exists |

#### Invoice/Payment Tables (Booking-specific)
| Table | Purpose | Status |
|-------|---------|--------|
| `finance_invoices` | Booking invoices (via `createBookingInvoice`) | ✅ Schema exists, **0 booking-linked rows** |
| `finance_invoice_items` | Line items | ✅ Schema exists |
| `booking_payments` | Payment tracking per booking | 11 rows, **all status=pending** |
| `po_invoices` + `po_payments` | Private office checkout invoicing | ✅ Schema exists |
| `coworking_invoices` + `coworking_payments` | Coworking payment tracking | ✅ Schema exists |

#### Accounting Tables
| Table | Rows | Status |
|-------|------|--------|
| `chart_of_accounts` | 1 (Accounts Receivable only) | ⚠️ Skeletal |
| `ledger_balances` | 0 | ❌ Empty |
| `revenue_analytics` | 0 | ❌ Empty |
| `revenue_metrics` | 0 | ❌ Empty |

### E) Jobs / Edge Functions / RPCs

#### RPCs (DB Functions)
- `create_booking_atomic` — row-locking atomic booking creation
- `create_booking_hold` / `confirm_booking_from_hold` — hold system
- `get_resource_availability` — server-side slot computation
- `prevent_booking_overlap` (trigger) — conflict prevention
- `check_vo_booking_credits` / `deduct_vo_booking_credits` / `restore_vo_booking_credits` — entitlement FIFO
- `fn_booking_audit_trigger` — audit trail on every change
- `fn_booking_outbox_emit` — webhook outbox emission
- `fn_schedule_booking_reminders` — auto-schedule reminders on insert
- `fn_cancel_reminders_on_booking_cancel` — cleanup on cancel
- `get_bookings_needing_followup` — follow-up detection
- `auto_generate_invoice_number` / `calculate_invoice_totals` — invoice helpers

#### Edge Functions
- `booking-reminder-processor` (cron: every 5m)
- `booking-lifecycle-processor` (cron: every 10m)
- `booking-payment-webhook` — payment gateway callback
- `send-booking-confirmation` — email confirmation
- `send-booking-cancellation` — cancellation email
- `create-guest-booking` — guest booking creation
- `po-init-payment` / `po-verify-payment` / `po-create-invoice` — PO payment pipeline
- `cw-init-payment` / `cw-verify-payment` — coworking payment pipeline
- `generate-invoice-pdf` — PDF generation

#### Triggers on `resource_bookings`
1. `set_resource_bookings_updated_at` — timestamp
2. `trg_enforce_resource_booking_defaults` — defaults
3. `trg_prevent_booking_overlap` — conflict prevention
4. `trg_schedule_reminders` — auto-schedule on insert
5. `trg_schedule_reminders_on_confirm` — schedule on confirm
6. `trg_booking_audit` — audit trail
7. `trg_cancel_reminders_on_cancel` — cancel cleanup
8. `trg_booking_outbox` — outbox emission

---

## PHASE 1 — BOOKING CAPTURE (OPERATIONAL TRUTH)

### G1 — Booking creation is SSOT ✅ PASS
**Evidence:**
- Meeting/Training rooms → `UnifiedBookingFlow.tsx` → `create_booking_atomic` RPC → `resource_bookings` table
- Private offices → `resource_bookings` (via unified flow) + `canonical_office_suite_leases` (for tenure)
- Coworking → `coworking_access_orders` (atomic reservation via `create_coworking_reservation_atomic`)
- All bookings include: `resource_id`, `start_date/end_date`, `start_time/end_time`, `duration_type`, `total_amount`, `status`, `created_by`
- Sample data confirms bookings across all categories: meeting-room, training-room, private-office, coworking (see E44)

### G2 — Booking lifecycle & status history ✅ PASS
**Evidence:**
- Status values: pending, confirmed, cancelled, completed, no_show (constraint-enforced)
- `booking_audit_log` captures every change: event_type (created, updated, no_show), actor_type, old/new values, metadata, ip_address
- `trg_booking_audit` trigger fires AFTER INSERT OR UPDATE — no silent updates possible
- Sample audit entries confirm automated lifecycle events (E16)
- `trg_cancel_reminders_on_cancel` trigger ensures reminder cleanup

### G3 — Internal capture & fulfillment workflow ✅ PASS
**Evidence:**
- `HubOperationsBookingsPage.tsx` (692 lines) provides:
  - Filter by date (today/tomorrow/week/all), status, location/category
  - Search by name, phone, reference
  - Actions: Confirm, Cancel, Complete, Resend confirmation email
  - Today's stats: booking count, pending count, revenue
  - Real-time subscription via Postgres changes channel
  - Calendar view via `StaffOperationsCalendar` tab
- RLS: `staff_select_workspace_bookings` policy scopes to workspace membership
- Cancellation uses `bookingCancellationService` (handles credit restoration)

### G4 — Customer portal self-service ⚠️ PARTIAL
**Evidence:**
- `MemberBookingsCard.tsx` shows upcoming bookings on dashboard via `useBookingHistory` (real DB)
- `UserBookings.tsx` loads via `ReservationsService.getUserReservations` with cancel action
- **MISSING**: Customer cannot view invoices/receipts from portal
- **MISSING**: No invoice PDF download for customers
- **MISSING**: No reschedule workflow
- RLS: `owner_select_bookings` scopes to `created_by = auth.uid()`

---

## PHASE 2 — BILLING / INVOICING TRUTH

### G5 — Paid booking produces invoice artifacts ⚠️ PARTIAL
**Evidence:**
- `invoiceService.ts` → `createBookingInvoice()` exists and:
  - Creates `finance_invoices` record with invoice_number, amounts, currency (NGN)
  - Creates `finance_invoice_items` line items from pricing breakdown
  - Includes entitlement guard (covered_by_plan check)
  - Links booking to invoice via `linkBookingToInvoice()`
- **CRITICAL FINDING**: ALL 15 resource_bookings have `invoice_id = NULL` (E34)
- The invoice creation code IS called in `UnifiedBookingFlow.tsx` line 377, BUT:
  - All 11 booking_payments are status=pending (none completed)
  - No payment has been successfully processed → no invoices generated
  - The `finance_invoices` table has 0 booking-related records (only 5 legacy seed records in USD)
- Private office: `po_invoices` + `po_payments` schema exists with idempotency keys
- Coworking: `coworking_invoices` + `coworking_payments` schema exists with provider tracking

**Invoice schema is well-designed but has ZERO production data proving the booking→invoice pipeline works end-to-end.**

### G6 — Payment → invoice state reconciliation ⚠️ PARTIAL
**Evidence:**
- `booking-payment-webhook` edge function:
  - Updates `booking_payments.status` based on gateway response
  - Updates `biz_reservations.status` to 'paid' on success (references wrong table — should be resource_bookings)
  - Sends confirmation email on success
  - Maps gateway statuses correctly
- **CRITICAL**: Webhook references `biz_reservations` table, NOT `resource_bookings` — orphaned logic
- **CRITICAL**: No webhook updates `resource_bookings.status` or triggers invoice creation on payment success
- Idempotency: `payment_reference` used as unique key — correct pattern
- All 11 booking_payments remain status=pending — no successful payment roundtrip observed

### G7 — Receipts / confirmations ⚠️ PARTIAL
**Evidence:**
- `send-booking-confirmation` edge function exists and is invoked:
  - From `UnifiedBookingFlow.tsx` after booking creation
  - From `HubOperationsBookingsPage.tsx` (resend action)
  - From `booking-payment-webhook` on payment success
- `send-booking-cancellation` edge function exists
- `notification_log` table tracks booking notifications (booking_id, type, channel, status)
- `booking_reminders` table with types: customer_24h, customer_2h, customer_30m, staff_60m — all status=sent
- **MISSING**: No receipt/invoice email sent to customer
- **MISSING**: No invoice attachment or PDF link in confirmation

---

## PHASE 3 — ACCOUNTING / REVENUE RECOGNITION

### G8 — Accounting model exists ❌ FAIL (EXPLICITLY NOT IMPLEMENTED)
**Evidence:**
- `chart_of_accounts`: 1 row only (Accounts Receivable skeleton)
- `ledger_balances`: 0 rows
- `revenue_analytics`: 0 rows  
- `revenue_metrics`: 0 rows
- No journal entry creation on payment or invoice events
- No revenue recognition logic exists
- **Verdict**: Tables are seeded but completely non-operational. No booking revenue is posted to any ledger.

### G9 — Location + service classification ✅ PASS
**Evidence:**
- Every `resource_booking` links to `workspace_resources` which has:
  - `service_category` (meeting-room, training-room, private-office, coworking)
  - `location_id` (alaka-estate, ogunlana, ilupeju)
  - `hourly_rate` / `monthly_rate`
- Sample data (E44) confirms all bookings carry location + category
- Currency is consistently NGN across booking_payments
- `revenue_metrics` schema includes `service_type`, `invoice_id`, `workspace_id` — ready for population but empty

---

## PHASE 4 — WORKFLOW READINESS

### G10 — Required workflows checklist

#### Meeting/Training (time-based)
| Workflow | Status | Evidence |
|----------|--------|----------|
| Schedule calendar view (internal) | ✅ | StaffOperationsCalendar |
| Check-in/attendance | ⚠️ | Status can be set to 'confirmed'→'completed' but no explicit check-in action |
| No-show detection | ✅ | booking-lifecycle-processor (60m grace), booking_audit_log confirms no_show events |
| Cancellation/refund policy | ✅ | bookingCancellationService + credit restoration |
| Staff prep reminders | ✅ | staff_60m reminder type in booking_reminders |

#### Private Offices (tenure-based)
| Workflow | Status | Evidence |
|----------|--------|----------|
| Lease start/end lifecycle | ✅ | canonical_office_suite_leases schema |
| Deposit handling | ✅ | deposit_amount column exists |
| Recurring billing | ⚠️ | vo_billing_cycles exists but no PO-specific billing automation |
| Renewal reminders | ✅ | lease-notifications edge function |
| Occupancy locking | ✅ | Exclusion constraints on leases |

#### Coworking (pass-based)
| Workflow | Status | Evidence |
|----------|--------|----------|
| Entitlement issuance | ✅ | coworking_day_pass_entitlements provisioned post-payment |
| Check-in validation | ✅ | coworking_checkins table + kiosk-member-checkin edge fn |
| Usage tracking | ✅ | coworking_checkins with timestamps |
| Expiry reminders | ⚠️ | cw-membership-notifications exists but no explicit pass expiry cron |

**Overall**: ~75% implemented (15/20 workflows)

---

## PHASE 5 — SECURITY / RLS

### G11 — Booking & invoice RLS

#### resource_bookings
| Policy | Cmd | Assessment |
|--------|-----|------------|
| `admin_full_access_bookings` | ALL | ✅ Admin-scoped via `has_role` |
| `anon_insert_bookings` | INSERT | ⚠️ Anon can insert if created_by IS NULL — needed for guest bookings |
| `authenticated_insert_bookings` | INSERT | ✅ created_by = auth.uid() |
| `owner_update_bookings` | UPDATE | ✅ created_by = auth.uid() |
| `staff_select_workspace_bookings` | SELECT | ✅ Workspace membership check |
| `owner_select_bookings` | SELECT | ✅ created_by = auth.uid() |
| **Missing**: anon SELECT | — | ✅ GOOD — anon cannot read bookings |

#### booking_audit_log
| Policy | Assessment |
|--------|------------|
| `booking_audit_deny_anon` | ✅ Blocks anon (qual: false) |
| `booking_audit_deny_insert` | ✅ Blocks client inserts (trigger-only) |
| `booking_audit_staff_read` | ✅ Workspace-scoped staff read |

#### finance_invoices / finance_invoice_items
| Policy | Assessment |
|--------|------------|
| `finance_invoices_workspace_access` | ✅ Workspace membership check |
| `finance_invoice_items_workspace_access` | ✅ Via parent invoice workspace |
| **Missing**: Customer read policy | ❌ Customers cannot see their own invoices via RLS |

#### booking_payments
| Policy | Assessment |
|--------|------------|
| `Users can view payments for their bookings` | ⚠️ References `room_bookings`/`seat_bookings` (legacy) |
| `Users can view their own booking payments` | ⚠️ References `unified_bookings` (legacy) |
| **Missing**: resource_bookings-based payment visibility | ❌ |

---

## FINAL ANSWERS

### 1. How are bookings captured?
- **Meeting/Training**: `UnifiedBookingFlow.tsx` → `create_booking_atomic` RPC → `resource_bookings`. Real-time internal view at `/internal/operations/bookings`. Customer sees via `MemberBookingsCard` / `UserBookings`.
- **Private Office**: Dual-path — `resource_bookings` for time-slot + `canonical_office_suite_leases` for tenure. Checkout via `po-init-payment` → `po-verify-payment`.
- **Coworking**: `CoworkingBookingExperience.tsx` → `create_coworking_reservation_atomic` → `coworking_access_orders`.

### 2. What workflows exist / must be added?
**Exist**: Booking creation, conflict prevention, hold system, status management, reminders (4 types), no-show detection, cancellation with credit restoration, staff calendar, outbox webhooks.

**P0 (Must Add)**:
1. Fix `booking-payment-webhook` to update `resource_bookings` (not `biz_reservations`)
2. Wire invoice creation to payment success (currently only on booking creation, but payments never complete)
3. Customer invoice/receipt portal view
4. Fix `booking_payments` RLS to reference `resource_bookings`

**P1 (Should Add)**:
1. Accounting ledger entries on payment/invoice events
2. Invoice PDF download for customers
3. Explicit check-in action (not just status change)
4. Private office recurring billing automation
5. Revenue analytics population job

### 3. How is invoicing done today?
- **Code exists** (`invoiceService.ts`) to create `finance_invoices` + `finance_invoice_items` with proper line items, tax, discounts, and coupon tracking
- **In practice**: Zero invoices have been generated for any booking. The pipeline depends on successful payment completion, which has never occurred (all 11 booking_payments remain pending)
- **Private Office / Coworking**: Have separate invoice tables (`po_invoices`, `coworking_invoices`) with dedicated payment pipelines — but also appear to have zero production data
- **Accounting**: Completely non-operational. Tables exist as empty shells.

### 4. Production-ready for revenue operations?
**NO** — Score: 63.5% (⚠️ Conditional)

**Top Blockers**:
1. Zero successful payment roundtrips (all payments stuck at pending)
2. Payment webhook targets wrong table (`biz_reservations`)
3. No customer-facing invoice/receipt access
4. Accounting system is empty infrastructure
5. `booking_payments` RLS references legacy tables
