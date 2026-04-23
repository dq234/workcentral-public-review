# KPI Definitions — Revenue & Utilization Analytics

## Source-of-Truth Map

| Data Domain | Canonical Table | Key Fields |
|---|---|---|
| Bookings | `resource_bookings` | id, resource_id, start_date, end_date, start_time, end_time, duration_type, duration_value, status, payment_status, total_amount, created_by, paid_at, booking_reference |
| Payments | `booking_payments` | id, booking_id, amount, status, paid_at, is_orphan, is_test |
| Invoices | `invoices` | id, booking_id, invoice_number, status, total_amount, tax_amount, invoice_date |
| Invoice Items | `invoice_items` | id, invoice_id, description, quantity, unit_price, line_total_after_tax |
| Resources | `workspace_resources` | id, location_id, service_category, name, hourly_rate, daily_rate, monthly_rate, capacity_max, status |
| Locations | `workspace_locations` | id, name, capacity |

### Service Categories
- `meeting-room`
- `training-room`
- `private-office`
- `coworking`

### Hub IDs (location_id)
- `alaka-estate`
- `ilupeju`
- `ogunlana`

---

## KPI Definitions

### A) Revenue KPIs

| KPI | Formula | SQL View | Notes |
|---|---|---|---|
| Gross Revenue | SUM(total_amount) from resource_bookings | `analytics_kpi_summary_v.total_gross_revenue` | All bookings regardless of payment status |
| Paid Revenue | SUM(total_amount) WHERE payment_status = 'paid' | `analytics_kpi_summary_v.total_paid_revenue` | Confirmed cash received |
| Unpaid Revenue | SUM(total_amount) WHERE payment_status = 'unpaid' | `analytics_kpi_summary_v.total_unpaid_revenue` | Outstanding |
| Leakage | Gross - Paid | Derived client-side from two DB columns | Revenue gap indicator |
| Revenue by Hub/Service/Day | GROUP BY hub_id, service_category, start_date | `analytics_revenue_daily_v` | Daily granularity |
| Revenue by Week | GROUP BY hub_id, service_category, week_start | `analytics_revenue_weekly_v` | Weekly granularity |

### B) Utilization KPIs

| KPI | Formula | SQL View | Notes |
|---|---|---|---|
| Booked Minutes per Resource | SUM(derived_minutes) per resource_id | `analytics_utilization_resource_v.total_booked_minutes` | Minutes derived from start_time/end_time or duration_type/value |
| Resource Revenue | SUM(total_amount) per resource | `analytics_utilization_resource_v.total_revenue` | Total revenue generated |
| Private Office Occupancy | COUNT(leased suites) / total suites | `analytics_utilization_resource_v` filtered by private-office | Binary: has bookings or not |
| Underutilized Resources | Bottom 20% by total_bookings | Client-side sort on `analytics_utilization_resource_v` | Flagged in UI |

### C) Operations KPIs

| KPI | Formula | SQL View | Notes |
|---|---|---|---|
| No-Show Rate | no_show_count / total_bookings * 100 | `analytics_kpi_summary_v.no_show_rate` | Per hub/service |
| Cancellation Rate | cancel_count / total_bookings * 100 | `analytics_kpi_summary_v.cancellation_rate` | Per hub/service |
| Completed Bookings | COUNT WHERE status = 'completed' | `analytics_kpi_summary_v.completed_count` | Fulfillment tracking |

### D) Forecast KPIs

| KPI | Formula | SQL View | Notes |
|---|---|---|---|
| 7-Day Forecast Revenue | SUM(total_amount) WHERE start_date IN next 7 days AND status NOT IN (cancelled, no_show) | `analytics_forecast_v` WHERE forecast_window = '7d' | Forward-looking |
| 30-Day Forecast Revenue | Same logic, 30-day window | `analytics_forecast_v` WHERE forecast_window IN ('7d', '30d') | Includes 7d subset |
| Confirmed vs Pending | Split by payment_status | `analytics_forecast_v.confirmed_revenue` / `pending_revenue` | Risk visibility |

### E) Data Health KPIs

| KPI | Formula | SQL View | Notes |
|---|---|---|---|
| Paid Without Invoice | COUNT bookings WHERE paid AND no invoice exists | `analytics_rollup_health_v.paid_without_invoice` | Leakage detector |
| Invoice Without Payment | COUNT invoices WHERE booking not paid | `analytics_rollup_health_v.invoice_without_paid` | Reconciliation gap |
| Completed Without Payment | COUNT bookings WHERE completed AND not paid | `analytics_rollup_health_v.completed_without_paid` | Fulfillment gap |
| Orphan Payments | COUNT payments WHERE is_orphan = true | `analytics_rollup_health_v.orphan_payments` | Quarantine indicator |

---

## DB Views Created

| View | Purpose | Security |
|---|---|---|
| `analytics_bookings_fact_v` | One row per booking with derived fields | SECURITY INVOKER |
| `analytics_payments_fact_v` | One row per non-orphan payment | SECURITY INVOKER |
| `analytics_invoices_fact_v` | One row per invoice | SECURITY INVOKER |
| `analytics_revenue_daily_v` | Daily aggregation by hub/service | SECURITY INVOKER |
| `analytics_revenue_weekly_v` | Weekly aggregation by hub/service | SECURITY INVOKER |
| `analytics_kpi_summary_v` | Headline KPIs by hub/service | SECURITY INVOKER |
| `analytics_utilization_resource_v` | Per-resource utilization metrics | SECURITY INVOKER |
| `analytics_rollup_health_v` | Integrity/anomaly checks | SECURITY INVOKER |
| `analytics_forecast_v` | Forward-looking 7d/30d forecasts | SECURITY INVOKER |

All views use `WITH (security_invoker = on)` to respect underlying table RLS policies.
