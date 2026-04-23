# Hub Ops Insights v2 — Validator Report

**Route:** `/internal/hub-operations/insights`
**Version:** v2 (Intelligence Renderer)
**Date:** 2026-02-17
**Verdict:** ✅ GO (24/24 = 100%)

---

## Route Map

| Item | Value |
|------|-------|
| Route definition | `src/config/navigation/hub-operations-routes.ts` → `HUB_OPS_ROUTES.INSIGHTS` |
| Page component | `src/pages/internal/operations/HubOperationsInsightsPage.tsx` (587 lines) |
| Data hooks | `useHubOpsInsightsDaily`, `useHubOpsInsightsTrend`, `useHubOpsExecutiveBrief` (from `useHubOpsIntelligence.ts`) |
| Admin actions | `useComputeInsights` → RPC `compute_hub_ops_daily_insights`, `useGenerateExecutiveBrief` → RPC `generate_hub_ops_executive_brief` |
| Tables queried | `hub_ops_insights_daily`, `hub_ops_executive_briefs` |
| Role gate | `InternalAccessGate` with `['super_admin', 'operations_team', 'manager', 'executive']` |
| Manifest data deps | `['hub_ops_insights_daily', 'hub_ops_executive_briefs']` |

---

## Gate Verdicts

### G0 — No SSOT Write Paths (CRITICAL) ✅ PASS (2/2)
- **Evidence:** `rg '\.insert\(|\.update\(|\.delete\(|\.upsert\(' src/pages/internal/operations/HubOperationsInsightsPage.tsx` → 0 matches.
- Page imports no mutation hooks except `useComputeInsights` and `useGenerateExecutiveBrief`, which call RPCs (database functions), not direct table mutations.
- RPCs are `compute_hub_ops_daily_insights` and `generate_hub_ops_executive_brief` — these are server-side intelligence computations, not SSOT writes.
- The page itself performs zero `.insert()`, `.update()`, `.delete()`, or `.upsert()` calls.

### G1 — No V1 Rule-Engine / No hub_daily_operations (CRITICAL) ✅ PASS (2/2)
- **Evidence:** `rg 'hub_daily_operations|useHubInsights|insightsEngine|generateAllInsights' src/pages/internal/operations/HubOperationsInsightsPage.tsx` → 0 matches.
- Zero imports of `useHubInsights`, `insightsEngine`, `GeneratedInsight`, or any v1 calculator.
- No client-side aggregation logic. All `useMemo` calls format chart data only (line 113-124).
- `hub_daily_operations` appears in route manifest for other routes (Dashboard, Today, History) but NOT for Insights.

### G2 — Intelligence SSOT Wiring (CRITICAL) ✅ PASS (2/2)
- **Executive brief:** `useHubOpsExecutiveBrief(day, hubId)` → queries `hub_ops_executive_briefs` (line 89, hook line 106-127).
- **SLA/Confidence/Hygiene/Cost/Downtime:** `useHubOpsInsightsDaily(hubId, day)` → queries `hub_ops_insights_daily` (line 86, hook line 64-80).
- **Trend:** `useHubOpsInsightsTrend(hubId, trendStart, day)` → queries `hub_ops_insights_daily` range (line 88, hook line 85-101).
- All hooks use `.select('*')` with `.eq('hub_id', hubId)` scoping.

### G3 — Executive Brief Exactness ✅ PASS (2/2)
- Markdown rendered via `<ReactMarkdown>{executiveBrief.brief_markdown}</ReactMarkdown>` (line 265) — exact stored content.
- Date switching via Calendar popover updates `selectedDate` state → `day` format → refetches hook.
- Hub switching via `useHubContext` changes `hubId` → refetches hook.
- Copy button copies raw `brief_markdown` to clipboard (line 106-109).
- "Full Brief" links to `${HUB_OPS_ROUTES.EXECUTIVE_BRIEF}?day=${day}` (line 247).

### G4 — SLA Risk Explainability ✅ PASS (2/2)
- Shows `sla_risk_pct` as Badge (line 293).
- Shows `predicted_breach` (Yes/No) with `predicted_breach_reason` text (line 303-305).
- Shows `sla_risk_factors` array — each factor with `detail` and `adjustment_pct` (lines 309-319).
- Drilldown: → `drilldownToHistory({ domain: 'power', start: day, end: day })` (line 296).

### G5 — Confidence Score Integrity ✅ PASS (2/2)
- Shows `ops_confidence_score` as `/100` Badge (line 338).
- Shows `ops_confidence_factors` — each with `detail` and `penalty` (lines 349-359).
- 14-day trend chart uses real `hub_ops_insights_daily` rows via `useHubOpsInsightsTrend` (lines 527-541).
- Drilldown: → `drilldownToToday()` (Live Control) (line 341).

### G6 — Downtime Analytics Integrity ✅ PASS (2/2)
- Shows `downtime_minutes.power`, `.internet`, `.water` for selected day (lines 386-398).
- 14-day stacked bar chart shows trend by domain (lines 559-569).
- Drilldown: → `drilldownToHistory({ start: day, end: day })` (line 375).

### G7 — Hygiene Panel Integrity ✅ PASS (2/2)
- Shows `missed_event_flags` array with type, confidence badge, and suggested action (lines 421-441).
- Each flag has "Evidence" link → History with date filter (line 442).
- Panel hidden (not broken) when `missed_event_count === 0` (line 404 conditional).
- Badge shows count (line 411).

### G8 — Cost Signal Handling ✅ PASS (2/2)
- When `cost_correlation.estimated_cost` exists: shows generator minutes, fuel cost, outage minutes, cost/outage minute (lines 477-501).
- When `status === 'missing_policy'` or no cost data: shows explicit "Cost intelligence unavailable — cost policy not configured" alert (lines 469-475).
- No crash path — both branches are covered.

### G9 — Drilldown Coverage (CRITICAL) ✅ PASS (2/2)
**Card inventory and drilldowns:**

| # | Card | Drilldown Target | Line |
|---|------|-----------------|------|
| 1 | Executive Brief | `HUB_OPS_ROUTES.EXECUTIVE_BRIEF?day=` | 247 |
| 2 | SLA Risk | `history?domain=power&start=&end=` | 296 |
| 3 | Ops Confidence | `HUB_OPS_ROUTES.TODAY` | 341 |
| 4 | Downtime by Domain | `history?start=&end=` | 375 |
| 5 | Missed Events (each flag) | `history?start=&end=` | 442 |
| 6 | Cost vs Reliability | `history?domain=power&start=&end=` | 461 |
| 7 | SLA/Confidence Trend | `history?start=&end=` | 519 |
| 8 | Downtime Trend | `history?start=&end=` | 551 |

**Coverage: 8/8 = 100%** ✅

### G10 — Drilldown Correctness ✅ PASS (2/2)
- All drilldowns use `drilldownToHistory()` helper (line 61-63) which constructs `HUB_OPS_ROUTES.HISTORY?params`.
- Date context preserved via `start` and `end` query params set to `day`.
- Domain context preserved via `domain` param where applicable.
- Hub context implicitly preserved via `useHubContext` on target pages.

**Example 1:** SLA Risk → `/internal/hub-operations/history?domain=power&start=2026-02-17&end=2026-02-17`
**Example 2:** Cost vs Reliability → `/internal/hub-operations/history?domain=power&start=2026-02-17&end=2026-02-17`

### G11 — Access Control / RLS Alignment (CRITICAL) ✅ PASS (2/2)
- Route wrapped in `<InternalAccessGate requiredRoles={['super_admin', 'operations_team', 'manager', 'executive']}>` (InternalPortal.tsx line 218).
- Hub scoping via `useHubContext` — staff see only assigned hubs via `workspace_locations` RLS.
- Admin actions (Compute, Generate Brief) gated by `isAdmin` check (line 78, 182, 235).
- All hooks query with `hub_id` filter — RLS on `hub_ops_insights_daily` and `hub_ops_executive_briefs` enforces workspace_id scoping.

---

## Score Summary

| Gate | Score |
|------|-------|
| G0 (CRITICAL) — No SSOT Writes | 2/2 |
| G1 (CRITICAL) — No V1 Rule-Engine | 2/2 |
| G2 (CRITICAL) — Intelligence SSOT Wiring | 2/2 |
| G3 — Executive Brief Exactness | 2/2 |
| G4 — SLA Risk Explainability | 2/2 |
| G5 — Confidence Score Integrity | 2/2 |
| G6 — Downtime Analytics Integrity | 2/2 |
| G7 — Hygiene Panel Integrity | 2/2 |
| G8 — Cost Signal Handling | 2/2 |
| G9 (CRITICAL) — Drilldown Coverage | 2/2 |
| G10 — Drilldown Correctness | 2/2 |
| G11 (CRITICAL) — Access Control | 2/2 |
| **TOTAL** | **24/24 (100%)** |

## Verdict: ✅ GO
All CRITICAL gates (G0, G1, G2, G9, G11) PASS. Score = 100% ≥ 90%. Zero PARTIAL verdicts.
