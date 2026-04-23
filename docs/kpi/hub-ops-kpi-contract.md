# Hub Operations KPI Contract

**Version**: 2.3.0 (FULL GO++)  
**Owner**: Platform Architecture  
**Last Updated**: 2026-02-12

---

## 1. Canonical KPI Definitions

All Hub Operations KPIs originate from a single source: `useHubOpsKPIs` (`src/hooks/useHubOpsKPIs.ts`).

| KPI Key | Type | Unit | Source |
|---------|------|------|--------|
| `nepaUnits` | number | kWh | `hub_daily_operations.nepa_units_consumed` |
| `nepaSupplyHours` | number | hours | `hub_daily_operations.nepa_supply_hours` |
| `dieselLiters` | number | liters | `hub_daily_operations.diesel_liters_used` |
| `petrolLiters` | number | liters | `hub_daily_operations.petrol_liters_used` |
| `generatorHours` | number | hours | `hub_daily_operations.generator_hours` |
| `nepaCost` | number | NGN | `hub_daily_operations.nepa_cost` |
| `dieselCost` | number | NGN | `hub_daily_operations.diesel_cost` |
| `petrolCost` | number | NGN | `hub_daily_operations.petrol_cost` |
| `totalEnergyCost` | number | NGN | Computed: nepaCost + dieselCost + petrolCost |
| `daysLogged` | number | count | Aggregated from submitted/approved logs |
| `anomalyCount` | number | count | From `hub_operations_anomalies` |
| `internetDowntimeMinutes` | number | minutes | `hub_daily_operations.internet_downtime_minutes` |

### Legacy Aliases (Backward Compatibility)

| Alias | Maps To | Status |
|-------|---------|--------|
| `weeklyNepaUnits` | `nepaUnits` | @deprecated |
| `weeklyDieselLiters` | `dieselLiters` | @deprecated |
| `weeklyGenHours` | `generatorHours` | @deprecated |
| `weeklyCost` | `totalEnergyCost` | @deprecated |

**Rule**: Aliases MUST NOT be removed without a major version bump and migration guide.

---

## 2. Hook Architecture

```
┌─────────────────────────┐
│   useHubOpsKPIs         │  ← Canonical base (Dashboard)
│   (base KPI primitives) │
└──────────┬──────────────┘
           │ composition
           ▼
┌─────────────────────────────┐
│   useHubOpsKPIsExtended     │  ← Analytics layer
│   { ...base,                │
│     dailyTrend,             │
│     hubComparisons,         │
│     costDistribution }      │
└─────────────────────────────┘
```

### Rules

1. **Dashboard** imports `useHubOpsKPIs` directly
2. **Analytics** imports `useHubOpsKPIsExtended` which MUST call `useHubOpsKPIs` internally
3. **No component** may independently query `hub_daily_operations` for KPI aggregation
4. **Extended hook** MUST spread `...base` and only add derived layers

---

## 3. Snapshot Lifecycle

### Table: `hub_kpi_snapshots`

| Column | Type | Description |
|--------|------|-------------|
| `id` | UUID | PK |
| `hub_id` | UUID | FK to coworking_spaces |
| `workspace_id` | UUID | Tenant scope |
| `snapshot_date` | DATE | Snapshot date (unique per hub) |
| `kpi_json` | JSONB | All KPI values |
| `cost_json` | JSONB | Cost breakdown |
| `source_version` | TEXT | E.g. `generate_hub_kpi_snapshot@v1.0.0` |
| `created_at` | TIMESTAMPTZ | Immutable creation time |

### Security

- **RLS**: SELECT only for workspace members
- **INSERT/UPDATE/DELETE**: Service role only (no authenticated policies)
- **Client writes**: FORBIDDEN — enforced by RLS and contract test

### Generation

- **RPC**: `generate_hub_kpi_snapshot(p_snapshot_date DATE)` — SECURITY DEFINER
- **Edge Function**: `hub-kpi-snapshot-worker` — requires `CRON_SECRET` header
- **Schedule**: Daily at 02:00 (via `pg_cron`)
- **Idempotency**: `ON CONFLICT (hub_id, snapshot_date) DO NOTHING`

### Consumption

- `useHubOpsKPIs` checks if the date range is fully historical
- If yes AND snapshots exist → reads from `hub_kpi_snapshots`
- If no or missing → falls back to live computation (logged)
- `fromSnapshot` flag indicates data source

---

## 4. Extension Rules

To add a new KPI:
1. Add the field to `HubOpsKPIs` interface in `useHubOpsKPIs.ts`
2. Populate it in the `useMemo` computation
3. Add it to `generate_hub_kpi_snapshot` RPC's `kpi_json` builder
4. Update this contract document
5. Add the key to the contract test's `requiredKeys` array

To deprecate a KPI:
1. Add `@deprecated` JSDoc annotation
2. Create an alias in the return object
3. Keep the alias for at least 2 minor versions
4. Update this document

---

## 5. Versioning Policy

| Change Type | Version Bump | Migration Required |
|-------------|-------------|-------------------|
| New KPI added | Minor (2.x.0) | No |
| KPI renamed | Minor + alias | No |
| KPI removed | Major (3.0.0) | Yes |
| Snapshot schema change | Minor | Migration SQL |
| Computation logic change | Patch (2.x.x) | Snapshot regeneration |

---

## 6. Drift Guard (Non-Production)

In dev/staging environments, a daily spot-check compares:
- Live-computed KPI for 1 random hub
- Snapshot KPI for the same hub/date

If delta > 1% tolerance → logged to `security_audit_events` as `kpi_snapshot_drift`.

**This guard NEVER blocks production** — observe only.
