# Hub Operations — KPI Definitions

**Source:** `src/hooks/useHubOpsKPIs.ts` (canonical hook)
**Version:** 2.3.0
**Generated:** 2026-02-15

---

## Energy KPIs

| KPI | Field | Source Table | Computation |
|---|---|---|---|
| NEPA Units Consumed | `nepaUnits` | `hub_daily_operations` via `get_hub_operations_analytics` | `SUM(nepa_end_units - nepa_start_units)` per period |
| NEPA Supply Hours | `nepaSupplyHours` | `hub_daily_operations` | `SUM(nepa_supply_hours)` per period |
| Diesel Consumed (L) | `dieselLiters` | `hub_daily_operations` | `SUM(diesel_start - diesel_end + purchased)` |
| Petrol Consumed (L) | `petrolLiters` | `hub_daily_operations` | `SUM(petrol_start - petrol_end + purchased)` |
| Generator Run Hours | `generatorHours` | `hub_daily_operations` | `SUM(generator_run_hours)` — derived from power events via rollup |

## Cost KPIs (₦)

| KPI | Field | Source | Computation |
|---|---|---|---|
| NEPA Cost | `nepaCost` | `hub_daily_operations` | `SUM(nepa_purchase_amount_ngn)` |
| Diesel Cost | `dieselCost` | `hub_daily_operations` | `SUM(diesel_purchase_amount_ngn)` |
| Petrol Cost | `petrolCost` | `hub_daily_operations` | `SUM(petrol_purchase_amount_ngn)` |
| Total Energy Cost | `totalEnergyCost` | Computed | `nepaCost + dieselCost + petrolCost` |

## Internet/Water KPIs

| KPI | Field | Source | Computation |
|---|---|---|---|
| Internet Downtime (min) | `internetDowntimeMinutes` | `hub_daily_operations` / `hub_ops_sessions` | Live: `SUM(ended_at - started_at)` from sessions; Historical: `internet_downtime_minutes_derived` |
| Internet Uptime % | `uptimePct` | `InternetControlPanel.tsx` | `(1440 - downtime) / 1440 * 100` |
| Internet Outage Count | `internetOutageCount` | `hub_ops_sessions` | `COUNT(*)` where `session_type = 'internet_outage'` |
| Water Downtime (min) | `waterDowntimeMinutes` | `hub_ops_sessions` | `SUM(ended_at - started_at)` from sessions |
| Water Availability % | `availPct` | `WaterControlPanel.tsx` | `(1440 - downtime) / 1440 * 100` |
| Water Outage Count | `waterOutageCount` | `hub_ops_sessions` | `COUNT(*)` where `session_type = 'water_outage'` |

## Operational Hygiene KPIs

| KPI | Field | Source | Computation |
|---|---|---|---|
| Days Logged | `daysLogged` | `hub_daily_operations` | `COUNT(DISTINCT log_date)` with status ∈ {submitted, approved} |
| Submitted Today | `submittedToday` | `hub_daily_operations` | Count of today's logs with status ∈ {submitted, approved} |
| Draft Today | `draftToday` | `hub_daily_operations` | Count of today's logs with status = 'draft' |
| Unresolved Anomalies | `unresolvedAnomalies` | `hub_operations_anomalies` | `COUNT(*)` where `resolved_at IS NULL` |
| Open Sessions | DataHealthWidget | `hub_ops_sessions` | `COUNT(*)` where `status = 'open'` |
| Missing Logs (7d) | DataHealthWidget | `hub_daily_operations` | Dates without submitted/approved logs in last 7 days |
| Stale Rollups | DataHealthWidget | `hub_daily_operations` | Records where `last_rollup_at` is NULL or >2 hours old |

## Period-over-Period Deltas

| Delta | Fields | Computation |
|---|---|---|
| NEPA Units Δ | `deltas.nepaUnits` | `current - previous` / `previous * 100` |
| Diesel Litres Δ | `deltas.dieselLiters` | Same formula |
| Total Cost Δ | `deltas.totalEnergyCost` | Same formula |
| Generator Hours Δ | `deltas.generatorHours` | Same formula |

## Data Source Strategy

| Scenario | Source | Rationale |
|---|---|---|
| Today or range including today | Live computation via `get_hub_operations_analytics` RPC | Ensures real-time accuracy |
| Fully historical range | `hub_kpi_snapshots` table | Immutable, fast, pre-computed |
| Snapshot miss (historical) | Fallback to live computation | Logged as warning |

## Snapshot Architecture

- **Table:** `hub_kpi_snapshots`
- **Generation:** `generate_hub_kpi_snapshot` RPC, triggered daily at 02:00 UTC
- **Fields:** `kpi_json` (energy/ops metrics), `cost_json` (cost breakdown)
- **Aggregation:** `aggregateSnapshots()` in `useHubOpsKPIs.ts:137-169`
