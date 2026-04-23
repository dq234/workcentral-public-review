# Hub Ops Insights Route — Evidence Document

> Generated: 2026-02-16 | Route: `/internal/hub-operations/insights`

---

## Card Inventory

All widgets/cards present on the current `/insights` page:

| # | Card/Widget | Component | Data Source |
|---|------------|-----------|-------------|
| 1 | Total Insights (count) | Inline `<Card>` | `useHubInsights().insights.length` |
| 2 | Actionable (count) | Inline `<Card>` | Filtered `insights` array |
| 3 | Root Causes (count) | Inline `<Card>` | Filtered `insights` array |
| 4 | Digests (count) | Inline `<Card>` | Filtered `insights` array |
| 5 | Top Recommendations | `InsightCard` × 5 | `insights` filtered by type |
| 6 | All Insights (tabbed) | `InsightCard` list | `insights` array |
| 7 | Daily Summary (Legacy) | `DailyLogForm` | `hub_daily_operations` (readOnly) |

## Data Source Map

| Card | Table/View/RPC | Hook |
|------|---------------|------|
| Summary counts (1–4) | `hub_daily_operations` + `hub_operations_anomalies` | `useHubInsights` → `insightsEngine.ts` |
| Top Recommendations (5) | Same | Same |
| All Insights (6) | Same | Same |
| Daily Summary (7) | `hub_daily_operations`, `hub_power_events`, sessions | `useHubOperations`, `useHubPowerEvents`, `useHubOpsSessions` |

### NOT wired (should be):
| Missing Source | Table | Available Hook |
|---------------|-------|---------------|
| SLA Risk | `hub_ops_insights_daily` | `useHubOpsInsightsDaily` |
| Confidence | `hub_ops_insights_daily` | `useHubOpsInsightsDaily` |
| Missed Events | `hub_ops_insights_daily` | `useHubOpsInsightsDaily` |
| Cost Correlation | `hub_ops_insights_daily` | `useHubOpsInsightsDaily` |
| Executive Brief | `hub_ops_executive_briefs` | `useHubOpsExecutiveBrief` |
| Trend Charts | `hub_ops_insights_daily` (multi-day) | `useHubOpsInsightsTrend` |

## Drilldown Map

| Card | Drilldown Target | Status |
|------|-----------------|--------|
| Total Insights | None | ❌ |
| Actionable | None | ❌ |
| Root Causes | None | ❌ |
| Digests | None | ❌ |
| Top Recommendations | None (expand only) | ❌ |
| InsightCard (any) | None | ❌ |
| Daily Summary | None (inline form) | ❌ |

**Drilldown coverage: 0/7 = 0%**

## SQL Evidence — Underlying Data

### hub_ops_insights_daily (Intelligence Layer)
```sql
SELECT id, hub_id, day, sla_risk_pct, predicted_breach, 
       ops_confidence_score, missed_event_count 
FROM hub_ops_insights_daily 
ORDER BY day DESC LIMIT 3;
```
**Result:** Empty — no rows computed yet. Tables exist (confirmed in `types.ts` lines 22060+) but no data has been persisted.

### hub_ops_executive_briefs
```sql
SELECT id, hub_id, day, brief_markdown IS NOT NULL as has_brief, generated_by 
FROM hub_ops_executive_briefs 
ORDER BY day DESC LIMIT 3;
```
**Result:** Empty — no briefs generated yet.

### Existing Components NOT Used on /insights

| Component | File | What It Does | Used On |
|-----------|------|-------------|---------|
| `IntelligenceStrip` | `src/components/internal/hub-operations/IntelligenceStrip.tsx` | SLA risk badge, confidence score, missed events, brief link | Today page |
| `IntelligenceSection` | `src/components/internal/hub-operations/IntelligenceSection.tsx` | SLA/Confidence trend charts, cost correlation, missed events chart | Analytics page |
| `MissedEventFlags` | `src/components/internal/hub-operations/MissedEventFlags.tsx` | Missed event flags list with confidence badges | NOT used anywhere currently |
| `DataHealthWidget` | `src/components/internal/hub-operations/DataHealthWidget.tsx` | Unknown — not inspected | Unknown |

## Write-Path Verification (G0)

```
grep -n '\.insert\|\.update\|\.delete\|\.upsert\|\.rpc' HubOperationsInsightsPage.tsx
→ 0 matches
```

DailyLogForm rendered with:
- `readOnly={true}` (line 325)
- `onSubmit={() => {}}` (line 319 — no-op)

**Verdict:** No SSOT write violations. ✅

## Access Control Evidence

- Route manifest: `requiredPermissions: HUB_OPS_ADMIN_ROLES` (`['super_admin', 'operations_team', 'manager', 'executive']`)
- File: `src/config/navigation/hub-operations-routes.ts:125`
- `InternalAccessGate` component: pass-through (`<>{children}</>`)
- File: `src/components/routing/InternalAccessGate.tsx:8`
- RLS on `hub_daily_operations`: workspace-scoped (per memory)
