# Revenue & Utilization Analytics — Executive Documentation

## Canonical Route

**`/internal/analytics`** — Revenue & Utilization Analytics (Exec Layer)

- File: `src/pages/internal/RevenueAnalyticsPage.tsx`
- Access: `super_admin`, `admin`, `manager`, `operations_team`, `executive`
- Portal: `src/portals/InternalPortal.tsx` (direct route mount)
- Data Hook: `src/hooks/useRevenueAnalytics.ts`

## Information Architecture

### Single Entry Point
`/internal/analytics` is the ONE canonical executive analytics surface for revenue and utilization.

No sub-routes needed — all views are tab-based within the single page:
- **Overview** — Headline KPIs + trend chart + action prompts + hub/service breakdown
- **Revenue** — Daily revenue table with drilldown to individual bookings
- **Utilization** — Resource utilization chart + table + underutilized flagging
- **Forecast** — 7d/30d forecast with confirmed vs pending split
- **Data Health** — Integrity checks (orphaned payments, missing invoices, etc.)

### Filters (Global)
- Hub: All Hubs / Alaka Estate / Ilupeju / Ogunlana Drive
- Service: All / Meeting Room / Training Room / Private Office / Coworking
- Date Range: From / To date pickers

### Features
- ✅ DB-backed KPIs (9 views, zero client-side invention)
- ✅ Revenue trend chart (AreaChart via recharts)
- ✅ Utilization bar chart (BarChart via recharts)
- ✅ Action prompts panel (leakage, no-shows, idle resources, forecast risk)
- ✅ CSV export on every table
- ✅ Booking drilldown (on-demand, 200 row limit)
- ✅ Data health widget (paid_without_invoice, orphan_payments, etc.)
- ✅ Underutilized resource flagging (bottom 20%)
- ✅ NGN currency formatting (₦) via en-NG locale

## DB Views (SECURITY INVOKER)

All 9 views use `WITH (security_invoker = on)` — they respect underlying table RLS:
1. `analytics_bookings_fact_v`
2. `analytics_payments_fact_v`
3. `analytics_invoices_fact_v`
4. `analytics_revenue_daily_v`
5. `analytics_revenue_weekly_v`
6. `analytics_kpi_summary_v`
7. `analytics_utilization_resource_v`
8. `analytics_rollup_health_v`
9. `analytics_forecast_v`

## RLS Enforcement

- Views are SECURITY INVOKER → queries execute as the calling user
- Underlying tables (`resource_bookings`, `invoices`, `booking_payments`, `workspace_resources`) have workspace-scoped RLS
- Route is gated by `InternalAccessGate` requiring authenticated staff roles
- No customer-facing exposure of internal analytics data

## KPI Contract (TypeScript)

Defined in `src/hooks/useRevenueAnalytics.ts`:
- `KpiSummary` — headline revenue/booking/ops metrics
- `RevenueDaily` — daily time-series breakdown
- `UtilizationResource` — per-resource utilization
- `ForecastData` — 7d/30d forward-looking
- `DataHealth` — integrity anomalies
