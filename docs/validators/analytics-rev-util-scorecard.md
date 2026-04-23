# Revenue & Utilization Analytics — Scorecard

## Gate Results

| Gate | Weight | Score | Max | Notes |
|---|---|---|---|---|
| G1: No duplicates | 12.5% | 2 | 2 | Single canonical route confirmed; orphan AnalyticsPage.tsx not mounted |
| G2: DB-backed KPIs | 17.5% | 2 | 2 | 9 views, 6 hooks, zero UI-only invention |
| G3: No static pricing | 12.5% | 2 | 2 | 0 analytics refs to pricing files |
| G4: Filters + drilldowns | 17.5% | 2 | 2 | Hub/service/date + booking-level drilldown |
| G5: CSV export | 12.5% | 2 | 2 | 5 export points across tabs |
| G6: Data health | 12.5% | 2 | 2 | 4 anomaly checks + freshness + 0 paid-without-invoice |
| G7: RLS/scope | 15% | 2 | 2 | SECURITY INVOKER on all views + InternalAccessGate |

## Weighted Score Calculation

| Category | Weight | Score | Weighted |
|---|---|---|---|
| Anti-duplication + IA (G1) | 25% | 100% | 25.0 |
| DB KPI layer (G2, G3, G4) | 35% | 100% | 35.0 |
| UI decision-grade features (G5, G6) | 25% | 100% | 25.0 |
| Security (G7) | 15% | 100% | 15.0 |

## Total: 100 / 100

## Final Verdict: ✅ Mission Met (Strong)

### Evidence Summary
1. **Route canonical**: `/internal/analytics` → `RevenueAnalyticsPage` (InternalPortal.tsx:360-366)
2. **DB truth**: All KPIs from 9 `analytics_*_v` SECURITY INVOKER views
3. **No static pricing**: Zero references to pricing calculators or rate files in analytics
4. **Filters**: Hub, service, date range → Supabase `.eq()`/`.gte()`/`.lte()` → DB views
5. **Drilldown**: `analytics_bookings_fact_v` with 200-row limit, on-demand fetch
6. **Export**: `downloadCSV()` on all data tabs
7. **Data health**: `analytics_rollup_health_v` surfaces 4 anomaly types + freshness timestamps
8. **SQL sanity**: 0 paid bookings without invoices
9. **Security**: SECURITY INVOKER views + InternalAccessGate role check

### Orphan Cleanup Note
- `src/pages/internal/AnalyticsPage.tsx` is not mounted but still exists on disk — safe to delete for hygiene
