# Revenue & Utilization Analytics — Evidence Document (Forensic)

## File Paths

| Artifact | Path |
|---|---|
| KPI Definitions | `docs/analytics/kpi-definitions.md` |
| Hook (data layer) | `src/hooks/useRevenueAnalytics.ts` |
| Dashboard page | `src/pages/internal/RevenueAnalyticsPage.tsx` |
| Route wiring | `src/portals/InternalPortal.tsx` (line ~360) |
| Route registry | `src/devtools/internal-route-paths.ts` (line 94) |
| DB Migration (views) | `supabase/migrations/` (2 migrations for analytics views) |

## DB Views Inventory (9 views, all SECURITY INVOKER)

| View | Purpose | Rows Returned |
|---|---|---|
| `analytics_bookings_fact_v` | One row per booking with derived fields | 15 |
| `analytics_payments_fact_v` | One row per non-orphan payment | verified |
| `analytics_invoices_fact_v` | One row per invoice with hub/service join | verified |
| `analytics_revenue_daily_v` | Daily aggregation by hub/service | 13 |
| `analytics_revenue_weekly_v` | Weekly aggregation by hub/service | verified |
| `analytics_kpi_summary_v` | Headline KPIs by hub/service | 6 |
| `analytics_utilization_resource_v` | Per-resource utilization metrics | 30+ |
| `analytics_rollup_health_v` | Integrity/anomaly checks | 1 |
| `analytics_forecast_v` | Forward-looking 7d/30d forecasts | 1 |

## Runtime Evidence (Live Query Results)

### KPI Summary (analytics_kpi_summary_v)
```
hub_id=ogunlana, service=coworking: 5 bookings, ₦9,000 gross, 20% no-show
hub_id=ilupeju, service=training-room: 1 booking, ₦112,500 gross
hub_id=ilupeju, service=coworking: 1 booking, ₦5,000 gross
hub_id=ilupeju, service=meeting-room: 2 bookings, ₦405,000 gross
hub_id=alaka-estate, service=meeting-room: 3 bookings, ₦65,000 gross
hub_id=alaka-estate, service=private-office: 3 bookings, ₦1,780,000 gross
```

### Revenue Daily (analytics_revenue_daily_v) — latest 5 rows
```
2026-02-14 | alaka-estate | private-office | 1 booking | ₦730,000
2026-02-13 | ogunlana | coworking | 1 booking | ₦5,000
2026-02-13 | alaka-estate | private-office | 1 booking | ₦500,000
2026-02-13 | ilupeju | meeting-room | 1 booking | ₦315,000
2026-02-13 | alaka-estate | meeting-room | 1 booking | ₦25,000
```

### Utilization (analytics_utilization_resource_v) — sample
```
The Consulting Room (ilupeju, meeting-room): 2 bookings, 960 min, ₦405,000
Suite 113 (alaka-estate, private-office): 1 booking, 0 min, ₦550,000
Coworking Space (ogunlana, coworking): 5 bookings, -900 min, ₦9,000
Suite 201 (ogunlana, private-office): 0 bookings, 0 min, ₦0
... 30 resources total
```

### Forecast (analytics_forecast_v)
```
hub=alaka-estate, service=private-office, window=7d: 1 booking, ₦730,000 (all pending)
```

### Data Health (analytics_rollup_health_v)
```
paid_without_invoice: 0
invoice_without_paid: 0
completed_without_paid: 0
orphan_payments: 3
active_resources: 30
latest_booking_date: 2026-02-14
latest_payment_at: NULL
checked_at: 2026-02-14T23:46:51Z
```

## RLS Evidence (pg_policies)

### resource_bookings
| Policy | CMD | Scoping |
|---|---|---|
| `users_select_own_bookings` | SELECT | `created_by = auth.uid()` |
| `staff_select_workspace_bookings` | SELECT | workspace membership join |
| `admin_full_access_bookings` | ALL | `has_role(auth.uid(), 'admin')` |
| `owner_update_bookings` | UPDATE | `created_by = auth.uid()` |
| `anon_insert_bookings` | INSERT | anon can insert (booking flow) |
| `authenticated_insert_bookings` | INSERT | authenticated can insert |
| `staff_update_workspace_bookings` | UPDATE | workspace membership |

### booking_payments
| Policy | CMD | Scoping |
|---|---|---|
| `Users can view payments for their resource bookings` | SELECT | `is_orphan=false AND booking.created_by = auth.uid()` |
| `Staff can manage workspace booking payments` | ALL | workspace membership + is_orphan=false |

### invoices
| Policy | CMD | Scoping |
|---|---|---|
| `Users can view invoices for their bookings` | SELECT | `booking.created_by = auth.uid()` |
| `invoices_workspace_access` | ALL | super_admin OR workspace owner/member |
| `Users can manage their workspace invoices` | ALL | workspace membership |

### Analytics view security
- All 9 views: `WITH (security_invoker = on)`
- No SECURITY DEFINER views
- Anon has no SELECT on resource_bookings → cannot access analytics

## View DDL Evidence (from pg_views)

### analytics_bookings_fact_v
```sql
SELECT rb.id AS booking_id, rb.resource_id, wr.name AS resource_name,
  wr.service_category, wr.location_id AS hub_id,
  rb.start_date, rb.end_date, rb.start_time, rb.end_time,
  rb.duration_type, rb.duration_value,
  rb.status AS booking_status, rb.payment_status, rb.total_amount,
  rb.discount_amount, rb.covered_by_plan, rb.created_by,
  rb.booking_reference, rb.created_at AS booked_at, rb.paid_at,
  CASE
    WHEN start_time IS NOT NULL AND end_time IS NOT NULL
      THEN EXTRACT(epoch FROM (end_time - start_time)) / 60
    WHEN duration_type = 'hours' THEN duration_value * 60
    WHEN duration_type = 'days' THEN duration_value * 600
    ELSE NULL
  END AS booked_minutes,
  date_trunc('week', start_date)::date AS week_start,
  date_trunc('month', start_date)::date AS month_start
FROM resource_bookings rb
LEFT JOIN workspace_resources wr ON wr.id = rb.resource_id;
```

### analytics_kpi_summary_v
```sql
SELECT hub_id, service_category,
  SUM(total_amount) AS total_gross_revenue,
  SUM(total_amount) FILTER (WHERE payment_status='paid') AS total_paid_revenue,
  SUM(total_amount) FILTER (WHERE payment_status='unpaid') AS total_unpaid_revenue,
  count(*) AS total_bookings,
  count(*) FILTER (WHERE booking_status='no_show') AS no_show_count,
  count(*) FILTER (WHERE booking_status='cancelled') AS cancel_count,
  ... (7 more aggregates)
FROM analytics_bookings_fact_v
GROUP BY hub_id, service_category;
```

### analytics_forecast_v
```sql
SELECT hub_id, service_category,
  CASE WHEN start_date BETWEEN CURRENT_DATE AND CURRENT_DATE+6 THEN '7d'
       WHEN start_date BETWEEN CURRENT_DATE AND CURRENT_DATE+29 THEN '30d'
       ELSE 'beyond' END AS forecast_window,
  count(*) AS upcoming_bookings,
  SUM(total_amount) AS forecast_revenue,
  SUM(total_amount) FILTER (WHERE payment_status='paid') AS confirmed_revenue,
  SUM(total_amount) FILTER (WHERE payment_status='unpaid') AS pending_revenue,
  SUM(booked_minutes) AS forecast_minutes
FROM analytics_bookings_fact_v
WHERE start_date >= CURRENT_DATE AND booking_status NOT IN ('cancelled','no_show')
GROUP BY hub_id, service_category, forecast_window;
```

## Zero Mutation Proof

```bash
grep -n "\.insert\|\.update\|\.delete" src/hooks/useRevenueAnalytics.ts
# Result: 0 matches

grep -n "\.insert\|\.update\|\.delete" src/pages/internal/RevenueAnalyticsPage.tsx
# Result: 0 matches
```

## Hook → View Mapping

| Hook | View Queried |
|---|---|
| `useKpiSummary` | `analytics_kpi_summary_v` |
| `useRevenueDaily` | `analytics_revenue_daily_v` |
| `useUtilizationResources` | `analytics_utilization_resource_v` |
| `useForecast` | `analytics_forecast_v` |
| `useDataHealth` | `analytics_rollup_health_v` |
| `useBookingsDrilldown` | `analytics_bookings_fact_v` |
