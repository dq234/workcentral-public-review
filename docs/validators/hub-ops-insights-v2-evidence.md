# Hub Ops Insights v2 — Evidence Document

**Date:** 2026-02-17

---

## E1 — Card Inventory

| # | Card Name | Component Lines | Source Table/Hook |
|---|-----------|----------------|-------------------|
| 1 | Executive Brief | 222-274 | `useHubOpsExecutiveBrief` → `hub_ops_executive_briefs` |
| 2 | SLA Risk Overview | 278-325 | `useHubOpsInsightsDaily` → `hub_ops_insights_daily` |
| 3 | Ops Confidence | 327-365 | `useHubOpsInsightsDaily` → `hub_ops_insights_daily` |
| 4 | Downtime by Domain | 367-401 | `useHubOpsInsightsDaily` → `hub_ops_insights_daily.downtime_minutes` |
| 5 | Missed Events & Hygiene | 403-451 | `useHubOpsInsightsDaily` → `hub_ops_insights_daily.missed_event_flags` |
| 6 | Cost vs Reliability | 453-505 | `useHubOpsInsightsDaily` → `hub_ops_insights_daily.cost_correlation` |
| 7 | SLA/Confidence Trend | 512-542 | `useHubOpsInsightsTrend` → `hub_ops_insights_daily` (14-day range) |
| 8 | Downtime Trend | 544-572 | `useHubOpsInsightsTrend` → `hub_ops_insights_daily` (14-day range) |

---

## E2 — Data Source Map

| Card | Hook | Table/View | Key Fields |
|------|------|-----------|------------|
| Executive Brief | `useHubOpsExecutiveBrief(day, hubId)` | `hub_ops_executive_briefs` | `brief_markdown`, `created_at` |
| SLA Risk | `useHubOpsInsightsDaily(hubId, day)` | `hub_ops_insights_daily` | `sla_risk_pct`, `predicted_breach`, `predicted_breach_reason`, `sla_risk_factors` |
| Ops Confidence | `useHubOpsInsightsDaily(hubId, day)` | `hub_ops_insights_daily` | `ops_confidence_score`, `ops_confidence_factors` |
| Downtime | `useHubOpsInsightsDaily(hubId, day)` | `hub_ops_insights_daily` | `downtime_minutes.power/internet/water` |
| Missed Events | `useHubOpsInsightsDaily(hubId, day)` | `hub_ops_insights_daily` | `missed_event_flags`, `missed_event_count` |
| Cost | `useHubOpsInsightsDaily(hubId, day)` | `hub_ops_insights_daily` | `cost_correlation.generator_minutes/estimated_cost/outage_minutes/cost_per_outage_minute` |
| Trends | `useHubOpsInsightsTrend(hubId, start, end)` | `hub_ops_insights_daily` | All daily fields across 14-day range |

---

## E3 — Drilldown Map

| Card | Target Route | Query Params |
|------|-------------|-------------|
| Executive Brief | `/internal/hub-operations/executive-brief` | `day={selectedDay}` |
| SLA Risk | `/internal/hub-operations/history` | `domain=power&start={day}&end={day}` |
| Ops Confidence | `/internal/hub-operations/today` | — (Live Control) |
| Downtime | `/internal/hub-operations/history` | `start={day}&end={day}` |
| Missed Events (each flag) | `/internal/hub-operations/history` | `start={day}&end={day}` |
| Cost vs Reliability | `/internal/hub-operations/history` | `domain=power&start={day}&end={day}` |
| SLA/Confidence Trend | `/internal/hub-operations/history` | `start={trendStart}&end={day}` |
| Downtime Trend | `/internal/hub-operations/history` | `start={trendStart}&end={day}` |

---

## E4 — Proof Samples

### Sample 1: SLA Risk fields consumed
From `HubOpsInsightsDaily` interface (`useHubOpsIntelligence.ts` lines 5-47):
```typescript
sla_risk_pct: number;
predicted_breach: boolean;
predicted_breach_reason: string | null;
sla_risk_factors: Array<{ factor: string; adjustment_pct: number; detail: string; }>;
```
Rendered at page lines 289-319.

### Sample 2: Executive Brief binding
From `HubOpsExecutiveBrief` interface (`useHubOpsIntelligence.ts` lines 49-59):
```typescript
brief_markdown: string;
brief_json: Record<string, any>;
created_at: string;
```
Rendered via `<ReactMarkdown>{executiveBrief.brief_markdown}</ReactMarkdown>` at line 265.

### Sample 3: Downtime breakdown
From `HubOpsInsightsDaily.downtime_minutes`:
```typescript
downtime_minutes: { power: number; internet: number; water: number; };
```
Rendered at lines 386-398 with per-domain cards.

---

## E5 — Negative Tests

### Unauthorized Hub Access
- `useHubOpsInsightsDaily` queries with `.eq('hub_id', hubId!)` — hub_id comes from `useHubContext` which only exposes hubs assigned to the current user via `workspace_locations` RLS.
- Route is wrapped in `<InternalAccessGate requiredRoles={['super_admin', 'operations_team', 'manager', 'executive']}>`.
- A staff member without these roles cannot reach the route.
- A staff member with the role but assigned to Hub A cannot see Hub B data because `useHubContext.locations` is RLS-filtered.

---

## V1 Removal Evidence

### Absent imports (verified via grep):
- `useHubInsights` → 0 matches in insights page
- `insightsEngine` → 0 matches
- `hub_daily_operations` → 0 matches in insights page
- `generateAllInsights` → 0 matches
- `GeneratedInsight` → 0 matches
- `useHubOperations` → 0 matches

### No client-side aggregation:
- Zero `.reduce()`, `.filter()` calls producing intelligence
- Only `useMemo` is for chart data formatting (line 113-124)

---

## Empty/Error State Coverage

| State | Behavior |
|-------|----------|
| No hub selected | `PageEmptyState` — "Select a Hub" (line 129-138) |
| No intelligence for date | Alert — "Intelligence has not been computed for {date}" with optional Compute button (lines 207-219) |
| No executive brief | Text — "Executive brief not generated for this date" with Generate button for admins (lines 267-271) |
| No cost policy | Alert — "Cost intelligence unavailable — cost policy not configured" (lines 469-475) |
| No missed events | Hygiene panel hidden entirely (line 404 conditional) |
| Empty trend | Trend charts hidden (line 510 conditional: `chartData.length > 1`) |
