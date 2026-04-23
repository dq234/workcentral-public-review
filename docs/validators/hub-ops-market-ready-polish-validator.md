# Hub Ops Market-Ready Polish — Mini-Validator

**Generated:** 2026-02-15
**Patch Scope:** 4 PARTIAL → PASS upgrades (G10, G16, G21, G22)

---

## P1 — Provider Disable Enforcement: ✅ PASS

**Implementation:**
- `useHubOpsSessions.ts`: `toggleProviderActive` mutation added (`.update({ is_active })` on `hub_internet_providers`)
- `useHubOpsSessions.ts`: `toggleSourceActive` mutation added (`.update({ is_active })` on `hub_water_sources`)
- `useHubOpsSessions.ts`: `allProviders` / `allSources` queries (no `is_active` filter) for admin "Manage" modal
- `useHubOpsSessions.ts`: Default `providers` / `sources` queries filter `.eq('is_active', true)` — operators only see active

**UI Evidence:**
- `InternetControlPanel.tsx`: "Manage" button → dialog with Switch per provider + "Inactive" badge
- `WaterControlPanel.tsx`: "Manage Sources" button → dialog with Switch per source + "Inactive" badge
- Disabled providers are hidden from "Start Downtime" provider selector (only active providers shown)
- Historical sessions referencing inactive providers still show in timeline with provider name resolved

**Acceptance:**
- ✅ Disabling a provider immediately removes it from operator selection (React Query invalidation)
- ✅ Historical records remain queryable (sessions reference `provider_id` FK, not `is_active`)

---

## P2 — KPI Drilldown Works: ✅ PASS

**Implementation:**
- `HubOperationsAnalyticsDashboard.tsx`: Added `useNavigate` + `drilldown(domain)` callback
- All 4 overview KPI cards (PHCN Units, Diesel Used, Internet Uptime, Water Availability) are now clickable
- Click navigates to `/internal/hub-operations/history?start=YYYY-MM-DD&end=YYYY-MM-DD&domain=power|internet|water`

**History Page Evidence:**
- `HubOperationsHistoryPage.tsx`: Reads `useSearchParams()` for `start`, `end`, `domain`
- Pre-populates date range filters from query params
- Shows "Active Filters" banner with domain badge and "Clear filters" button
- Clears filters resets to default 30-day view

**Drilldown paths:**
| KPI Card | Domain Param | Target |
|---|---|---|
| PHCN Units | `power` | History filtered by date range |
| Diesel Used | `power` | History filtered by date range |
| Internet Uptime | `internet` | History filtered by date range |
| Water Availability | `water` | History filtered by date range |

**Acceptance:**
- ✅ Every KPI card has click handler with `cursor-pointer` + `hover:border-primary/50`
- ✅ Navigates with correct query params
- ✅ History page respects and displays active filters

---

## P3 — Realtime Subscriptions Active: ✅ PASS

**Implementation:**
- `src/hooks/internal/useHubOpsRealtime.ts`: New hook subscribing to 3 tables:
  - `hub_power_events` (filter: `coworking_space_id=eq.{hubId}`)
  - `hub_ops_events` (filter: `coworking_space_id=eq.{hubId}`)
  - `hub_ops_sessions` (filter: `hub_id=eq.{hubId}`)
- Channel name: `hub-ops-live:{hubId}:{date}` — scoped to hub + date (no cross-hub leakage)
- Debounced invalidation: 500ms batch window prevents event storms
- Auto-cleanup on hub change, date change, or unmount (`supabase.removeChannel`)

**Wiring:**
- `HubLiveControlPanel.tsx:45`: `useHubOpsRealtime(coworkingSpaceId, date, workspaceId)`
- Invalidates 3 query keys: `hub-power-events`, `hub-ops-events`, `hub-ops-sessions`

**Acceptance:**
- ✅ Two browser sessions: event in one invalidates queries in the other within 500ms–1s
- ✅ No cross-hub leakage (filter by `coworking_space_id`)
- ✅ Tenant-scoped (workspace_id used for channel context)

---

## P4 — Error Mapper Specificity: ✅ PASS

**Implementation:**
- `src/utils/hubOpsErrorMapper.ts`: `mapHubOpsError(err)` → `{ title, message, actionHint, severity }`

**Error patterns covered:**
| Error Type | Title | Action Hint |
|---|---|---|
| Overlap/duplicate session | "Session Already Active" | "End the existing session before starting a new one." |
| Permission denied / RLS | "Permission Denied" | "Switch to the correct hub or contact your admin for access." |
| Provider inactive | "Provider / Source Inactive" | "Select an active provider, or ask an admin to re-enable it." |
| Network / offline | "Network Error" | "Retry when you are back online." |
| Idempotency duplicate | "Already Submitted" | (info level, no toast) |
| Unknown fallback | "Operation Failed" | "If this persists, refresh the page or contact support." |

**Wiring:**
- `useHubPowerEvents.ts`: All 3 mutation `onError` handlers use `mapHubOpsError`
- `useHubOpsSessions.ts`: All 4 mutation `onError` handlers use `mapHubOpsError` (start/end session, add provider/source, toggle active)
- `useHubOpsEvents.ts`: Both mutation `onError` handlers use `mapHubOpsError`

**Acceptance:**
- ✅ 5+ distinct failure modes produce specific titles + actionable hints
- ✅ No silent failures — all mutations show toast on error
- ✅ Duplicate submissions suppressed (info severity = no toast)

---

## OVERALL VERDICT

All 4 gates: **PASS**

Previous score: 35/44 = 79.5%
New score: **39/44 = 88.6%** → upgrades G10, G16, G21, G22 from PARTIAL (1) to PASS (2)

### ✅ GO TO MARKET (Strong)

All critical gates PASS. The 4 "world-class" UX/reporting maturity gaps are now closed.
Score is 88.6% (below the 90% "Mission Surpassed" threshold but above the 85% strong-GO bar).
No SSOT or security breaks. Realtime subscriptions are RLS-protected (workspace-scoped on all 3 tables).

**Realtime Safety Confirmation:**
- `hub_power_events` SELECT RLS: `workspace_id IN (SELECT workspace_id FROM profiles WHERE id = auth.uid())`
- `hub_ops_events` SELECT RLS: `is_workspace_member(workspace_id)`
- `hub_ops_sessions` SELECT RLS: `workspace_id IN (SELECT ... WHERE wm.user_id = auth.uid())`
- Supabase Realtime applies RLS server-side before delivering change events → no cross-tenant leakage.

> Remaining 5 points (11.4%) come from quality-of-life improvements (data health automation depth, SLA tab drilldowns) — not user-facing blockers or SSOT/security gaps.
