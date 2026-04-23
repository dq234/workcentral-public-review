/**
 * Extended Hub Operations KPI Hook
 * 
 * Wraps the canonical useHubOpsKPIs and adds analytical layers:
 * - Time-series daily trends
 * - Hub-by-hub comparisons
 * - Cost category distributions
 * - Period-over-period deltas (inherited from base)
 * 
 * NEVER recomputes or redefines base KPIs independently.
 * All base values come from useHubOpsKPIs.
 */
import { useMemo } from 'react';
import { useHubOpsKPIs, HubOpsKPIs, HubOpsKPIParams } from '@/hooks/useHubOpsKPIs';

/** Hub comparison row */
export interface HubComparisonRow {
  coworking_space_id: string;
  hubName: string;
  nepaUnits: number;
  dieselLiters: number;
  petrolLiters: number;
  totalCost: number;
  daysLogged: number;
  avgNepaPerDay: number;
  avgDieselPerDay: number;
}

/** Cost distribution entry */
export interface CostDistribution {
  category: string;
  amount: number;
  percent: number;
}

/** Daily trend point */
export interface DailyTrendPoint {
  date: string;
  nepaUnits: number;
  dieselLiters: number;
  petrolLiters: number;
  generatorHours: number;
  internetDowntime: number;
}

/** Extended KPI result */
export interface HubOpsKPIsExtended extends HubOpsKPIs {
  /** Daily usage trend data (from analytics RPC) */
  dailyTrend: DailyTrendPoint[];
  /** Per-hub comparison data */
  hubComparisons: HubComparisonRow[];
  /** Cost category distribution */
  costDistribution: CostDistribution[];
  /** Whether extended analytics data is available */
  hasAnalyticsData: boolean;
}

/**
 * Extended KPI hook for Analytics pages.
 * 
 * @param params - Same params as useHubOpsKPIs (hubIds, dateRange).
 * @param hubNameResolver - Optional function to resolve hub ID to display name.
 */
export const useHubOpsKPIsExtended = (
  params?: HubOpsKPIParams,
  hubNameResolver?: (hubId: string) => string,
): HubOpsKPIsExtended => {
  const base = useHubOpsKPIs(params);

  return useMemo(() => {
    const raw = base._raw;
    const analytics = raw.analytics;

    // Daily trend from analytics RPC
    const dailyTrend: DailyTrendPoint[] = (analytics?.daily_trend || []).map((d: any) => ({
      date: d.date,
      nepaUnits: d.nepa_units || 0,
      dieselLiters: d.diesel_liters || 0,
      petrolLiters: d.petrol_liters || 0,
      generatorHours: d.generator_hours || 0,
      internetDowntime: d.internet_downtime || 0,
    }));

    // Hub comparisons from analytics RPC
    const hubComparisons: HubComparisonRow[] = (analytics?.by_hub || []).map((hub: any) => {
      const days = hub.days_logged || 1;
      return {
        coworking_space_id: hub.coworking_space_id,
        hubName: hubNameResolver?.(hub.coworking_space_id) || hub.coworking_space_id,
        nepaUnits: hub.nepa_units || 0,
        dieselLiters: hub.diesel_liters || 0,
        petrolLiters: hub.petrol_liters || 0,
        totalCost: hub.total_cost || 0,
        daysLogged: hub.days_logged || 0,
        avgNepaPerDay: (hub.nepa_units || 0) / days,
        avgDieselPerDay: (hub.diesel_liters || 0) / days,
      };
    });

    // Cost distribution
    const costDistribution: CostDistribution[] = [];
    const total = base.totalEnergyCost || 1; // avoid div-by-zero
    if (base.nepaCost > 0) {
      costDistribution.push({ category: 'PHCN/NEPA', amount: base.nepaCost, percent: (base.nepaCost / total) * 100 });
    }
    if (base.dieselCost > 0) {
      costDistribution.push({ category: 'Diesel', amount: base.dieselCost, percent: (base.dieselCost / total) * 100 });
    }
    if (base.petrolCost > 0) {
      costDistribution.push({ category: 'Petrol', amount: base.petrolCost, percent: (base.petrolCost / total) * 100 });
    }

    return {
      ...base,
      dailyTrend,
      hubComparisons,
      costDistribution,
      hasAnalyticsData: !!analytics && dailyTrend.length > 0,
    };
  }, [base, hubNameResolver]);
};
