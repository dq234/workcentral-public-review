# Portal Deep Audit — Evidence Document
**Date**: 2026-02-14

---

## SQL Evidence

### Bookings by Type (30d)

```sql
select wr.service_category, count(*)
from resource_bookings rb
join workspace_resources wr on wr.id = rb.resource_id
where rb.created_at > now() - interval '30 days'
group by wr.service_category;
```

**Result**:
| service_category | count |
|---|---|
| coworking | 2 |
| meeting-room | 2 |
| private-office | 2 |
| training-room | 1 |

---

### Paid Without Invoice (Anomaly Check)

```sql
select rb.id, wr.service_category, rb.created_at
from resource_bookings rb
join workspace_resources wr on wr.id = rb.resource_id
left join invoices i on i.booking_id = rb.id
where rb.payment_status='paid' and i.id is null
order by rb.created_at desc limit 50;
```

**Result**: **0 rows** — No anomalies (vacuously true: 0 paid bookings exist).

---

### All Bookings Status Summary

```sql
select id, status, start_date, end_date, duration_type, payment_status, total_amount
from resource_bookings order by created_at desc limit 20;
```

**Result**: 15 bookings total.
- 14 × `status: pending`, `payment_status: unpaid`
- 1 × `status: no_show`, `payment_status: unpaid`
- Duration types: 12 hourly, 3 monthly
- Amounts range: ₦1,000 — ₦730,000

---

### Invoices Table

```sql
select id, invoice_number, booking_id, status, total_amount from invoices order by created_at desc limit 20;
```

**Result**: **0 rows** — No invoices generated yet.

---

### Booking Payments Table

```sql
select column_name, data_type from information_schema.columns where table_name='booking_payments';
```

**Columns**: id, booking_id, amount, status, payment_method, payment_reference, gateway_reference, currency, is_orphan, is_test, metadata, created_at, updated_at.

**Data**: Query returned error on `provider` column — column doesn't exist. Correct columns are `payment_method` and `payment_reference`.

---

### Booking Audit Log

```sql
select id, booking_id, event_type, actor_type, old_values, new_values, created_at
from booking_audit_log order by created_at desc limit 30;
```

**Result**: 14+ entries, all `event_type: 'updated'`, `actor_type: 'system'`. Contains old/new value snapshots including `start_date`, `start_time`, `status`, `total_amount`.

---

### Coworking Access Orders

```sql
select column_name from information_schema.columns where table_name='coworking_access_orders';
```

**Columns**: id, user_id, location_id, pass_type_id, pricing_id, package_ids, status, start_at, end_at, amount_subtotal, amount_packages, amount_total, currency, invoice_id, membership_id, idempotency_key, metadata, created_at, updated_at, quantity.

---

### RLS Policies

```sql
select tablename, policyname, cmd, qual
from pg_policies
where tablename in ('resource_bookings','booking_payments','invoices','invoice_items','booking_audit_log','coworking_access_orders','coworking_day_pass_entitlements');
```

**Full policy listing**:

| Table | Policy | CMD | Scope |
|---|---|---|---|
| `booking_audit_log` | `booking_audit_deny_anon` | ALL | `false` (deny anon) |
| `booking_audit_log` | `booking_audit_deny_insert` | INSERT | deny (append-only via trigger) |
| `booking_audit_log` | `booking_audit_staff_read` | SELECT | workspace join OR admin |
| `booking_payments` | `Staff can manage workspace booking payments` | ALL | workspace join + `is_orphan=false` |
| `booking_payments` | `Users can view payments for their resource bookings` | SELECT | `rb.created_by = auth.uid()` + `is_orphan=false` |
| `coworking_access_orders` | `Users can create their own orders` | INSERT | — |
| `coworking_access_orders` | `Users can update their own draft orders` | UPDATE | `user_id = auth.uid()` + `status='draft'` |
| `coworking_access_orders` | `Users can view their own orders` | SELECT | `user_id = auth.uid()` |
| `coworking_day_pass_entitlements` | `Service inserts day pass entitlements` | INSERT | — |
| `coworking_day_pass_entitlements` | `Service updates day pass entitlements` | UPDATE | `true` ⚠️ |
| `coworking_day_pass_entitlements` | `Staff can read workspace day pass entitlements` | SELECT | `is_workspace_member(workspace_id)` |
| `coworking_day_pass_entitlements` | `Users can read own day pass entitlements` | SELECT | `user_id = auth.uid()` |
| `invoice_items` | `Users can modify their workspace invoice items` | ALL | workspace member join |
| `invoice_items` | `Users can view their workspace invoice items` | SELECT | workspace member join |
| `invoices` | `Users can manage their workspace invoices` | ALL | workspace member |
| `invoices` | `Users can modify their workspace invoices` | ALL | workspace member |
| `invoices` | `Users can view invoices for their bookings` | SELECT | `rb.created_by = auth.uid()` |
| `invoices` | `invoices_workspace_access` | ALL | super_admin OR workspace owner/member |
| `resource_bookings` | `admin_full_access_bookings` | ALL | `has_role(auth.uid(), 'admin')` |
| `resource_bookings` | `anon_insert_bookings` | INSERT | — (guest booking) |
| `resource_bookings` | `authenticated_insert_bookings` | INSERT | — |
| `resource_bookings` | `owner_update_bookings` | UPDATE | `created_by = auth.uid()` |
| `resource_bookings` | `staff_select_workspace_bookings` | SELECT | workspace join |
| `resource_bookings` | (customer SELECT) | SELECT | `created_by = auth.uid()` |

---

## Component / File Path Evidence

### Customer Portal Data Flow

```
MemberDashboard
  └── MemberBookingsCard
        └── useBookingHistory()
              └── UnifiedBookingService.getUserBookings(userId)
                    └── supabase.from('resource_bookings')
                          .select('*, workspace_resources(id, name, service_category, location_id)')
                          .eq('created_by', userId)
                          .order('created_at', { ascending: false })
                          .limit(50)
```

### Coworking Customer Flow

```
CoworkingMemberDashboard (/app/coworking/dashboard)
  └── useCoworkingAccess()
        ├── coworking_memberships (active membership)
        ├── coworking_access_orders (active pass)
        ├── coworking_entitlements (benefits)
        └── coworking_invoices (invoice history)
```

### Internal Portal Data Flow

```
HubOperationsBookingsPage (/internal/hub-operations/bookings)
  └── Direct supabase query
        └── supabase.from('resource_bookings')
              .select('*, workspace_resources(name, service_category)')
              .order('start_date', { ascending: true })
  └── Actions:
        ├── updateBookingStatus(id, 'confirmed' | 'cancelled' | 'completed')
        ├── resendConfirmation(booking) → edge function 'send-booking-confirmation'
        └── Real-time subscription on resource_bookings
```

### Payment Webhook Flow (Code Evidence)

```
booking-payment-webhook / payment-webhook / handle-payment-success
  → UPDATE resource_bookings SET payment_status='paid', status='confirmed', paid_at=now()
    WHERE id = booking_id AND payment_status != 'paid'  (idempotency)
  → INSERT INTO invoices (booking_id, ...) 
    ON CONFLICT DO NOTHING (idempotency via .maybeSingle() check)
  → INSERT INTO invoice_items (...)
  → INSERT INTO booking_audit_log (event_type: 'payment_completed')
```

### Invoice List (Staff-Facing)

```
InvoicesPage (/finance/invoices)
  └── InvoicesList
        └── supabase.from('finance_invoices')  ← NOTE: different table from booking invoices
              .select('*, customer:finance_customers(...)')
              .eq('workspace_id', activeWorkspace.id)
```

**Critical finding**: `InvoicesList` queries `finance_invoices` (general finance module), NOT `invoices` (booking-linked). These are separate tables serving different purposes.
