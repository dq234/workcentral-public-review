# Postfix Evidence — Revenue & Utilization Analytics

## E1: Route Registration (G1)

### Canonical route
```
// src/portals/InternalPortal.tsx:360-366
<Route 
  path="analytics" 
  element={
    <InternalAccessGate requiredRoles={['super_admin', 'admin', 'manager', 'operations_team', 'executive']}>
      <RevenueAnalyticsPage />
    </InternalAccessGate>
  } 
/>
```

### Legacy redirect removed
```
// src/components/navigation/RouteRedirects.tsx:13
// NOTE: /internal/analytics is the canonical Revenue & Utilization Analytics page — NOT a redirect target
```

### Orphan file (not mounted)
- `src/pages/internal/AnalyticsPage.tsx` exists but is **not imported or routed** in InternalPortal.tsx
- Only `RevenueAnalyticsPage` is imported (line 46) and mounted

### Other analytics surfaces (non-duplicate, different domains)
| Route | Component | Domain |
|---|---|---|
| `/app/analytics` | ComprehensiveAnalyticsPage | Customer-facing |
| `/internal/hub-operations/analytics` | HubOperationsAnalyticsPage | Hub ops |
| Visitor tab | VisitorReportsAnalytics | Visitor mgmt |

## E2: DB View Schema (G2)

### Views confirmed in Supabase types.ts
- `analytics_kpi_summary_v` — Row type at types.ts:52363
- `analytics_revenue_daily_v` — Row type at types.ts:52419
- `analytics_utilization_resource_v` — Row type at types.ts:52465
- `analytics_forecast_v` — Row type at types.ts:52305
- `analytics_rollup_health_v` — Row type at types.ts:52452

### Hook → View mapping
```typescript
// src/hooks/useRevenueAnalytics.ts
useKpiSummary         → .from('analytics_kpi_summary_v')         // line 91
useRevenueDaily       → .from('analytics_revenue_daily_v')       // line 107
useUtilizationResources → .from('analytics_utilization_resource_v') // line 126
useForecast           → .from('analytics_forecast_v')            // line 143
useDataHealth         → .from('analytics_rollup_health_v')       // line 160
useBookingsDrilldown  → .from('analytics_bookings_fact_v')       // line 174
```

## E3: Static Pricing Check (G3)

```
$ rg "pricingCalculator|office-suites\.ts|src/data/workspace" src/pages/internal
# 0 matches
```

PricingCalculator usage is confined to:
- `src/services/workspace/booking/pricingCalculator.ts` (booking flow only)
- `src/hooks/useUnifiedBooking.ts` (booking flow only)
- Never imported in analytics components

## E4: Filter Wiring (G4)

```typescript
// src/hooks/useRevenueAnalytics.ts:107-111
let query = supabase.from('analytics_revenue_daily_v').select('*');
if (filters?.hub) query = query.eq('hub_id', filters.hub);
if (filters?.service) query = query.eq('service_category', filters.service);
if (filters?.dateFrom) query = query.gte('day', filters.dateFrom);
if (filters?.dateTo) query = query.lte('day', filters.dateTo);
```

```typescript
// src/hooks/useRevenueAnalytics.ts:174-179 (drilldown)
let query = supabase.from('analytics_bookings_fact_v').select('*');
if (filters?.hub) query = query.eq('hub_id', filters.hub);
if (filters?.service) query = query.eq('service_category', filters.service);
if (filters?.dateFrom) query = query.gte('start_date', filters.dateFrom);
if (filters?.dateTo) query = query.lte('start_date', filters.dateTo);
query = query.order('start_date', { ascending: false }).limit(200);
```

## E5: CSV Export (G5)

- `downloadCSV()` defined in RevenueAnalyticsPage.tsx (local utility)
- `exportToCSV()` and `exportToExcel()` in `src/lib/exportUtils.ts`
- Export buttons present on all data tabs

## E6: Data Health SQL (G6)

### Paid bookings without invoices
```sql
SELECT b.id FROM resource_bookings b 
LEFT JOIN invoices i ON i.booking_id = b.id 
WHERE b.payment_status = 'paid' AND i.id IS NULL 
ORDER BY b.created_at DESC LIMIT 20;
-- Result: 0 rows ✅
```

### Latest invoices
```sql
SELECT invoice_number FROM invoices ORDER BY created_at DESC LIMIT 10;
-- Result: 0 rows (no invoices yet in test env — expected for fresh staging)
```

### Data Health view fields
- `paid_without_invoice`, `invoice_without_paid`, `completed_without_paid`, `orphan_payments`
- `active_resources`, `latest_booking_date`, `latest_payment_at`, `checked_at`

## E7: Security (G7)

### View security model
All 9 views use `WITH (security_invoker = on)` per `docs/analytics/kpi-definitions.md`:
1. `analytics_bookings_fact_v`
2. `analytics_payments_fact_v`
3. `analytics_invoices_fact_v`
4. `analytics_revenue_daily_v`
5. `analytics_revenue_weekly_v`
6. `analytics_kpi_summary_v`
7. `analytics_utilization_resource_v`
8. `analytics_rollup_health_v`
9. `analytics_forecast_v`

### Route access control
```tsx
// InternalPortal.tsx:362-365
<InternalAccessGate requiredRoles={['super_admin', 'admin', 'manager', 'operations_team', 'executive']}>
  <RevenueAnalyticsPage />
</InternalAccessGate>
```

No public/anon access path exists.
