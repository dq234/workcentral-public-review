# Revenue & Utilization Analytics — System Map

## Phase 0: Anti-Duplication Audit

### 0.1 All Existing Analytics Routes/Pages

| Route | File | Domain | Verdict |
|---|---|---|---|
| `/internal/analytics` | `src/pages/internal/RevenueAnalyticsPage.tsx` | **Revenue & Utilization (Exec)** | ✅ A — Canonical |
| `/internal/hub-ops/analytics` | `src/pages/internal/operations/HubOperationsAnalyticsPage.tsx` | Hub Ops KPIs (daily ops) | ✅ A — Keep (different domain) |
| `/app/analytics` | `src/pages/app/analytics/ComprehensiveAnalyticsPage.tsx` | Workspace user analytics (engagement/users) | ✅ A — Keep (customer-facing) |
| `/app/analytics/dashboard` | Same as above | Alias | ✅ A — Keep |
| `/internal/hr/analytics` | `HRAnalyticsDashboard` | HR department metrics | ✅ A — Keep (HR domain) |
| `/internal/marketing/analytics` | `MarketingAnalyticsStub` | Marketing stub | ✅ C — Incomplete (stub) |
| `/app/finance/analytics` | `FinancialAnalyticsDashboard.tsx` | Finance (deals/expenses) | ✅ A — Keep (finance domain) |
| `/super-admin/analytics` | `EnhancedAnalyticsCenter` | Platform admin | ✅ A — Keep (admin scope) |
| `/super-admin/platform-analytics` | `PlatformAnalytics` | Platform-wide | ✅ A — Keep |
| `/tools/analytics` | `BusinessAnalyticsAssessmentPage` | Assessment tool | ✅ A — Keep (tool) |
| `/internal/analytics` (redirect) | `RouteRedirects.tsx` | Was redirecting to core-ops | ❌ **FIXED** — Redirect removed |

### 0.2 Existing Analytics Data Sources

| View/RPC | Type | Used By | Verdict |
|---|---|---|---|
| `analytics_kpi_summary_v` | DB View | `useKpiSummary` → RevenueAnalyticsPage | ✅ Canonical |
| `analytics_revenue_daily_v` | DB View | `useRevenueDaily` → RevenueAnalyticsPage | ✅ Canonical |
| `analytics_revenue_weekly_v` | DB View | Available but not yet wired to UI | ✅ C — Available for weekly tab |
| `analytics_utilization_resource_v` | DB View | `useUtilizationResources` → RevenueAnalyticsPage | ✅ Canonical |
| `analytics_forecast_v` | DB View | `useForecast` → RevenueAnalyticsPage | ✅ Canonical |
| `analytics_rollup_health_v` | DB View | `useDataHealth` → RevenueAnalyticsPage | ✅ Canonical |
| `analytics_bookings_fact_v` | DB View | `useBookingsDrilldown` → RevenueAnalyticsPage | ✅ Canonical |
| `analytics_invoices_fact_v` | DB View | Available | ✅ A — Available for invoice drilldowns |
| `analytics_payments_fact_v` | DB View | Available | ✅ A — Available for payment analysis |
| `useInternalAnalytics` | Hook | AnalyticsInsightsModule (SaaS MRR) | ✅ A — Different domain (SaaS subscriptions) |
| `useExecutiveDashboard` | Hook | ExecutiveDashboard | ✅ A — Cross-department summary |
| `useRevenueAnalytics.ts` | Hook file | **Primary contract for all Rev/Util views** | ✅ Canonical |

### 0.3 Duplication Verdict

**No duplicates found.** Each analytics surface serves a distinct domain:
- Revenue & Utilization → `/internal/analytics` (canonical exec layer)
- Hub Ops → `/internal/hub-ops/analytics` (operational KPIs)
- HR/Finance/Marketing → domain-specific analytics
- Customer → `/app/analytics` (engagement/workspace)
- SaaS/Subscriptions → `AnalyticsInsightsModule` (MRR/ARR/churn)

**One fix applied:** Removed legacy redirect from `/internal/analytics` → `/internal/core-operations` that was shadowing the real route.

## KPI Source SQL Map

Every KPI shown on `/internal/analytics` → exact DB view:

| KPI | DB Source | Column(s) |
|---|---|---|
| Gross Revenue | `analytics_kpi_summary_v` | `total_gross_revenue` |
| Paid Revenue | `analytics_kpi_summary_v` | `total_paid_revenue` |
| Unpaid Revenue | `analytics_kpi_summary_v` | `total_unpaid_revenue` |
| Total Bookings | `analytics_kpi_summary_v` | `total_bookings` |
| No-Show Rate | `analytics_kpi_summary_v` | `no_show_rate` |
| Cancellation Rate | `analytics_kpi_summary_v` | `cancellation_rate` |
| Revenue by Hub/Service | `analytics_kpi_summary_v` | grouped by `hub_id`, `service_category` |
| Daily Revenue | `analytics_revenue_daily_v` | `gross_amount`, `paid_amount` |
| Resource Utilization | `analytics_utilization_resource_v` | `total_bookings`, `total_booked_minutes`, `total_revenue` |
| 7d/30d Forecast | `analytics_forecast_v` | `forecast_revenue`, `confirmed_revenue`, `pending_revenue` |
| Data Health | `analytics_rollup_health_v` | `paid_without_invoice`, `orphan_payments`, etc. |
| Booking Drilldown | `analytics_bookings_fact_v` | All columns |

**Zero UI-only sums for final KPIs.** All totals are aggregated from DB view rows.
