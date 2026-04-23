# Hub Ops Insights Route Validator

> Generated: 2026-02-16 | Mode: Forensic, READ-ONLY  
> Route: `/internal/hub-operations/insights`  
> Page: `src/pages/internal/operations/HubOperationsInsightsPage.tsx`

---

## PHASE 0 — ROUTE MAP

### I0.1 Route Definition + Page Component
| Item | Value |
|------|-------|
| Route constant | `HUB_OPS_ROUTES.INSIGHTS` = `/internal/hub-operations/insights` |
| Route file | `src/config/navigation/hub-operations-routes.ts:21` |
| Page component | `src/pages/internal/operations/HubOperationsInsightsPage.tsx` |
| Child widgets | `InsightCard` (inline), `DailyLogForm` (legacy tab) |

### I0.2 Data Sources
| Hook/Service | Tables Queried | SSOT-Derived? |
|-------------|---------------|---------------|
| `useHubInsights` | `hub_daily_operations`, `hub_operations_anomalies` | ✅ Yes (legacy SSOT) |
| `useHubOperations.getTodayLog` | `hub_daily_operations` | ✅ |
| `useHubPowerEvents` | `hub_power_events` | ✅ |
| `useHubDailyOverrides` | overrides table | ✅ |
| `useHubOpsSessions` | sessions tables | ✅ |

**NOT consumed:** `hub_ops_insights_daily`, `hub_ops_executive_briefs` — the Intelligence Layer tables are NOT wired to this page.

### I0.3 Role Gates
| Gate | Value |
|------|-------|
| Manifest permissions | `HUB_OPS_ADMIN_ROLES` = `['super_admin', 'operations_team', 'manager', 'executive']` |
| UI gate | `InternalAccessGate` (pass-through, no enforcement) |
| Daily Summary tab | Admin-only via `isAdmin` check |

---

## PHASE 2 — GATE SCORING

### G0 — No Regression / No SSOT Violations (CRITICAL) ✅ PASS (2/2)
- **Evidence:** `grep` for `.insert(`, `.update(`, `.delete(`, `.upsert(`, `.rpc(` in HubOperationsInsightsPage.tsx returns ZERO results
- No "submit report" patterns; DailyLogForm is rendered with `readOnly={true}` and `onSubmit={() => {}}`

### G1 — Route Exists + Loads Cleanly ✅ PASS (2/2)
- Page component exists and exports default
- Empty state handled: `PageEmptyState` shown when `filteredInsights.length === 0`
- Loading state: `Skeleton` shown during data fetch
- `<Helmet>` title: "Insights & Reports | Hub Operations"

### G2 — Data Sources are Correct (SSOT-derived) (CRITICAL) 🟡 PARTIAL (1/2)
- Reads from `hub_daily_operations` + `hub_operations_anomalies` via `useHubInsights` — this IS SSOT-derived
- **BUT** does NOT read from Intelligence Layer (`hub_ops_insights_daily`, `hub_ops_executive_briefs`)
- Insights are computed client-side via `insightsEngine.ts` (deterministic rule-engine) — acceptable but limited
- No hardcoded/mock data — PASS on that sub-criterion

### G3 — Executive Brief Card is Wired ❌ FAIL (0/2)
- Executive Brief exists on separate route (`/internal/hub-operations/executive-brief`)
- `/insights` page has NO link to it, no embed, no card referencing it
- `useHubOpsExecutiveBrief` is NOT imported on this page

### G4 — SLA Risk is Wired + Explainable ❌ FAIL (0/2)
- `sla_risk_pct`, `predicted_breach` are NOT displayed anywhere on this page
- `useHubOpsInsightsDaily` is NOT imported
- SLA fields only surface in `IntelligenceStrip` (Today page) and `IntelligenceSection` (Analytics page)

### G5 — Confidence Score is Wired ❌ FAIL (0/2)
- `ops_confidence_score` is NOT displayed
- No confidence trend chart
- Same as G4 — Intelligence Layer hooks not imported

### G6 — Downtime Analytics is Decision-grade ❌ FAIL (0/2)
- No downtime breakdown by domain (power/internet/water)
- `opsSessions` data is fetched but only passed to `DailyLogForm` (legacy tab), not surfaced as analytics
- No drilldown

### G7 — Cost Signals are Correctly Handled ❌ FAIL (0/2)
- No cost correlation display
- No "missing policy" state
- Cost data exists in `hub_ops_insights_daily.cost_correlation` but is not consumed here

### G8 — Hygiene Panel is Wired ❌ FAIL (0/2)
- `MissedEventFlags` component exists (`src/components/internal/hub-operations/MissedEventFlags.tsx`) but is NOT used on this page
- No open sessions list, no staleness warnings

### G9 — Drilldown Coverage (CRITICAL) ❌ FAIL (0/2)
- ZERO insight cards have drilldown links
- No `<Link>`, no `navigate()`, no `useNavigate` on the page
- 0% drilldown coverage (threshold for PASS: ≥80%)

### G10 — Access Control (RLS + UI gating) (CRITICAL) 🟡 PARTIAL (1/2)
- Route manifest restricts to `HUB_OPS_ADMIN_ROLES` — ✅
- `InternalAccessGate` is a pass-through (no actual enforcement) — ⚠️
- RLS on `hub_daily_operations` and `hub_operations_anomalies` enforces workspace/hub scoping — ✅
- No documented negative test — ⚠️

---

## SCORING

| Gate | Score | Max | Status |
|------|-------|-----|--------|
| G0 (CRITICAL) | 2 | 2 | ✅ PASS |
| G1 | 2 | 2 | ✅ PASS |
| G2 (CRITICAL) | 1 | 2 | 🟡 PARTIAL |
| G3 | 0 | 2 | ❌ FAIL |
| G4 | 0 | 2 | ❌ FAIL |
| G5 | 0 | 2 | ❌ FAIL |
| G6 | 0 | 2 | ❌ FAIL |
| G7 | 0 | 2 | ❌ FAIL |
| G8 | 0 | 2 | ❌ FAIL |
| G9 (CRITICAL) | 0 | 2 | ❌ FAIL |
| G10 (CRITICAL) | 1 | 2 | 🟡 PARTIAL |
| **TOTAL** | **6** | **22** | **27%** |

---

## FINAL VERDICT

# ❌ NO-GO

**Score: 6/22 (27%)** — Well below 80% threshold.

**Critical gate failures:**
- **G2 PARTIAL:** Intelligence Layer tables not consumed
- **G9 FAIL:** Zero drilldown coverage
- **G10 PARTIAL:** UI gate is pass-through

**Root cause:** The `/insights` page was built for the v1 rule-engine (`insightsEngine.ts`) which generates client-side insights from legacy `hub_daily_operations` data. The Intelligence Layer (Phase 2: `hub_ops_insights_daily`, `hub_ops_executive_briefs`, SLA prediction, confidence scoring, missed-event flags, cost correlation) was built and wired to `IntelligenceStrip` and `IntelligenceSection` but was NEVER integrated into the `/insights` page itself.

**To reach GO, the page must:**
1. Import and display `hub_ops_insights_daily` data (SLA risk, confidence, missed events, cost)
2. Embed or link to Executive Brief
3. Add downtime analytics with domain breakdown
4. Add drilldown links from every insight card to History with filters
5. Wire `MissedEventFlags` component
6. Show cost correlation or "missing policy" state
7. Enforce access gate properly
