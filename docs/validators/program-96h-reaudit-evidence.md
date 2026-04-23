# 96-Hour Program Re-Audit — Evidence Pack
**Date**: 2026-02-15  
**Mode**: READ-ONLY forensic evidence collection

---

## A. Hub Operations Evidence

### A1. Source Tables & Hooks
| Table/View | Purpose | Hook |
|------------|---------|------|
| `hub_power_events` | Power event sessions (PHCN/diesel/inverter) | `src/hooks/internal/useHubPowerEvents.ts` |
| `hub_ops_events` | General ops events (cleaning, security, etc.) | `src/hooks/internal/useHubOpsEvents.ts` |
| `hub_ops_sessions` | Session-based tracking (internet, water) | `src/hooks/internal/useHubOpsSessions.ts` |
| `hub_daily_operations` | Derived daily log (locked fields) | `src/hooks/useHubOperations.ts` |
| `hub_kpi_snapshots` | Immutable daily KPI snapshots | `src/hooks/useHubOpsKPIs.ts` |
| `hub_ops_sla_daily` | SLA materialization | `src/hooks/internal/useHubOpsSessions.ts` |

### A2. Rollup Freshness SQL
```sql
SELECT coworking_space_id, last_rollup_at, log_date 
FROM hub_daily_operations 
ORDER BY last_rollup_at DESC NULLS LAST LIMIT 5;

-- Result: all last_rollup_at = NULL
-- Interpretation: Cron scheduled (02:30 UTC) but hasn't executed on sampled data
```

### A3. Idempotency Evidence
- Column: `hub_power_events.idempotency_key` (UNIQUE partial index)
- Client: `useHubPowerEvents.ts` generates per-mutation keys with `useRef` dedup

---

## B. Booking System Evidence

### B1. Canonical Write Paths
| RPC | Service File | Purpose |
|-----|-------------|---------|
| `create_booking_atomic` | `src/services/workspace/booking/atomicBookingService.ts` | Atomic conflict-check + insert |
| `create_booking_hold` | `src/services/workspace/booking/holdService.ts` | 10-min hold with row-locking |
| `confirm_booking_from_hold` | `src/services/workspace/booking/holdService.ts` | Hold → confirmed booking |
| `get_resource_availability` | `src/hooks/useResourceAvailability.ts` | Server-side availability |

### B2. Integrity SQL
```sql
-- Paid without invoice (should be 0)
SELECT count(*) FROM resource_bookings rb 
WHERE rb.payment_status = 'paid' 
AND NOT EXISTS (SELECT 1 FROM invoices i WHERE i.booking_id = rb.id);
-- Result: 0 ✅

-- Booking status distribution
SELECT status, payment_status, count(*) FROM resource_bookings 
GROUP BY status, payment_status;
-- Result: 14 pending/unpaid, 1 no_show/unpaid

-- created_by population
SELECT id, created_by IS NOT NULL as has_creator FROM resource_bookings 
ORDER BY created_at DESC LIMIT 14;
-- Result: 13/14 have created_by populated (1 NULL)
```

### B3. Reminder Evidence
```sql
SELECT reminder_type, status, count(*) FROM booking_reminders 
GROUP BY reminder_type, status;
-- Result:
-- customer_24h: 12 sent
-- customer_2h: 12 sent
-- customer_30m: 12 sent
-- staff_60m: 12 sent
```

### B4. Audit Trail Evidence
```sql
SELECT count(*) FROM booking_audit_log;
-- Result: 37 entries

-- Written by: src/pages/internal/operations/HubOperationsBookingsPage.tsx:195
-- Fields: booking_id, event_type, actor_id, actor_type, old_values, new_values, metadata
```

### B5. RLS Policies (resource_bookings)
| Policy | Cmd | Qual |
|--------|-----|------|
| `admin_full_access_bookings` | ALL | `has_role(auth.uid(), 'admin')` |
| `users_select_own_bookings` | SELECT | `created_by = auth.uid()` |
| `staff_select_workspace_bookings` | SELECT | workspace membership join |
| `owner_update_bookings` | UPDATE | `created_by = auth.uid()` |
| `anon_insert_bookings` | INSERT | (public insert for guest bookings) |
| `authenticated_insert_bookings` | INSERT | (authenticated insert) |
| `staff_update_workspace_bookings` | UPDATE | workspace membership join |

**No `USING(true)` for SELECT** ✅

---

## C. Portal Evidence

### C1. Customer Portal Files
| Surface | File | Route |
|---------|------|-------|
| Booking list | `src/pages/app/BookingsPage.tsx` | `/app/bookings` |
| Booking detail | `src/pages/app/BookingDetailPage.tsx` | `/app/bookings/:id` |
| Status badges | `checked_in`, `completed`, `no_show` in statusConfig | Read-only |

### C2. Internal Portal Files
| Surface | File | Route |
|---------|------|-------|
| Booking management | `src/pages/internal/operations/HubOperationsBookingsPage.tsx` | `/internal/hub-operations/bookings` |
| Actions | Check-in, Complete, No-show buttons with audit logging | Staff-only |
| Financial badges | `getPaymentBadge()`, `getInvoiceBadge()` on all tabs | DB-derived |
| Invoice PDF | `handleDownloadInvoice()` queries `billing_invoices.pdf_url` | Signed URL |

### C3. Portal RLS Evidence
| Table | Customer Access | Staff Access |
|-------|----------------|--------------|
| `resource_bookings` | SELECT own (`created_by`) | SELECT workspace-scoped |
| `booking_payments` | SELECT own (via booking FK) | ALL workspace-scoped |
| `invoices` | SELECT own (via booking FK) | ALL workspace-scoped |
| `billing_invoices` | SELECT own | Staff SELECT |

---

## D. Analytics Evidence

### D1. Views Confirmed in DB
```sql
SELECT viewname FROM pg_views WHERE schemaname = 'public' AND viewname LIKE 'analytics_%';
-- Result: 9 views
-- analytics_bookings_fact_v, analytics_forecast_v, analytics_invoices_fact_v,
-- analytics_kpi_summary_v, analytics_payments_fact_v, analytics_revenue_daily_v,
-- analytics_revenue_weekly_v, analytics_rollup_health_v, analytics_utilization_resource_v
```

### D2. Revenue Daily View Output
```sql
SELECT * FROM analytics_revenue_daily_v ORDER BY day DESC LIMIT 5;
-- 2026-02-14: private-office @ alaka-estate, ₦730,000 gross
-- 2026-02-13: coworking @ ogunlana ₦5,000, meeting-room @ alaka ₦25,000,
--             meeting-room @ ilupeju ₦315,000, training-room @ ilupeju ₦112,500
```

### D3. Utilization View Output
```sql
SELECT * FROM analytics_utilization_resource_v LIMIT 5;
-- The Consulting Room: 2 bookings, 960 booked_minutes, ₦405,000 total_revenue
-- Suite 201-303: 0 bookings (private offices, tenure-based)
```

### D4. Health View Output
```sql
SELECT * FROM analytics_rollup_health_v;
-- active_resources: 30
-- paid_without_invoice: 0
-- orphan_payments: 3
-- completed_without_paid: 0
-- latest_booking_date: 2026-02-14
-- latest_payment_at: NULL (no payments completed yet)
```

### D5. Forecast View
```sql
SELECT * FROM analytics_forecast_v LIMIT 5;
-- Result: empty (no future-dated bookings exist)
-- Structural correctness: view exists and is queryable
```

### D6. Dashboard Wiring
- Hook: `src/hooks/useRevenueAnalytics.ts`
- Queries: `analytics_kpi_summary_v`, `analytics_revenue_daily_v`, `analytics_utilization_resource_v`, `analytics_forecast_v`, `analytics_rollup_health_v`
- UI: `src/pages/internal/RevenueAnalyticsPage.tsx` — 5 tabs (Overview, Revenue, Utilization, Forecast, Health)

---

## E. Funnel Evidence

### E1. Route Tree
```tsx
// src/routes/marketing/workspace-routes.tsx
{ path: 'spaces', element: wrap(SpacesLandingPage) },
{ path: 'workspaces', element: <Navigate to="/spaces" replace /> },
{ path: 'catalogue', element: <Navigate to="/spaces" replace /> },
```

### E2. SEO Canonical Tags
| Page | File | Canonical |
|------|------|-----------|
| `/spaces` | `SpacesLandingPage.tsx:88` | `https://workcentral.io/spaces` |
| `/spaces/:category` | `SpacesCategoryPage.tsx:88` | `https://workcentral.io/spaces/${category}` |
| `/spaces/:cat/:loc/:room` | `SpaceDetailPage.tsx:181` | `https://workcentral.io/spaces/${category}/${locationSlug}/${roomId}` |

### E3. Canonical URL Resolver
- File: `src/utils/url/canonicalBaseUrl.ts`
- Resolution: `VITE_PUBLIC_BASE_URL` → `VITE_SITE_URL` → `https://workcentral.io` (prod) → `window.location.origin` (dev)
- Grep `lovableproject.com` in src/: **0 matches** ✅

### E4. ID Bridge
- Catalogue CTA: `navigate('/book?room=${resource.id}')` where `resource.id` = `workspace_resources.id`
- Booking FK: `resource_bookings.resource_id` → `workspace_resources.id`
- **Same UUID end-to-end** ✅

### E5. Server-side Redirects
```
# public/_redirects
/courses → /learn/courses (301)
/* → /index.html (200, SPA fallback)
```

### E6. Client-side Redirects
```tsx
// src/routes/marketing/learn-redirects.tsx
// 6 redirect mappings for /learn/* legacy routes
```
