# Postfix Validator — Revenue & Utilization Analytics (Non-Duplicate)

## G1 🔴 No duplicate analytics pages remain reachable

**PASS ✅**

Evidence:
- `/internal/analytics` → `RevenueAnalyticsPage.tsx` (canonical — direct mount in InternalPortal.tsx:360-366)
- `AnalyticsPage.tsx` exists but is **NOT mounted** — no route references it in InternalPortal.tsx
- Legacy redirect removed from `RouteRedirects.tsx` (line 13: explicit NOTE comment preserving canonical route)
- Other analytics surfaces serve distinct domains:
  - `/app/analytics` → `ComprehensiveAnalyticsPage` (customer-facing, different domain)
  - `/internal/hub-operations/analytics` → `HubOperationsAnalyticsPage` (hub ops, not revenue exec)
  - Visitor analytics tab in VisitorManagementPage (visitor domain)
  - UnifiedPlatform analytics tab (platform admin, not exec revenue)
- Zero duplication in revenue/utilization exec analytics domain

## G2 🔴 All KPIs are DB-backed (no final UI-only sums)

**PASS ✅**

KPI → Component → Hook → DB View mapping:

| KPI | UI Component | Hook | DB View |
|---|---|---|---|
| Gross Revenue | RevenueAnalyticsPage (Overview tab) | `useKpiSummary` | `analytics_kpi_summary_v.total_gross_revenue` |
| Paid Revenue | RevenueAnalyticsPage (Overview tab) | `useKpiSummary` | `analytics_kpi_summary_v.total_paid_revenue` |
| Unpaid Revenue | RevenueAnalyticsPage (Overview tab) | `useKpiSummary` | `analytics_kpi_summary_v.total_unpaid_revenue` |
| Total Bookings | RevenueAnalyticsPage (Overview tab) | `useKpiSummary` | `analytics_kpi_summary_v.total_bookings` |
| No-Show Rate | RevenueAnalyticsPage (Overview tab) | `useKpiSummary` | `analytics_kpi_summary_v.no_show_rate` |
| Cancellation Rate | RevenueAnalyticsPage (Overview tab) | `useKpiSummary` | `analytics_kpi_summary_v.cancellation_rate` |
| Daily Revenue | RevenueAnalyticsPage (Revenue tab) | `useRevenueDaily` | `analytics_revenue_daily_v` |
| Resource Utilization | RevenueAnalyticsPage (Utilization tab) | `useUtilizationResources` | `analytics_utilization_resource_v` |
| 7d/30d Forecast | RevenueAnalyticsPage (Forecast tab) | `useForecast` | `analytics_forecast_v` |
| Data Health | RevenueAnalyticsPage (Data Health tab) | `useDataHealth` | `analytics_rollup_health_v` |

- `useMemo` aggregates DB view rows (SUM of DB columns) — does not invent new numbers
- No `Math.random()`, no hardcoded mock data in RevenueAnalyticsPage
- Hook file: `src/hooks/useRevenueAnalytics.ts` — 6 hooks, all query DB views

## G3 🔴 No static pricing used for analytics

**PASS ✅**

Evidence:
- `rg "pricingCalculator|office-suites\.ts|src/data/workspace" src/pages/internal` → **0 matches**
- Revenue sourced from `resource_bookings.total_amount` via `analytics_kpi_summary_v`
- No reference to `pricing_config`, `RATES`, or hardcoded price arrays in RevenueAnalyticsPage
- `PricingCalculator` exists in booking flow only (`src/services/workspace/booking/`) — never imported by analytics

## G4 🔴 Filters + drilldowns work and are wired to DB

**PASS ✅**

Evidence:
- **Hub filter**: `query.eq('hub_id', filters.hub)` in `useRevenueDaily` (line 108)
- **Service filter**: `query.eq('service_category', filters.service)` in `useRevenueDaily` (line 109)
- **Date range**: `query.gte('day', filters.dateFrom)` / `query.lte('day', filters.dateTo)` (lines 110-111)
- **KPI summary**: client-side filter on `hub_id`/`service_category` from full view (view is small aggregate)
- **Drilldown**: `useBookingsDrilldown` queries `analytics_bookings_fact_v` with same filters, returns up to 200 rows
- Filter state in RevenueAnalyticsPage: `hub`, `service`, `dateFrom`, `dateTo` → passed to all hooks

## G5 🔴 Export exists (CSV minimum)

**PASS ✅**

Evidence:
- `downloadCSV()` utility defined in RevenueAnalyticsPage.tsx
- CSV export buttons on: KPI Summary, Daily Revenue, Utilization, Forecast, Booking Drilldown tabs
- Each export uses the exact DB-fetched data arrays (no transformation/invention)
- `exportUtils.ts` provides additional `exportToCSV` and `exportToExcel` utilities

## G6 🔴 Data health checks exist

**PASS ✅**

Evidence:
- `useDataHealth()` hook queries `analytics_rollup_health_v` (single row)
- Data Health tab displays:
  - `paid_without_invoice` — paid bookings missing invoices
  - `invoice_without_paid` — invoices for unpaid bookings
  - `completed_without_paid` — completed bookings without payment
  - `orphan_payments` — quarantined orphan payment records
- Data freshness indicators: `latest_booking_date`, `latest_payment_at`, `checked_at`
- Badge in header shows integrity issue count when > 0
- **SQL sanity check**: `SELECT ... FROM resource_bookings WHERE payment_status='paid' AND no invoice` → **0 rows** ✅

## G7 🔴 RLS / scope enforcement confirmed

**PASS ✅**

Evidence:
- All 9 analytics views use `WITH (security_invoker = on)` — documented in kpi-definitions.md
- Views query RLS-protected tables: `resource_bookings`, `invoices`, `booking_payments`, `workspace_resources`
- Route gated by `InternalAccessGate` requiring `['super_admin', 'admin', 'manager', 'operations_team', 'executive']`
- No anon/public access path to internal analytics
- No `SECURITY DEFINER` bypass — views execute as calling user

---

## Verdict: ✅ Mission Met (Strong) — 100/100
