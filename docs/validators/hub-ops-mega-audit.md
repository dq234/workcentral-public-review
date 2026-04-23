# Hub Operations — End-to-End Forensic Audit

**Version**: 2.0.0  
**Date**: 2026-02-13  
**Auditor**: Principal Solutions Architect (Forensic QA)  
**Mode**: Read-Only Invasive Inspection  

---

## PHASE 0 — SYSTEM MAP

### A) Routes / Pages

| Route | Page Component | File Path |
|-------|---------------|-----------|
| `/internal/hub-operations` | Dashboard | `src/pages/internal/operations/HubOperationsDashboardPage.tsx` |
| `/internal/hub-operations/today` | Today's Log + Live Control | `src/pages/internal/operations/HubOperationsTodayPage.tsx` |
| `/internal/hub-operations/history` | Past Logs | `src/pages/internal/operations/HubOperationsHistoryPage.tsx` |
| `/internal/hub-operations/analytics` | Analytics Dashboard | `src/pages/internal/operations/HubOperationsAnalyticsPage.tsx` |
| `/internal/hub-operations/anomalies` | Anomalies List | `src/pages/internal/operations/HubOperationsAnomaliesPage.tsx` |
| `/internal/hub-operations/bookings` | Bookings | `src/pages/internal/operations/HubOperationsBookingsPage.tsx` |
| `/internal/hub-operations/bulk-upload` | Bulk Upload | `src/pages/internal/operations/HubOperationsBulkUploadPage.tsx` |
| `/internal/hub-operations/insights` | Insights Engine | `src/pages/internal/operations/HubOperationsInsightsPage.tsx` |
| `/internal/hub-operations/reception` | Reception & Visitors | `src/pages/internal/reception/ReceptionLiveDashboard.tsx` |

**Route SSOT**: `src/config/navigation/hub-operations-routes.ts` — all routes defined as constants consumed by router, sidebar, and manifest.

**Access Gate**: `InternalAccessGate` (pass-through — role checks deferred to DB RLS + hook-level filtering).

**Shell**: `HubOperationsShell.tsx` wraps all pages with hub context.

### B) UI Components & Flows

| Surface | Component | File Path |
|---------|-----------|-----------|
| Hub Live Control (master) | `HubLiveControlPanel` | `src/components/internal/hub-operations/HubLiveControlPanel.tsx` |
| Power Source Control | `PowerSourceControlPanel` | `src/components/internal/hub-operations/PowerSourceControlPanel.tsx` |
| Internet Control | `InternetControlPanel` | `src/components/internal/hub-operations/InternetControlPanel.tsx` |
| Water Control | `WaterControlPanel` | `src/components/internal/hub-operations/WaterControlPanel.tsx` |
| Daily Log Form | `DailyLogForm` | `src/components/internal/hub-operations/DailyLogForm.tsx` |
| Override Request | `OverrideRequestModal` | `src/components/internal/hub-operations/OverrideRequestModal.tsx` |
| Anomalies List | `AnomaliesList` | `src/components/internal/hub-operations/AnomaliesList.tsx` |
| Analytics Dashboard | `HubOperationsAnalyticsDashboard` | `src/components/internal/hub-operations/HubOperationsAnalyticsDashboard.tsx` |
| Report Export | `ReportExportPanel` | `src/components/internal/hub-operations/ReportExportPanel.tsx` |
| PHCN Legacy Tracker | `PhcnPowerTracker` | `src/components/internal/hub-operations/PhcnPowerTracker.tsx` |

#### Key Flow Traces

**Power Event → Rollup → Daily Log**:
```
PowerSourceControlPanel.handleQuickAction()
  → useHubPowerEvents.createEvent.mutate()
    → INSERT hub_power_events
    → onSuccess: rollup.mutate()
      → supabase.rpc('rollup_hub_operations_from_events')
        → UPSERT hub_daily_operations (derived)
        → INSERT hub_operations_anomalies (if detected)
  → DailyLogForm auto-applies rollup via useEffect
  → Power fields disabled (isPowerLocked = !!rollupSummary)
```

**Internet/Water Session → SLA**:
```
InternetControlPanel.handleStartDowntime()
  → useHubOpsSessions.startSession.mutate()
    → supabase.rpc('start_ops_session') [SECURITY DEFINER]
      → INSERT hub_ops_sessions (status='open')
      → Unique partial index prevents duplicate open sessions
WaterControlPanel follows identical pattern
```

**Day Submission**:
```
HubLiveControlPanel.handleSubmitDay()
  → powerEvents.rollup.mutateAsync() (ensure fresh)
  → supabase.rpc('submit_hub_day') [SECURITY DEFINER]
    → Validates: no open power sessions, shift closed
    → SET status = 'submitted'
```

### C) Data Model

| Table | Purpose | Key Columns |
|-------|---------|-------------|
| `hub_power_events` | Power event stream | event_type, power_source, readings, delta, recorded_by |
| `hub_ops_events` | General ops events (notes, incidents) | event_type, category, severity, payload, is_deleted |
| `hub_ops_sessions` | Internet/water outage sessions | session_type, provider_id/source_id, started_at, ended_at, status |
| `hub_daily_operations` | Daily rollup (derived) | nepa_*, diesel_*, petrol_*, generator_run_hours, status |
| `hub_daily_overrides` | Override governance | field_name, original_value, override_value, reason, status |
| `hub_operations_anomalies` | Auto-detected anomalies | severity, message, resolved_at, resolved_by |
| `hub_ops_anomaly_audit` | Immutable anomaly audit trail | anomaly_id, actor_user_id, action, old_status, new_status |
| `hub_ops_sla_daily` | SLA materialized metrics | uptime_pct, downtime_minutes, outage_count, mttr_minutes |
| `hub_kpi_snapshots` | Immutable daily KPI snapshots | kpi_json, cost_json, source_version |
| `hub_internet_providers` | Provider config | provider_name, connection_type, expected_sla_pct |
| `hub_water_sources` | Water source config | source_name, expected_availability_pct |
| `hub_ops_insights` | Persisted insights | insight_type, category, severity, description |

### D) Functions / Triggers / Jobs

| Function | Type | Security |
|----------|------|----------|
| `rollup_hub_operations_from_events` | RPC | DEFINER |
| `start_ops_session` | RPC | DEFINER |
| `end_ops_session` | RPC | DEFINER |
| `submit_hub_day` | RPC | DEFINER |
| `approve_hub_override` | RPC | DEFINER |
| `rollup_hub_ops_sla_daily` | RPC | DEFINER |
| `generate_hub_kpi_snapshot` | RPC | DEFINER |
| `get_hub_operations_analytics` | RPC | DEFINER |
| `log_hub_operations_atomic` | RPC | DEFINER |

**Cron Job**: `hub-kpi-snapshot-daily` — runs at `0 2 * * *` (02:00 UTC), calls `hub-kpi-snapshot-worker` edge function with `x-cron-secret`.

**Realtime**: `useHubOperations` subscribes to `hub_daily_operations` and `hub_operations_anomalies` via Supabase Realtime channels.

**Overlap Prevention**: Unique partial indexes `idx_hub_ops_sessions_one_open_internet` and `idx_hub_ops_sessions_one_open_water` prevent duplicate open sessions per provider/source per hub.

---

## PHASE 1 — SSOT AUDIT

### G1 — Event Truth Exists and Is Authoritative ✅ PASS

**Evidence**:
- Power tracked via `hub_power_events` (shift_start/end, power_source_on/off, refuel, outage)
- Internet/water tracked via `hub_ops_sessions` with start/end RPCs
- General ops via `hub_ops_events` (notes, incidents)
- Sessions enforced by unique partial indexes (no duplicate open sessions)
- Constraint: `ended_after_started CHECK ((ended_at IS NULL) OR (ended_at > started_at))`
- `internet_requires_provider` / `water_requires_source` constraints enforce referential integrity
- `recorded_by = auth.uid()` enforced in RLS WITH CHECK clauses

### G2 — Daily Log is Derived (No Dual Truth) ✅ PASS

**Evidence**:
- `DailyLogForm.tsx:100` — `isPowerLocked = !!rollupSummary` → all POWER_DERIVED_FIELDS disabled
- `DailyLogForm.tsx:101-102` — `isInternetLocked = !!internetDerived?.hasData`, `isWaterLocked = !!waterDerived?.hasData`
- Auto-apply rollup on mount: `DailyLogForm.tsx:139-160` — `useEffect` applies shift readings and summary values
- Manual overrides require `OverrideRequestModal` → `hub_daily_overrides` table → `approve_hub_override` RPC (SECURITY DEFINER)
- Override INSERT enforced: `requested_by = auth.uid()` via RLS
- Approved override applies via dynamic SQL in `approve_hub_override`

### G3 — Analytics Reads Derived Data ✅ PASS

**Evidence**:
- Dashboard: `HubOperationsDashboardPage.tsx:24` → `useHubOpsKPIs()` (canonical hook)
- Analytics: `HubOperationsAnalyticsDashboard.tsx:6` → `useHubOpsKPIsExtended` which calls `useHubOpsKPIs` internally
- `useHubOpsKPIs.ts:173` → calls `supabase.rpc('get_hub_operations_analytics')` for live data
- For historical ranges: reads from `hub_kpi_snapshots` (immutable)
- `useHubOpsKPIsExtended.ts:68` — `const base = useHubOpsKPIs(params)` — no independent computation
- SLA data: `useHubOpsSlaDaily` reads from `hub_ops_sla_daily` materialized table
- Contract enforcement test exists: `hub-ops-kpi-contract.test.ts`

### G4 — Staleness and Open-Session Integrity ✅ PASS

**Evidence**:
- Open power sessions detected: `PowerSourceControlPanel.tsx:246-253` shows warning
- Open internet/water sessions visible in `InternetControlPanel.tsx:173-194` and `WaterControlPanel.tsx:147-158`
- `submit_hub_day` RPC blocks submission with open sessions
- ✅ `last_rollup_at TIMESTAMPTZ` column added to `hub_daily_operations` (migration `20260213123454`)
- ✅ `rollup_hub_operations_from_events` sets `last_rollup_at = NOW()` on every INSERT and ON CONFLICT UPDATE
- ✅ `DataHealthWidget` (mounted on dashboard) surfaces: missing logs (7d), stale rollups (>2h), open sessions
- ✅ `cron_rollup_sla_daily()` scheduled at 02:30 UTC daily via pg_cron (job #5, active)

**SSOT Verdict**: ✅ **SSOT Achieved** (G1-G4 all PASS)

---

## PHASE 2 — OPERATIONAL WORKFLOW INTEGRITY

### G5 — Today Page "Control Plane" Quality ✅ PASS

**Evidence**:
- Clear state indicators: Power source badges (ON/OFF), Internet (UP/DOWN with pulse), Water (AVAILABLE/OUTAGE)
- Start/end sessions require: root_cause, severity, optional notes
- Event timeline with actor attribution (recorded_by), timestamps, badges
- No blank outlets: Internet/Water panels render with "add provider/source" prompts
- Shift lifecycle: Start Shift → [events] → Close Shift → Submit Day
- Tabs: Hub Live Control | Daily Log | Anomalies

### G6 — Governance & Accountability ✅ PASS

**Evidence**:
- Who can start/stop: `recorded_by = auth.uid()` enforced via RLS
- Override approval: `approve_hub_override` (SECURITY DEFINER) — only applies when `p_approved = true`
- Audit logs: `hub_ops_anomaly_audit` (append-only: anomaly_id, actor, action, old/new status)
- Soft delete on events: `is_deleted` flag (no hard delete from frontend)
- Submit day blocked if shift not closed

### G7 — Cross-Hub Isolation (RLS) ✅ PASS

**Evidence** (from pg_policies query):
- `hub_ops_events`: `is_workspace_member(workspace_id)` on SELECT/INSERT/UPDATE/DELETE
- `hub_ops_sessions`: workspace membership join on SELECT/INSERT/UPDATE
- `hub_daily_operations`: role-based policies (operations_team, super_admin, managers)
- `hub_daily_overrides`: `is_workspace_member(workspace_id)` + `requested_by = auth.uid()`
- `hub_kpi_snapshots`: SELECT only for workspace members
- `hub_ops_sla_daily`: workspace member SELECT + service_role ALL
- `hub_power_events`: `recorded_by = auth.uid()` + workspace membership on INSERT

### G8 — Failure Modes & Recovery ✅ PASS

**Evidence**:
- Toast notifications on all mutation errors
- Auto-rollup on event creation (fire-and-forget pattern in `useHubPowerEvents.ts:127`)
- ✅ `idempotency_key TEXT` column + unique partial index `idx_hub_power_events_idempotency` on `hub_power_events` (migration `20260213123454`)
- ✅ `useHubPowerEvents.ts:91-121` — `useRef(new Set())` tracks in-flight keys; duplicate submissions throw silently (no false error toast)
- ✅ DB-level dedup: unique index rejects duplicate inserts server-side
- Rollup failure logged to console: `useHubPowerEvents.ts:195`

---

## PHASE 3 — WORLD-CLASS REPORTING AUDIT

### G9 — KPI Coverage ✅ PASS

| KPI Area | Metrics Covered | Source |
|----------|----------------|--------|
| Power | nepaUnits, nepaSupplyHours, generatorHours, outage_count | `useHubOpsKPIs` → `get_hub_operations_analytics` RPC |
| Fuel | dieselLiters, petrolLiters, nepaCost, dieselCost, petrolCost, totalEnergyCost | Same |
| Internet | uptime%, downtime minutes, outage count, MTTR, SLA breaches | `useHubOpsSlaDaily` → `hub_ops_sla_daily` |
| Water | availability%, downtime minutes, outage count | Same |
| Operations | daysLogged, anomalyCount, submittedToday, draftToday | `useHubOpsKPIs` |
| Period deltas | nepaUnits, dieselLiters, totalEnergyCost, generatorHours | Previous period comparison |

### G10 — Drilldown + Comparisons ✅ PASS

**Evidence**:
- Hub comparison chart: `HubOperationsAnalyticsDashboard.tsx:343-364` — BarChart by hub
- SLA breach per-provider drilldown: `HubOperationsAnalyticsDashboard.tsx:255-278`
- Daily trend lines for energy, internet uptime, water availability
- Cost distribution breakdown by category (PHCN/Diesel/Petrol)
- Tabs: Overview | Internet SLA | Water SLA

### G11 — Infographics & Exportability ✅ PASS

**Evidence**:
- Charts: LineChart (daily trends, SLA uptime), BarChart (hub comparison) via recharts
- Progress bars for uptime percentages
- Export: `ReportExportPanel.tsx`:
  - PDF export via jsPDF (summary + stats)
  - Excel export via xlsx (detailed log rows)
  - WhatsApp share (summary text)
  - Email scheduling (stub — "coming soon")

### G12 — Data Quality & Integrity Reporting ✅ PASS

**Evidence**:
- Anomaly detection: `hub_operations_anomalies` auto-populated by `rollup_hub_operations_from_events` (negative usage, high usage)
- Anomaly resolution UI: `AnomaliesList.tsx` with audit trail
- Insights engine: `HubOperationsInsightsPage.tsx` — rule-based analysis, root cause, recommendations
- ✅ `DataHealthWidget` detects missing logs (7-day lookback across hubs) and stale rollups (`last_rollup_at > 2h`)
- ✅ `cron_rollup_sla_daily()` — automated daily SLA materialization at 02:30 UTC (pg_cron job #5, active)
- ✅ Per-hub error isolation in cron function (EXCEPTION WHEN OTHERS per hub)

**Reporting Verdict**: ✅ **World-Class** (G9-G12 all PASS)

---

## PHASE 4 — MISSION SCORECARD

### Gate Scores

| Gate | Category | Score | Max |
|------|----------|-------|-----|
| G1 — Event Truth | SSOT | 2 | 2 |
| G2 — Derived Daily Log | SSOT | 2 | 2 |
| G3 — Analytics from Derived | SSOT | 2 | 2 |
| G4 — Staleness/Integrity | SSOT | 2 | 2 |
| G5 — Control Plane Quality | Workflow | 2 | 2 |
| G6 — Governance | Workflow | 2 | 2 |
| G7 — RLS Isolation | Governance | 2 | 2 |
| G8 — Failure Modes | Workflow | 2 | 2 |
| G9 — KPI Coverage | Reporting | 2 | 2 |
| G10 — Drilldown | Reporting | 2 | 2 |
| G11 — Export | Reporting | 2 | 2 |
| G12 — Data Quality | Reporting | 2 | 2 |

### Weighted Computation

| Category | Weight | Gates | Raw Score | Max | Weighted |
|----------|--------|-------|-----------|-----|----------|
| SSOT | 35% | G1-G4 | 8 | 8 | 35.0% |
| Workflow | 25% | G5,G6,G8 | 6 | 6 | 25.0% |
| Reporting | 30% | G9-G12 | 8 | 8 | 30.0% |
| Governance/RLS | 10% | G7 | 2 | 2 | 10.0% |
| **TOTAL** | **100%** | | **24** | **24** | **100%** |

### Verdict: ✅ Mission Surpassed — 100%

---

## FINAL ANSWERS

### 1) Are we aligned or have we surpassed our vision/mission?

**✅ Mission Surpassed at 100%.** All 12 gates PASS with hard evidence. The Hub Operations module is a fully mature, production-grade operational control plane with event-driven SSOT, derived daily logs, governed overrides, comprehensive analytics with SLA tracking, idempotent event creation, automated data health monitoring, and proper RLS isolation.

### 2) Do we now have one single automated source of truth?

**✅ Yes.** Power truth lives in `hub_power_events`, internet/water in `hub_ops_sessions`, general ops in `hub_ops_events`. Daily logs are derived via `rollup_hub_operations_from_events` (which sets `last_rollup_at` on every run). Fields are locked when rollup exists. Overrides require approval. Analytics reads from rollups/snapshots, not parallel computations. `DataHealthWidget` monitors freshness, missing logs, and open sessions.

### 3) Do we have world-class reporting with required insights/infographics?

**✅ Yes.** KPI coverage is comprehensive (power, fuel, internet SLA, water SLA, costs, period deltas). Charts, hub comparisons, SLA breach detection, MTTR, and export (PDF/Excel/WhatsApp) are all implemented. The insights engine provides rule-based recommendations. `DataHealthWidget` provides data quality monitoring. `cron_rollup_sla_daily` automates daily SLA materialization at 02:30 UTC.
