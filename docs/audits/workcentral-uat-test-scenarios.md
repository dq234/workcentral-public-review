# WorkCentral UAT — Route-by-Route Test Scenarios

> **Version**: 1.0 | **Date**: 2026-03-09  
> **Ref**: `docs/audits/workcentral-module-readiness-matrix.md`  
> **Executor**: QA staff / product owner  
> **Environment**: Preview (`id-preview--e2d93e7a`) or staging

---

## How to Use This Document

1. Each scenario has a **unique ID** (e.g. `UAT-B01`) referenced in the Pass/Fail Matrix and Blocker Register.
2. **Preconditions** describe the required user role and state before testing.
3. **Steps** are numbered and imperative — follow exactly.
4. **Expected Result** is the acceptance criterion. Any deviation = FAIL.
5. Record results in `docs/audits/workcentral-uat-pass-fail-matrix.md`.

---

## 1. Authentication & RBAC

### UAT-A01: Unauthenticated redirect to /auth
- **Route**: Any `/app/*` or `/internal/*` route
- **Precondition**: Logged out
- **Steps**: Navigate to `/app/dashboard`
- **Expected**: Redirect to `/auth`. No flash of protected content.

### UAT-A02: Trial user cannot access internal portal
- **Route**: `/internal/*`
- **Precondition**: Logged in as `trial` role
- **Steps**: Navigate to `/internal/dashboard`
- **Expected**: Redirect to `/app/dashboard`. Console logs "Access denied".

### UAT-A03: Member can access internal portal
- **Route**: `/internal/dashboard`
- **Precondition**: Logged in as `member` role or higher
- **Steps**: Navigate to `/internal/dashboard`
- **Expected**: Internal dashboard renders. No access denied.

### UAT-A04: Super admin can access all portals
- **Route**: `/internal/*`, `/app/*`, `/super-admin/*`
- **Precondition**: Logged in as `super_admin`
- **Steps**: Navigate to each portal root
- **Expected**: All three portals render without redirect.

### UAT-A05: Role escalation prevention
- **Route**: `/super-admin/*`
- **Precondition**: Logged in as `admin` (not super_admin)
- **Steps**: Navigate to `/super-admin/dashboard`
- **Expected**: Access denied. No super-admin controls visible.

---

## 2. Workspace Services & Bookings

### UAT-B01: Room booking creation (client)
- **Route**: `/app/services/room-booking`
- **Precondition**: Logged in as any authenticated user
- **Steps**:
  1. Select a room and time slot
  2. Confirm booking
  3. Check booking appears in "My Bookings"
- **Expected**: Booking created. Appears in list without refresh.
- **Realtime check**: Open `/internal/hub-operations` in second tab — booking should appear within 3s.

### UAT-B02: Booking cancellation (client)
- **Route**: `/app/bookings`
- **Precondition**: Has an active booking
- **Steps**:
  1. Click cancel on an upcoming booking
  2. Confirm cancellation
- **Expected**: Status changes to "cancelled". Audit log entry created.

### UAT-B03: Ops dashboard booking visibility
- **Route**: `/internal/hub-operations/bookings`
- **Precondition**: Logged in as ops staff (`member`+)
- **Steps**: View today's bookings list
- **Expected**: All workspace bookings visible, scoped to active workspace.

### UAT-B04: Coworking booking flow
- **Route**: `/app/services/coworking`
- **Precondition**: Authenticated user with active subscription
- **Steps**:
  1. Select date and coworking area
  2. Confirm booking
- **Expected**: Booking confirmed. Appears in client and ops dashboards.

---

## 3. Finance & Billing

### UAT-F01: Canonical invoice ledger (internal)
- **Route**: `/internal/finance`
- **Precondition**: Logged in as finance staff
- **Steps**: Open UnifiedFinanceHQ
- **Expected**: CanonicalInvoiceLedger shows invoices from all sources (booking, SaaS, VO) with correct source badges.

### UAT-F02: Invoice generation from booking
- **Route**: `/internal/finance` or booking confirmation
- **Precondition**: A completed booking exists without an invoice
- **Steps**: Generate invoice for the booking
- **Expected**: Invoice created via `canonicalInvoiceAdapter`. Appears in canonical ledger.

### UAT-F03: Client invoice view
- **Route**: `/app/finance`
- **Precondition**: Logged in as client with invoices
- **Steps**: View finance page
- **Expected**: Only own invoices visible. No other client data exposed.

### UAT-F04: Payment realtime sync
- **Route**: `/internal/finance` + `/app/finance` (two tabs)
- **Precondition**: Pending invoice exists
- **Steps**: Mark invoice as paid in internal portal
- **Expected**: Client portal updates within 3s without manual refresh.

### UAT-F05: Invoice summary RPC accuracy
- **Route**: `/internal/finance`
- **Precondition**: Multiple invoice types exist
- **Steps**: Check summary cards (total revenue, outstanding, by status)
- **Expected**: Numbers match sum of all visible invoices.

---

## 4. Kiosk & Reception

### UAT-K01: Kiosk home — 4 lanes render
- **Route**: `/kiosk`
- **Precondition**: None (anonymous)
- **Steps**: Navigate to `/kiosk`
- **Expected**: 4-lane selector visible (Returning, Visiting, Member, First Time). No admin metadata.

### UAT-K02: First-time visitor check-in
- **Route**: `/kiosk/visitor`
- **Precondition**: Anonymous
- **Steps**:
  1. Fill name, email, purpose
  2. Select host from masked selector (shows "John S." not full name)
  3. Submit
- **Expected**: Success screen. Visit recorded in `canonical_visitor_visits`.

### UAT-K03: No admin leakage on kiosk
- **Route**: `/kiosk/*`
- **Precondition**: Anonymous
- **Steps**: Inspect all kiosk screens. Check network tab for any profile/role data.
- **Expected**: Zero exposure of staff roles, full emails, or internal IDs. Hosts show masked names only.

### UAT-K04: Returning visitor recognition
- **Route**: `/kiosk`
- **Precondition**: Visitor has checked in before
- **Steps**: Select "Returning Visitor", enter email
- **Expected**: Pre-filled data with masked email confirmation. 1-tap check-in.

### UAT-K05: Reception staff dashboard updates
- **Route**: `/internal/hub-operations/reception`
- **Precondition**: Logged in as ops staff
- **Steps**: Have someone check in via kiosk
- **Expected**: New visitor appears in reception dashboard within 3s (realtime).

### UAT-K06: Mobile/tablet kiosk layout
- **Route**: `/kiosk`
- **Precondition**: Device or viewport ≤768px
- **Steps**: Navigate through all kiosk flows
- **Expected**: Touch-friendly, no horizontal scroll, buttons are ≥44px tap targets.

---

## 5. CRM & Sales

### UAT-S01: Unified customer manager
- **Route**: `/internal/sales`
- **Precondition**: Logged in as sales staff
- **Steps**: Open UnifiedSalesHQ → Customer Manager tab
- **Expected**: All customers from unified data source. No duplicate entries from legacy CRM.

### UAT-S02: Sales pipeline board
- **Route**: `/internal/sales/pipeline`
- **Precondition**: Active deals exist
- **Steps**: View pipeline, drag deal between stages
- **Expected**: Stage update persists. Pipeline values recalculate.

### UAT-S03: Lead scoring display
- **Route**: `/internal/sales`
- **Precondition**: Leads exist in system
- **Steps**: View lead scoring panel
- **Expected**: AI scores displayed with confidence levels. Hot/warm/cold indicators.

### UAT-S04: Sales analytics dashboard
- **Route**: `/internal/sales`
- **Precondition**: Historical deal data exists
- **Steps**: Open UnifiedAnalyticsDashboard
- **Expected**: Charts render with real data. Filters work.

---

## 6. HR / ATS / Recruitment

### UAT-H01: Employee directory
- **Route**: `/internal/hr/employees`
- **Precondition**: Logged in as HR staff
- **Steps**: View employee list
- **Expected**: Workspace-scoped employee records. Status indicators visible.

### UAT-H02: Recruitment Kanban
- **Route**: `/internal/recruitment`
- **Precondition**: Active job postings with candidates
- **Steps**: View Kanban board, move candidate between stages
- **Expected**: Stage transition saved. Interview scheduler accessible.

### UAT-H03: Public career page
- **Route**: `/careers` (public)
- **Precondition**: Published job postings exist
- **Steps**: View career page as anonymous user
- **Expected**: Only published jobs visible. No internal candidate data exposed.

---

## 7. Support / Helpdesk

### UAT-T01: Ticket creation (client)
- **Route**: `/app/support`
- **Precondition**: Authenticated user
- **Steps**: Create a new support ticket with subject and description
- **Expected**: Ticket created with "open" status. Confirmation shown.

### UAT-T02: Ticket management (staff)
- **Route**: `/internal/support`
- **Precondition**: Logged in as support staff
- **Steps**: View ticket queue, update status to "pending"
- **Expected**: Status change persists. Client can see updated status.

---

## 8. AI & Automation

### UAT-AI01: AI sales intelligence
- **Route**: `/internal/sales`
- **Precondition**: Logged in as sales staff with deal data
- **Steps**: Open AI Intelligence Dashboard
- **Expected**: Insights render. No hallucinated data. Confidence scores shown.

### UAT-AI02: AI memory scoping
- **Route**: Any AI-powered surface
- **Precondition**: Two different users
- **Steps**: User A creates AI interaction. User B checks AI memories.
- **Expected**: User B cannot see User A's AI memories. User-scoped isolation confirmed.

---

## 9. Settings & Workspace

### UAT-W01: Workspace switching
- **Route**: `/internal/*` or `/app/*`
- **Precondition**: User belongs to 2+ workspaces
- **Steps**: Switch workspace via selector
- **Expected**: All data refreshes to new workspace context. No stale data.

### UAT-W02: Profile update
- **Route**: `/app/settings/profile`
- **Precondition**: Authenticated
- **Steps**: Update display name, save
- **Expected**: Name updates across all surfaces without re-login.

---

## 10. Cross-Portal Realtime (Phase 7 Validation)

### UAT-RT01: Booking → multi-portal sync
- **Route**: `/app/services` + `/internal/hub-operations` (two tabs)
- **Steps**: Create booking in client tab
- **Expected**: Ops tab updates within 3s. Toast notification in internal portal.

### UAT-RT02: Payment → finance sync
- **Route**: `/internal/finance` (two tabs, or internal + client)
- **Steps**: Record payment in one tab
- **Expected**: Other tab reflects payment without refresh.

### UAT-RT03: Visitor check-in → reception sync
- **Route**: `/kiosk/visitor` + `/internal/hub-operations/reception`
- **Steps**: Complete visitor check-in on kiosk
- **Expected**: Reception dashboard shows new visitor within 3s.

---

## 11. Learning / LMS

### UAT-L01: Course enrollment
- **Route**: `/app/learning`
- **Precondition**: Published courses exist
- **Steps**: Enroll in a course, start first lesson
- **Expected**: Enrollment tracked. Progress saved.

### UAT-L02: Assessment completion
- **Route**: `/app/learning/course/{id}/assessment`
- **Precondition**: Enrolled in course with assessment
- **Steps**: Complete assessment, submit answers
- **Expected**: Score calculated. Pass/fail result shown. Attempt logged.

---

## 12. Governance

### UAT-G01: Approval workflow trigger
- **Route**: `/internal/governance`
- **Precondition**: Active approval workflow configured
- **Steps**: Trigger an action that requires approval
- **Expected**: Approval request created. Designated approver notified.

### UAT-G02: Audit log integrity
- **Route**: `/internal/governance/audit`
- **Precondition**: Recent actions performed
- **Steps**: View audit log
- **Expected**: All sensitive actions logged with user, timestamp, and action type.
