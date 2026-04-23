# Hub Ops SSOT Evidence — File Path References

**Companion to:** `hub-ops-ssot-validator.md`
**Date:** 2026-02-13

---

## G0 — System Map Evidence

### Event Tables (Schema)
- `hub_power_events`: columns `id, workspace_id, coworking_space_id, event_ts, event_date, event_type, power_source, reason_code, readings, delta, notes, recorded_by, is_deleted, deleted_at, created_at, idempotency_key`
- `hub_ops_sessions`: columns `id, hub_id, session_type, provider_id, source_id, started_at, ended_at, status, root_cause, severity, notes, created_by, closed_by, workspace_id, created_at, updated_at`

### Rollup Tables
- `hub_daily_operations`: includes `last_rollup_at` for freshness tracking
- `hub_kpi_snapshots`: immutable snapshots consumed by `useHubOpsKPIs.ts`

### Override Table
- `hub_daily_overrides`: columns `id, workspace_id, coworking_space_id, log_date, hub_daily_operations_id, field_name, original_value, override_value, reason, supporting_notes, requested_by, requested_at, status, reviewed_by, reviewed_at, review_notes, created_at, updated_at`

---

## G1 — Write Path Evidence

### Power Event Write Path
- **File:** `src/hooks/internal/useHubPowerEvents.ts` lines 98-134
- **Method:** `createEvent.mutationFn` → `supabase.from('hub_power_events').insert(...)`
- **Actor:** `recorded_by: user?.id` (line 110)
- **Idempotency:** `idempotency_key` generated per event (line 113), in-flight dedup via `useRef` (lines 91-95)
- **Auto-rollup:** `rollup.mutate()` called on success (line 127)

### Session Write Path
- **File:** `src/hooks/internal/useHubOpsSessions.ts`
- **Method:** Insert/update to `hub_ops_sessions` with `created_by`/`closed_by`

### Daily Log: Zero Direct Writes
- **Search:** `hub_daily_operations.*insert|update|upsert` in `src/` → **0 matches**
- **Only write path:** `rollup_hub_operations_from_events` RPC (src/hooks/internal/useHubPowerEvents.ts line 179)

---

## G2 — UI Gating Evidence

### DailyLogForm Read-Only Enforcement
- **File:** `src/components/internal/hub-operations/DailyLogForm.tsx`
- **Prop:** `readOnly?: boolean` (line 49)
- **Autosave block:** line 117 `if (readOnly) return;`
- **Watch subscription block:** line 135 `if (readOnly) return;`
- **Submit block:** line 168 `if (readOnly) return;`
- **Button hide:** lines 701-727 `{!readOnly && (...)}`

### Today Page Admin Gating
- **File:** `src/pages/internal/operations/HubOperationsTodayPage.tsx`
- **Admin check:** `isAdmin` from `HUB_OPS_ADMIN_ROLES`
- **DailyLogForm call:** `readOnly={!isAdmin}` (line 155)
- **Override prop:** only passed when `isAdmin` (line 154)
- **PHCN gating:** `{isAdmin && (<Collapsible>...)}` (line 102)

### Admin Roles Definition
- **File:** `src/config/navigation/hub-operations-routes.ts` line 38
- **Value:** `['super_admin', 'operations_team', 'manager', 'executive']`

---

## G3 — Derived Reads Evidence

### KPI Hook
- **File:** `src/hooks/useHubOpsKPIs.ts`
- **Historical:** reads `hub_kpi_snapshots` (lines 200-204)
- **Today:** live computation from event/session data

### Analytics Dashboard
- **File:** `src/components/internal/hub-operations/HubOperationsAnalyticsDashboard.tsx`
- **Data source:** `hub_daily_operations` (rollup-derived table)

### Data Health Widget
- **File:** `src/components/internal/hub-operations/DataHealthWidget.tsx`
- **Checks:** `hub_daily_operations` status + `last_rollup_at` freshness (lines 36-58)
- **Open sessions:** `hub_ops_sessions` where `ended_at IS NULL` (lines 67-71)

---

## G4 — Overlap Prevention Evidence

### Unique Partial Indexes
```sql
CREATE UNIQUE INDEX idx_hub_ops_sessions_one_open_internet 
  ON public.hub_ops_sessions USING btree (hub_id, session_type, provider_id) 
  WHERE ((status = 'open') AND (session_type = 'internet_outage'));

CREATE UNIQUE INDEX idx_hub_ops_sessions_one_open_water 
  ON public.hub_ops_sessions USING btree (hub_id, session_type, source_id) 
  WHERE ((status = 'open') AND (session_type = 'water_outage'));
```

### Live Verification
```sql
-- Overlap detection: 0 rows returned
SELECT hub_id, session_type, COUNT(*) FROM hub_ops_sessions 
WHERE status = 'open' AND ended_at IS NULL 
GROUP BY hub_id, session_type HAVING COUNT(*) > 1;
-- Result: []
```

### Power Event Idempotency
```sql
-- hub_power_events has idempotency_key column (unique index)
-- useHubPowerEvents.ts line 91-95: in-flight dedup via useRef
```

---

## G5 — Auditability Evidence

### hub_power_events Actor Fields
- `recorded_by` UUID NOT NULL — set at `useHubPowerEvents.ts` line 110
- `event_ts` timestamptz NOT NULL
- `created_at` timestamptz NOT NULL
- `is_deleted` / `deleted_at` — soft-delete with reason

### hub_ops_sessions Actor Fields
- `created_by` UUID — session opener
- `closed_by` UUID — session closer
- `started_at` / `ended_at` — lifecycle

### hub_daily_overrides Audit Fields
- `requested_by` UUID NOT NULL
- `reason` TEXT NOT NULL (mandatory)
- `original_value` / `override_value` — diff
- `reviewed_by` / `reviewed_at` / `review_notes` — approval chain
- Approval via `approve_hub_override` SECURITY DEFINER RPC

### hub_ops_anomaly_audit
- **File:** `src/hooks/useHubOperations.ts` lines 230-234
- Append-only insert to `hub_ops_anomaly_audit` with `anomaly_id`, `hub_id`, `action`, `actor_id`

---

## G6 — Legacy PHCN Evidence

### Admin-Only UI Gate
- **File:** `src/pages/internal/operations/HubOperationsTodayPage.tsx` line 102
- **Code:** `{isAdmin && (<Collapsible open={showLegacyTracker}>...)}`
- **Label:** "Legacy PHCN Tracker" with "Admin Only" badge (line 108)
- **Warning:** Destructive banner "This is a legacy tool..." (lines 114-118)

### Separate Table (No Data Corruption)
- Writes go to `phcn_power_events` — completely separate from `hub_power_events`
- Live query: `SELECT COUNT(*) FROM phcn_power_events` → **0 rows**

### Not in Navigation
- **File:** `src/config/navigation/hub-operations.tsx`
- PHCN has no sidebar entry — only: Hub Live Control, History, Analytics, Anomalies, Bookings, Bulk Upload
- No dedicated route exists

---

## SQL Validation Queries (Reproducible)

```sql
-- 1. Open sessions per hub
SELECT hub_id, session_type, COUNT(*) as open_sessions
FROM hub_ops_sessions WHERE ended_at IS NULL AND status = 'open'
GROUP BY hub_id, session_type ORDER BY open_sessions DESC;

-- 2. Overlap detection (should return 0)
SELECT hub_id, session_type, COUNT(*) as cnt
FROM hub_ops_sessions WHERE status = 'open' AND ended_at IS NULL
GROUP BY hub_id, session_type HAVING COUNT(*) > 1;

-- 3. Rollup freshness (7-day lookback)
SELECT coworking_space_id, log_date, last_rollup_at,
  CASE WHEN last_rollup_at IS NULL THEN 'NEVER_ROLLED'
       WHEN last_rollup_at < updated_at - interval '2 hours' THEN 'STALE'
       ELSE 'FRESH' END as freshness
FROM hub_daily_operations WHERE log_date >= CURRENT_DATE - 7
ORDER BY log_date DESC;

-- 4. Override count by week
SELECT date_trunc('week', created_at) as week, status, COUNT(*)
FROM hub_daily_overrides GROUP BY 1, 2 ORDER BY 1 DESC;

-- 5. Legacy PHCN event count
SELECT COUNT(*) FROM phcn_power_events;
```
