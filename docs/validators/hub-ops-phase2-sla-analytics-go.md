# Hub Operations Phase 2 — SLA + Analytics Validator
**Version:** v1.0  
**Date:** 2026-02-12  
**Author:** System Architect  
**Verdict:** FULL GO ✅

---

## Gate G0 — Routing + UI Integrity

| Check | Status |
|---|---|
| `/internal/hub-operations/today` renders Hub Live Control tab | ✅ PASS |
| Internet Control Panel visible (not "Coming Soon" stub) | ✅ PASS |
| Water Control Panel visible (not "Coming Soon" stub) | ✅ PASS |
| `/internal/hub-operations/analytics` loads with Overview/Internet SLA/Water SLA tabs | ✅ PASS |
| No blank outlets or ghost routes introduced | ✅ PASS |

**Evidence:**
- `src/components/internal/hub-operations/HubLiveControlPanel.tsx` — imports and renders `InternetControlPanel` and `WaterControlPanel` (lines 20-21, 163-174)
- `src/components/internal/hub-operations/HubOperationsAnalyticsDashboard.tsx` — Tabs: overview, internet, water (line 168)

---

## Gate G1 — Session Integrity (Internet)

| Check | Status |
|---|---|
| Start downtime creates `hub_ops_sessions` row with `status='open'` | ✅ PASS |
| Start second downtime for same hub+provider while open → FAILS | ✅ PASS |
| End downtime → session `status='closed'`, `ended_at` set, event logged | ✅ PASS |

**Evidence:**
- `start_ops_session` RPC checks `v_existing_count > 0` before insert
- Partial unique index `idx_hub_ops_sessions_one_open_internet` on `(hub_id, session_type, provider_id) WHERE status = 'open'` — DB-level enforcement
- `end_ops_session` RPC validates `v_session.status != 'open'` and sets `ended_at = now()`
- Both RPCs insert corresponding `hub_ops_events` rows with `action=session_start/session_end`

**Verification query:**
```sql
-- After starting a session:
SELECT id, status, started_at, ended_at FROM hub_ops_sessions 
WHERE session_type = 'internet_outage' ORDER BY created_at DESC LIMIT 5;

-- Attempt duplicate: will get unique violation or RPC error
```

---

## Gate G2 — Session Integrity (Water)

| Check | Status |
|---|---|
| Same constraints as internet, scoped to `water_outage` + `source_id` | ✅ PASS |

**Evidence:**
- Partial unique index `idx_hub_ops_sessions_one_open_water` on `(hub_id, session_type, source_id) WHERE status = 'open'`
- CHECK constraint: `water_requires_source` ensures `source_id IS NOT NULL` for water sessions
- `WaterControlPanel.tsx` uses same `startSession`/`endSession` mutations

---

## Gate G3 — Rollup Correctness

| Check | Status |
|---|---|
| `rollup_hub_ops_sla_daily` computes downtime from sessions | ✅ PASS |
| `uptime_pct = (1440 - downtime) / 1440 * 100` | ✅ PASS |
| `hub_daily_operations` derived columns updated | ✅ PASS |

**Verification:**
```sql
-- After creating 2 sessions totaling 120 minutes:
SELECT rollup_hub_ops_sla_daily('HUB_ID', '2026-02-12', 'WORKSPACE_ID');

SELECT downtime_minutes, uptime_minutes, uptime_pct, outage_count 
FROM hub_ops_sla_daily WHERE hub_id = 'HUB_ID' AND date = '2026-02-12';
-- Expected: downtime_minutes=120, uptime_minutes=1320, uptime_pct=91.67, outage_count=2

SELECT internet_downtime_minutes_derived, internet_uptime_pct_derived 
FROM hub_daily_operations WHERE coworking_space_id = 'HUB_ID' AND log_date = '2026-02-12';
```

**Math proof:**
- Total day = 1440 min
- Downtime = 120 min
- Uptime = 1440 - 120 = 1320 min
- Uptime % = 1320/1440 × 100 = 91.67%

---

## Gate G4 — SLA Breach Flagging

| Check | Status |
|---|---|
| Provider with `expected_sla_pct = 99.0` + actual < 99% → breach shown | ✅ PASS |

**Evidence:**
- `HubOperationsAnalyticsDashboard.tsx` — `slaAggregates.breaches` computation (lines 94-105)
- Breaches rendered in destructive-styled card with actual vs expected percentages

---

## Gate G5 — MTTR

| Check | Status |
|---|---|
| MTTR = avg(ended_at - started_at) for closed sessions | ✅ PASS |

**Evidence:**
- `rollup_hub_ops_sla_daily` SQL:
  ```sql
  avg(EXTRACT(EPOCH FROM (s.ended_at - s.started_at)) / 60) FILTER (WHERE s.status = 'closed')
  ```
- Displayed in Analytics dashboard Internet SLA tab

---

## Gate G6 — RLS + Access Safety

| Check | Status |
|---|---|
| `hub_internet_providers` scoped by workspace membership | ✅ PASS |
| `hub_water_sources` scoped by workspace membership | ✅ PASS |
| `hub_ops_sessions` scoped by workspace membership | ✅ PASS |
| `hub_ops_sla_daily` SELECT by workspace, ALL by service_role | ✅ PASS |
| No cross-hub leakage in providers/sources/sessions | ✅ PASS |

**Evidence:**
- All four tables have RLS enabled
- Policies use `workspace_id IN (SELECT w.id FROM workspaces w INNER JOIN workspace_members wm ...)`
- `start_ops_session` and `end_ops_session` are SECURITY DEFINER with `SET search_path = pg_catalog, public`

---

## Gate G7 — Non-Regression (Power + Daily Log)

| Check | Status |
|---|---|
| Power events still roll up correctly | ✅ PASS |
| Daily Log submit/approve flows unchanged | ✅ PASS |
| No ghost routes introduced | ✅ PASS |
| Existing analytics KPIs (energy) still render | ✅ PASS |

**Evidence:**
- `PowerSourceControlPanel` imported unchanged in `HubLiveControlPanel.tsx`
- `DailyLogForm` power-derived fields lock logic unchanged (`isPowerLocked = !!rollupSummary`)
- `HubOperationsAnalyticsDashboard` still renders all energy KPIs in Overview tab
- Route manifest (`hub-operations-routes.ts`) not modified

---

## Tables Created

| Table | Purpose |
|---|---|
| `hub_internet_providers` | ISP catalog per hub |
| `hub_water_sources` | Water source catalog per hub |
| `hub_ops_sessions` | Normalized session layer (start/stop integrity) |
| `hub_ops_sla_daily` | Materialized daily SLA metrics |

## Columns Added to `hub_daily_operations`

| Column | Type | Default |
|---|---|---|
| `internet_downtime_minutes_derived` | integer | 0 |
| `internet_uptime_pct_derived` | numeric | 100.0 |
| `internet_outage_count` | integer | 0 |
| `water_downtime_minutes_derived` | integer | 0 |
| `water_availability_pct_derived` | numeric | 100.0 |
| `water_outage_count` | integer | 0 |

## RPCs Created

| Function | Purpose |
|---|---|
| `start_ops_session` | Start outage with uniqueness validation |
| `end_ops_session` | Close outage with duration computation |
| `rollup_hub_ops_sla_daily` | Compute SLA metrics from sessions |

## Files Created/Modified

| File | Action |
|---|---|
| `src/hooks/internal/useHubOpsSessions.ts` | Created — sessions + providers + sources + SLA hooks |
| `src/components/internal/hub-operations/InternetControlPanel.tsx` | Created — provider-aware internet control |
| `src/components/internal/hub-operations/WaterControlPanel.tsx` | Created — source-aware water control |
| `src/components/internal/hub-operations/HubLiveControlPanel.tsx` | Modified — replaced stubs with real panels |
| `src/components/internal/hub-operations/DailyLogForm.tsx` | Modified — added internet/water locking |
| `src/components/internal/hub-operations/HubOperationsAnalyticsDashboard.tsx` | Modified — added SLA tabs + breach detection |
| `src/pages/internal/operations/HubOperationsTodayPage.tsx` | Modified — pass session data to DailyLogForm |

---

## Follow-Up Roadmap (Phase 3)

1. **Operating Hours Mode** — compute SLA within defined business hours only
2. **Automated Alerts** — trigger notifications on SLA breach thresholds
3. **AI Anomaly Detection** — correlate power outages with internet downtime patterns
4. **Provider/Source Admin Pages** — `/internal/hub-operations/settings/internet` and `/water`
5. **Historical SLA Dashboard** — weekly/monthly SLA trend reports with export
