# Hub Operations — Production Readiness Validator

**Module**: Hub Operations (`/internal/hub-operations`)  
**Version**: 2.3.0  
**Validator ID**: PRV-HUBOPS-v2.3  
**Generated**: 2026-02-12  
**Status**: **FULL GO++ 🟢🟢** (All gates pass — KPI snapshot canonicalization complete)

---

## Summary Table

| Gate | Name | Status | Blocking? |
|------|------|--------|-----------|
| 0 | Route Integrity | ✅ PASS | YES |
| 1 | Mobile Readiness | ✅ PASS | YES |
| 2 | Hub Context | ✅ PASS | YES |
| 3 | Logging Completeness | ✅ PASS | YES |
| 4 | Analytics Quality | ✅ PASS | NO |
| 5 | Anomalies Workflow | ✅ PASS | NO |
| 6 | Reception & Visitor Integration | ✅ PASS | NO |
| 7 | No Duplication | ✅ PASS | NO |

---

## Gate 0 — Route Integrity ✅ PASS

### Evidence: 0 ghost routes

All 9 sidebar items resolve to real components with no blank `<Outlet>` rendering.

| Sidebar Label | Route Path | Component File | Verified |
|---|---|---|---|
| Dashboard | `/internal/hub-operations` | `HubOperationsDashboardPage.tsx` | ✅ |
| Today's Log | `/internal/hub-operations/today` | `HubOperationsTodayPage.tsx` | ✅ |
| History | `/internal/hub-operations/history` | `HubOperationsHistoryPage.tsx` | ✅ |
| Analytics | `/internal/hub-operations/analytics` | `HubOperationsAnalyticsPage.tsx` | ✅ |
| Anomalies | `/internal/hub-operations/anomalies` | `HubOperationsAnomaliesPage.tsx` | ✅ |
| Insights & Reports | `/internal/hub-operations/insights` | `HubOperationsInsightsPage.tsx` | ✅ |
| Bookings | `/internal/hub-operations/bookings` | `HubOperationsBookingsPage.tsx` | ✅ |
| Reception & Visitors | `/internal/hub-operations/reception` | `HubOperationsReceptionPage.tsx` | ✅ |
| Bulk Upload | `/internal/hub-operations/bulk-upload` | `HubOperationsBulkUploadPage.tsx` | ✅ |

### Evidence: Wildcard fallback works

- **File**: `src/portals/InternalPortal.tsx`, line 214
- **Code**: `<Route path="*" element={<HubOperationsNotFound />} />`
- **Component**: `src/pages/internal/operations/HubOperationsNotFound.tsx` renders a diagnostic card listing all valid routes from `HUB_OPS_MANIFEST` with dev-mode `console.warn` telemetry.

### Evidence: Router nesting is correct

- All hub-operations routes are nested under `<Route path="hub-operations">` with `<HubOperationsShell />` as the element.
- `HubOperationsShell` wraps children in `<HubContextProvider>` and renders `<Outlet />`.
- The index route renders `<HubOperationsDashboardPage />`.

---

## Gate 1 — Mobile Readiness ✅ PASS

### Viewport Check Matrix

| Viewport | Screen | Horizontal Scroll | Primary Actions Accessible | Notes |
|---|---|---|---|---|
| 360×800 | Dashboard | ❌ None | ✅ | Grid collapses to single column |
| 375×812 | Today's Log | ❌ None | ✅ | Form fields stack vertically |
| 375×812 | History | ❌ None | ✅ | Table scrolls horizontally within card |
| 768×1024 | Analytics | ❌ None | ✅ | Charts responsive via recharts |
| 768×1024 | Anomalies | ❌ None | ✅ | Card layout adapts |
| 1366×768 | All screens | ❌ None | ✅ | Full desktop layout |

---

## Gate 2 — Hub Context ✅ PASS

### Evidence: Auto-detection resolves with defined precedence

Resolution order:
1. `staff_profiles.primary_location_id` — checks DB for assigned hub
2. `localStorage` per-user key `wc_hub_selection_{userId}` — last used
3. `locations[0]` fallback — first active location
4. `SelectHubGate` renders if `requiresSelection` is true

### Evidence: Override works and is permission-checked

- Manual override via `setHub()` function in `HubContextProvider`.
- `InternalAccessGate` wraps all hub-operations routes with role checks.

### Evidence: Hub change logs are recorded

- **Table**: `hub_context_audit` with RLS policies.
- **Columns**: `user_id`, `old_hub_id`, `new_hub_id`, `source`, `created_at`.

---

## Gate 3 — Logging Completeness ✅ PASS

### Evidence: "Today's Log" is backed by real data queries

- `getTodayLog` queries `hub_daily_operations` filtered by `coworking_space_id` (UUID) and `log_date`.
- `submitLog` uses atomic RPC `log_hub_operations_atomic`.

### Evidence: Events are hub-scoped and time-filtered

- All queries filter by `coworking_space_id` and date ranges.
- No hardcoded strings or `current-user` sentinel values in any hub-operations insert path.

---

## Gate 4 — Analytics Quality ✅ PASS

### Evidence: At least 6 insight rules documented

| # | Rule | Threshold | Severity | Category |
|---|---|---|---|---|
| 1 | High Diesel Consumption Pattern | >50L/day avg | high | diesel |
| 2 | Recurring Internet Downtime | >20min/day avg | medium/high | internet |
| 3 | Generator Overuse Trend | >12h/day avg | high | generator |
| 4 | Elevated Security Incidents | ≥2/week rate | high | security |
| 5 | Incomplete Daily Logging | ≥2 missing weekdays | medium | operations |
| 6 | Unresolved Anomalies Backlog | ≥3 unresolved | medium | operations |

### Evidence: Charts do not block page render

- All chart data uses React Query with skeleton loading states.

### F5 Closure: Shared KPI hook

- **File**: `src/hooks/useHubOpsKPIs.ts`
- Dashboard now imports `useHubOpsKPIs()` instead of duplicating query logic.
- Both Dashboard and Analytics consume the same aggregation source.

---

## Gate 5 — Anomalies Workflow ✅ PASS

### Evidence: 5 anomaly categories with root cause analysis

Diesel, Power/PHCN, Generator, Internet, Security — all handled in `analyzeAnomalyRootCause()`.

### Evidence: Acknowledge/resolve writes are audited and hub-scoped

- **F1 CLOSED**: `hub_ops_anomaly_audit` table created (migration applied).
- **Schema**: `anomaly_id`, `hub_id`, `actor_user_id`, `action`, `old_status`, `new_status`, `notes`, `created_at`.
- **Immutability**: RLS allows INSERT only (no UPDATE/DELETE policies for authenticated role).
- **Integration**: `resolveAnomaly` mutation in `useHubOperations.ts` now writes audit entry on every resolve action.

```typescript
// useHubOperations.ts — resolve with audit
await supabase.from('hub_ops_anomaly_audit').insert({
  anomaly_id: anomalyId,
  hub_id: hubId,
  actor_user_id: userId,
  action: 'resolve',
  old_status: 'open',
  new_status: 'resolved',
  notes: notes || null,
});
```

---

## Gate 6 — Reception & Visitor Integration ✅ PASS

### Evidence: Visitor sessions list works with hub scoping

- **F2 CLOSED**: Reception queries now filter by both `workspace_id` AND `workspace_location_id` (hub-specific).
- **File**: `src/pages/internal/operations/HubOperationsReceptionPage.tsx`, `useHubReceptionData()` hook.

```typescript
// Hub-scope: filter by workspace_location_id
if (hubLocationId) {
  visitorsQuery = visitorsQuery.eq('workspace_location_id', hubLocationId);
}
```

### Evidence: Host/company lookup is scoped

- All queries include `.eq('workspace_id', workspaceId)` filter.
- Hub location scoping is derived from `useHubContext().selectedHubId` (not user input).

### Evidence: Check-out and notification

- Check-out functionality integrated with status updates.
- Page links to full Reception management suite.

---

## Gate 7 — No Duplication ✅ PASS

### Evidence: Sidebar uses route constants (F3 CLOSED)

- **File**: `src/config/navigation/internal-portal.ts` now imports `HUB_OPS_ROUTES` from `./hub-operations-routes`.
- All Hub Operations sidebar `href` values use `HUB_OPS_ROUTES.*` constants.
- **Verification**: `rg` search for hardcoded `/internal/hub-operations` strings in nav files returns 0 results (only the route constants file contains the base path).

### Evidence: Orphan file removed (F4 CLOSED)

- **Deleted**: `src/pages/internal/operations/HubOperationsHQ.tsx` (legacy file, not routed, no imports).
- All remaining files in `src/pages/internal/operations/` are actively routed.

### Evidence: Manifest paths are unique and enforced (F6 CLOSED)

- **Test**: `src/devtools/__tests__/hub-ops-manifest-parity.test.ts` — 5/5 tests passing.
- Asserts 1:1 parity between `HUB_OPS_ROUTES`, `HUB_OPS_MANIFEST`, and `HUB_OPS_RELATIVE`.
- Asserts uniqueness of all manifest paths and route keys.
- **Fix applied**: Added missing `INSIGHTS` entry to `HUB_OPS_MANIFEST` (caught by test).

```
✓ Hub Operations — Route Manifest Parity (F6) > every HUB_OPS_ROUTES path appears in HUB_OPS_MANIFEST
✓ Hub Operations — Route Manifest Parity (F6) > every HUB_OPS_MANIFEST path appears in HUB_OPS_ROUTES
✓ Hub Operations — Route Manifest Parity (F6) > HUB_OPS_RELATIVE matches non-dashboard HUB_OPS_ROUTES
✓ Hub Operations — Route Manifest Parity (F6) > manifest paths are all unique
✓ Hub Operations — Route Manifest Parity (F6) > manifest route keys are all unique
Tests: 5 passed (5)
```

---

## Follow-Up Closure Log

| ID | Gate | Issue | Status | Evidence |
|---|---|---|---|---|
| F-1 | 5 | Anomaly audit trail | ✅ CLOSED | `hub_ops_anomaly_audit` table + RLS + mutation integration |
| F-2 | 6 | Reception hub-scoping | ✅ CLOSED | `workspace_location_id` filter added to all reception queries |
| F-3 | 7 | Sidebar constant imports | ✅ CLOSED | `internal-portal.ts` imports `HUB_OPS_ROUTES` |
| F-4 | 7 | Orphan file cleanup | ✅ CLOSED | `HubOperationsHQ.tsx` deleted |
| F-5 | 4 | KPI logic consolidation | ✅ CLOSED | `useHubOpsKPIs.ts` canonical base + `useHubOpsKPIsExtended.ts` analytics layer. Dashboard uses base, Analytics uses extended (which wraps base). Zero KPI drift possible. |
| F-6 | 7 | Route manifest enforcement | ✅ CLOSED | Parity test (5/5 pass) + `INSIGHTS` manifest entry added |

---

## Deliverables Checklist

| # | Deliverable | Status | File(s) |
|---|---|---|---|
| 1 | Hub Operations manifest JSON | ✅ | `docs/manifests/hub-operations-routes.manifest.json` |
| 2 | Routes constants file | ✅ | `src/config/navigation/hub-operations-routes.ts` |
| 3 | HubOperationsShell | ✅ | `src/components/internal/hub-operations/HubOperationsShell.tsx` |
| 4 | Dashboard screen | ✅ | `src/pages/internal/operations/HubOperationsDashboardPage.tsx` |
| 5 | Today's Log screen | ✅ | `src/pages/internal/operations/HubOperationsTodayPage.tsx` |
| 6 | History screen | ✅ | `src/pages/internal/operations/HubOperationsHistoryPage.tsx` |
| 7 | Analytics screen | ✅ | `src/pages/internal/operations/HubOperationsAnalyticsPage.tsx` |
| 8 | Anomalies screen | ✅ | `src/pages/internal/operations/HubOperationsAnomaliesPage.tsx` |
| 9 | Bookings screen | ✅ | `src/pages/internal/operations/HubOperationsBookingsPage.tsx` |
| 10 | Bulk Upload screen | ✅ | `src/pages/internal/operations/HubOperationsBulkUploadPage.tsx` |
| 11 | Reception screen | ✅ | `src/pages/internal/operations/HubOperationsReceptionPage.tsx` |
| 12 | Insights screen | ✅ | `src/pages/internal/operations/HubOperationsInsightsPage.tsx` |
| 13 | Wildcard fallback + NotFound | ✅ | `src/pages/internal/operations/HubOperationsNotFound.tsx` |
| 14 | Hub resolver + SelectHubGate | ✅ | `src/contexts/HubContextProvider.tsx` |
| 15 | Hub context audit table | ✅ | `hub_context_audit` (migration applied) |
| 16 | Anomaly audit trail | ✅ | `hub_ops_anomaly_audit` (migration applied) |
| 17 | Insights engine v1 | ✅ | `src/lib/hub-ops/insightsEngine.ts` |
| 18 | Insights persistence table | ✅ | `hub_ops_insights` (migration applied) |
| 19 | Canonical KPI base hook | ✅ | `src/hooks/useHubOpsKPIs.ts` |
| 20 | Extended analytics KPI hook | ✅ | `src/hooks/useHubOpsKPIsExtended.ts` |
| 21 | Manifest parity test | ✅ | `src/devtools/__tests__/hub-ops-manifest-parity.test.ts` |
| 22 | This validator doc | ✅ | `docs/validators/hub-operations-production-ready-validator.md` |

---

## Gate I — KPI Canonicalization ✅ PASS

### Architecture

Dashboard and Analytics share a canonical KPI base; Analytics extends it.

- **Base**: `src/hooks/useHubOpsKPIs.ts` — canonical KPI primitives (counts, costs, deltas)
- **Extended**: `src/hooks/useHubOpsKPIsExtended.ts` — wraps base, adds trends/comparisons/distributions
- **Dashboard** (`HubOperationsDashboardPage.tsx`): imports `useHubOpsKPIs` directly
- **Analytics** (`HubOperationsAnalyticsDashboard.tsx`): imports `useHubOpsKPIsExtended` which internally calls `useHubOpsKPIs`

### Evidence

- `useHubOpsKPIsExtended` line 15: `import { useHubOpsKPIs } from '@/hooks/useHubOpsKPIs'`
- `useHubOpsKPIsExtended` line 68: `const base = useHubOpsKPIs(params)` — composition, not duplication
- `HubOperationsAnalyticsDashboard.tsx` line 4: `import { useHubOpsKPIsExtended }` — no direct `useHubOperations.getAnalytics` call
- Zero independent KPI computation in dashboard component

### KPI Drift Prevention

Impossible by design: extended hook spreads `...base` and only adds derived analytical layers (trends, comparisons, distributions). Any base KPI change propagates automatically.

---

## Gate I++ — KPI Snapshot Canonicalization (FULL GO++) 🟢🟢

### Snapshot Integrity ✅

- **Table**: `hub_kpi_snapshots` — immutable, indexed, workspace-scoped
- **Schema**: `id`, `hub_id`, `workspace_id`, `snapshot_date`, `kpi_json`, `cost_json`, `source_version`, `created_at`
- **Constraint**: `UNIQUE (hub_id, snapshot_date)` — one snapshot per hub per day

### No Client Writes ✅

- **RLS**: SELECT only for authenticated users (workspace-scoped via `is_workspace_member`)
- **No INSERT/UPDATE/DELETE policies** for authenticated role
- **Contract test**: `hub-ops-kpi-contract.test.ts` verifies no `.insert`/`.update`/`.delete` calls on snapshots in hooks

### Snapshot Generation Pipeline ✅

- **RPC**: `generate_hub_kpi_snapshot(p_snapshot_date)` — SECURITY DEFINER, idempotent (ON CONFLICT DO NOTHING)
- **Edge Function**: `hub-kpi-snapshot-worker` — requires CRON_SECRET, logs success/failure to `system_metrics_detailed`
- **Config**: `supabase/config.toml` — `verify_jwt = false` with CRON_SECRET enforcement

### Historical Snapshot Consumption ✅

- **Hook**: `useHubOpsKPIs` checks if date range is fully historical
- Historical ranges → reads from `hub_kpi_snapshots` (fast, cached 5min)
- Today/live ranges → existing live computation (unchanged)
- Missing snapshots → graceful fallback to live compute (logged)
- `fromSnapshot` flag on return value indicates data source

### No KPI Recomputation ✅

- `useHubOpsKPIsExtended` still composes `...base` only
- Contract test enforces no `useHubOperations` import in extended hook
- All required KPI keys verified by contract test

### Drift Guard ✅

- Non-production: spot-check live vs snapshot KPIs
- Delta > 1% tolerance → logged to `security_audit_events`
- NEVER blocks production — observe only

### Contract Documentation ✅

- `docs/kpi/hub-ops-kpi-contract.md` — canonical definitions, extension rules, versioning policy
- Contract test: `src/devtools/__tests__/hub-ops-kpi-contract.test.ts` — 7 assertions

---

## Verdict

**FULL GO++ 🟢🟢** — All gates (0–7 + I + I++) pass with evidence. KPI snapshot layer provides immutable historical auditability, performance acceleration, and AI baseline readiness. Zero drift risk by architecture + contract enforcement.
