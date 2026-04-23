# Hub Ops Insights Route — Required Feature Catalog

> Generated: 2026-02-17 | Route: `/internal/hub-operations/insights`

## A) Executive Insights (Must-Have)

### C1 — Executive Brief Panel
- View today + select day via Calendar popover
- Hub selector via `useHubContext`
- Renders stored markdown from `hub_ops_executive_briefs` via `<ReactMarkdown>`
- Copy markdown button
- "Full Brief" link → `/internal/hub-operations/executive-brief?day=`
- Generate button (admin-only, when no brief exists)
- **Source:** `hub_ops_executive_briefs`
- **Status:** ✅ PRESENT (lines 222-274)

### C2 — SLA Risk Overview
- `sla_risk_pct` as Badge
- `predicted_breach` (Yes/No) with reason text
- Risk factors array with detail + adjustment_pct
- Drilldown → History filtered by domain=power + date
- **Source:** `hub_ops_insights_daily`
- **Status:** ✅ PRESENT (lines 278-325)

### C3 — Ops Confidence Overview
- Confidence score as `/100` Badge
- Top penalties (factor + penalty value)
- 14-day trend chart (SLA Risk + Confidence overlaid)
- Drilldown → Live Control (Today page)
- **Source:** `hub_ops_insights_daily`
- **Status:** ✅ PRESENT (lines 327-365, trend 512-542)

## B) Operational Intelligence (Must-Have)

### C4 — Downtime & Incidents Analytics
- Downtime minutes by domain (Power/Internet/Water)
- Per-domain cards with icons
- 14-day stacked bar chart trend
- Drilldown → History filtered by date
- **Source:** `hub_ops_insights_daily.downtime_minutes`
- **Status:** ✅ PRESENT (lines 367-401, trend 544-572)

### C5 — Hygiene / Missed-Event Panel
- Missed-event flags with type, confidence badge, suggested action
- Each flag has "Evidence" drilldown → History
- Panel hidden when `missed_event_count === 0` (clean state)
- **Source:** `hub_ops_insights_daily.missed_event_flags`
- **Status:** ✅ PRESENT (lines 403-451)

## C) Financial/Cost Signals

### C6 — Cost vs Reliability
- When cost policy exists: generator minutes, fuel cost, outage minutes, cost/outage minute
- When missing: explicit "Cost intelligence unavailable — cost policy not configured" alert
- Drilldown → History filtered by domain=power + date
- **Source:** `hub_ops_insights_daily.cost_correlation`
- **Status:** ✅ PRESENT (lines 453-505)

## D) Drilldown Contract

### C7 — Drilldown Coverage
- 8/8 cards have drilldowns (100%)
- All drilldowns preserve hub context (via `useHubContext` on target) and date context (via query params)
- **Status:** ✅ 100% COVERAGE

---

## Summary

| ID | Feature | Present? |
|----|---------|----------|
| C1 | Executive Brief Panel | ✅ Present |
| C2 | SLA Risk Overview | ✅ Present |
| C3 | Confidence Overview | ✅ Present |
| C4 | Downtime Analytics | ✅ Present |
| C5 | Missed-Event Hygiene | ✅ Present |
| C6 | Cost vs Reliability | ✅ Present |
| C7 | Drilldown Coverage | ✅ 100% |

**Catalog Verdict:** The `/insights` route implements 7/7 required features. It consumes ONLY Intelligence Layer tables (`hub_ops_insights_daily`, `hub_ops_executive_briefs`) and provides 100% drilldown coverage.
