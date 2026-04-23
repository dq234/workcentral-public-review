/**
 * Canonical Hub Operations KPI Hook
 * 
 * Single source of truth for all Hub Operations KPI aggregates.
 * Used by Dashboard (default params) and Analytics (custom date ranges).
 * 
 * Architecture note:
 * Dashboard and Analytics share this canonical KPI base;
 * Analytics extends it via useHubOpsKPIsExtended.
 * 
 * Performance strategy (FULL GO++):
 * - For "today" or ranges including today → live computation
 * - For fully historical ranges → reads from hub_kpi_snapshots (immutable, fast)
 * - Falls back to live compute if snapshots are missing (logged)
 * 
 * @version 2.3.0
 */
import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useHubOperations } from '@/hooks/useHubOperations';
import { useHubContext } from '@/contexts/HubContextProvider';
import { supabase } from '@/integrations/supabase/client';
import { format, subDays, isToday, parseISO } from 'date-fns';

/** Parameters for the canonical KPI hook */
export interface HubOpsKPIParams {
  /** Override hub IDs (defaults to all context locations) */
  hubIds?: string[];
  /** Start date YYYY-MM-DD (defaults to 7 days ago) */
  startDate?: string;
  /** End date YYYY-MM-DD (defaults to today) */
  endDate?: string;
}

/** Canonical KPI primitives returned by the hook */
export interface HubOpsKPIs {
  /** Number of active locations */
  locationCount: number;
  /** Logs submitted today */
  submittedToday: number;
  /** Drafts today */
  draftToday: number;
  /** Unresolved anomaly count */
  unresolvedAnomalies: number;

  // --- Energy KPIs ---
  /** PHCN/NEPA units consumed in period */
  nepaUnits: number;
  /** PHCN supply hours in period */
  nepaSupplyHours: number;
  /** Diesel litres consumed in period */
  dieselLiters: number;
  /** Petrol litres consumed in period */
  petrolLiters: number;
  /** Generator run hours in period */
  generatorHours: number;

  // --- Cost KPIs (NGN) ---
  /** NEPA cost */
  nepaCost: number;
  /** Diesel cost */
  dieselCost: number;
  /** Petrol cost */
  petrolCost: number;
  /** Total energy cost */
  totalEnergyCost: number;

  // --- Operational KPIs ---
  /** Days with submitted logs in period */
  daysLogged: number;
  /** Anomaly count from analytics RPC */
  anomalyCount: number;
  /** Internet downtime minutes (if tracked) */
  internetDowntimeMinutes: number;

  // --- Period deltas (vs previous equal-length period) ---
  /** Delta object comparing current vs previous period */
  deltas: {
    nepaUnits: PeriodDelta;
    dieselLiters: PeriodDelta;
    totalEnergyCost: PeriodDelta;
    generatorHours: PeriodDelta;
  };

  /** Loading state */
  isLoading: boolean;

  /** Whether data was served from snapshots */
  fromSnapshot: boolean;

  /** The raw analytics response for extended consumers */
  _raw: {
    analytics: any;
    recentLogs: any[];
    anomalies: any[];
  };

  // --- Legacy aliases (backward compat with Dashboard) ---
  /** @deprecated Use nepaUnits */
  weeklyNepaUnits: number;
  /** @deprecated Use dieselLiters */
  weeklyDieselLiters: number;
  /** @deprecated Use generatorHours */
  weeklyGenHours: number;
  /** @deprecated Use totalEnergyCost */
  weeklyCost: number;
}

/** Delta between current and previous period */
export interface PeriodDelta {
  current: number;
  previous: number;
  change: number;
  changePercent: number;
}

function makeDelta(current: number, previous: number): PeriodDelta {
  const change = current - previous;
  const changePercent = previous !== 0 ? (change / previous) * 100 : current !== 0 ? 100 : 0;
  return { current, previous, change, changePercent };
}

/**
 * Check if a date range is fully historical (no "today").
 */
function isFullyHistorical(endDate: string): boolean {
  try {
    return !isToday(parseISO(endDate));
  } catch {
    return false;
  }
}

/**
 * Aggregate snapshot rows into KPI summary shape.
 */
function aggregateSnapshots(snapshots: any[]): { summary: any; costSummary: any } {
  const summary = {
    total_nepa_units: 0,
    total_nepa_supply_hours: 0,
    total_diesel_liters: 0,
    total_petrol_liters: 0,
    total_generator_hours: 0,
    total_internet_downtime_minutes: 0,
    days_logged: 0,
    anomaly_count: 0,
    total_nepa_cost: 0,
    total_diesel_cost: 0,
    total_petrol_cost: 0,
  };

  for (const snap of snapshots) {
    const kpi = snap.kpi_json || {};
    const cost = snap.cost_json || {};
    summary.total_nepa_units += kpi.nepa_units || 0;
    summary.total_nepa_supply_hours += kpi.nepa_supply_hours || 0;
    summary.total_diesel_liters += kpi.diesel_liters || 0;
    summary.total_petrol_liters += kpi.petrol_liters || 0;
    summary.total_generator_hours += kpi.generator_hours || 0;
    summary.total_internet_downtime_minutes += kpi.internet_downtime_minutes || 0;
    summary.days_logged += kpi.days_logged || 0;
    summary.anomaly_count += kpi.anomaly_count || 0;
    summary.total_nepa_cost += cost.nepa_cost || 0;
    summary.total_diesel_cost += cost.diesel_cost || 0;
    summary.total_petrol_cost += cost.petrol_cost || 0;
  }

  return { summary, costSummary: summary };
}

/**
 * Canonical KPI hook for Hub Operations.
 * 
 * @param params - Optional overrides for hub IDs and date range.
 *   Defaults: all context locations, last 7 days.
 */
export const useHubOpsKPIs = (params?: HubOpsKPIParams): HubOpsKPIs => {
  const { locations, isLoading: locationsLoading } = useHubContext();
  const { getLogsHistory, getAnomalies, getAnalytics } = useHubOperations();

  const today = format(new Date(), 'yyyy-MM-dd');
  const weekAgo = format(subDays(new Date(), 7), 'yyyy-MM-dd');

  const hubIds = params?.hubIds ?? locations.map(l => l.id);
  const startDate = params?.startDate ?? weekAgo;
  const endDate = params?.endDate ?? today;

  const useSnapshots = isFullyHistorical(endDate) && hubIds.length > 0;

  // Compute previous period of equal length for deltas
  const periodDays = Math.max(1, Math.round(
    (new Date(endDate).getTime() - new Date(startDate).getTime()) / (1000 * 60 * 60 * 24)
  ));
  const prevEnd = format(subDays(new Date(startDate), 1), 'yyyy-MM-dd');
  const prevStart = format(subDays(new Date(startDate), periodDays), 'yyyy-MM-dd');

  // ── Snapshot path (historical ranges) ──
  const { data: snapshotData, isLoading: snapshotsLoading } = useQuery({
    queryKey: ['hub-kpi-snapshots', hubIds, startDate, endDate],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('hub_kpi_snapshots' as any)
        .select('*')
        .in('hub_id', hubIds)
        .gte('snapshot_date', startDate)
        .lte('snapshot_date', endDate)
        .order('snapshot_date', { ascending: true });
      
      if (error) {
        console.warn('[useHubOpsKPIs] Snapshot read failed, falling back to live:', error.message);
        return null;
      }
      
      if (!data || data.length === 0) {
        console.info('[useHubOpsKPIs] No snapshots for range, falling back to live compute');
        return null;
      }
      
      return data;
    },
    enabled: useSnapshots,
    staleTime: 5 * 60 * 1000, // 5 min cache
  });

  // ── Previous period snapshots ──
  const prevUseSnapshots = useSnapshots && isFullyHistorical(prevEnd);
  const { data: prevSnapshotData } = useQuery({
    queryKey: ['hub-kpi-snapshots', hubIds, prevStart, prevEnd],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('hub_kpi_snapshots' as any)
        .select('*')
        .in('hub_id', hubIds)
        .gte('snapshot_date', prevStart)
        .lte('snapshot_date', prevEnd);
      if (error || !data || data.length === 0) return null;
      return data;
    },
    enabled: prevUseSnapshots,
    staleTime: 5 * 60 * 1000,
  });

  const hasSnapshots = useSnapshots && !!snapshotData && snapshotData.length > 0;

  // ── Live path (today or snapshot fallback) ──
  const liveFallback = !useSnapshots || !hasSnapshots;
  const { data: recentLogs, isLoading: logsLoading } = getLogsHistory(undefined, startDate, endDate);
  const { data: anomalies, isLoading: anomaliesLoading } = getAnomalies(undefined, false);
  const { data: analytics, isLoading: analyticsLoading } = getAnalytics(
    hubIds, startDate, endDate
  );
  const { data: prevAnalytics } = getAnalytics(
    liveFallback ? hubIds : [], // skip if using snapshots
    prevStart, prevEnd
  );

  const isLoading = locationsLoading || (useSnapshots ? snapshotsLoading : (logsLoading || anomaliesLoading || analyticsLoading));

  return useMemo(() => {
    let summary: any;
    let prevSummary: any;
    let fromSnapshot = false;

    if (hasSnapshots) {
      // ── Snapshot-based computation ──
      const agg = aggregateSnapshots(snapshotData);
      summary = agg.summary;
      fromSnapshot = true;

      if (prevSnapshotData && prevSnapshotData.length > 0) {
        const prevAgg = aggregateSnapshots(prevSnapshotData);
        prevSummary = prevAgg.summary;
      } else {
        prevSummary = prevAnalytics?.summary;
      }
    } else {
      // ── Live computation (existing behavior) ──
      summary = analytics?.summary;
      prevSummary = prevAnalytics?.summary;
    }

    const todaysLogs = recentLogs?.filter(log => log.log_date === today) || [];

    const nepaUnits = summary?.total_nepa_units || 0;
    const dieselLiters = summary?.total_diesel_liters || 0;
    const petrolLiters = summary?.total_petrol_liters || 0;
    const generatorHours = summary?.total_generator_hours || 0;
    const nepaCost = summary?.total_nepa_cost || 0;
    const dieselCost = summary?.total_diesel_cost || 0;
    const petrolCost = summary?.total_petrol_cost || 0;
    const totalEnergyCost = nepaCost + dieselCost + petrolCost;
    const nepaSupplyHours = summary?.total_nepa_supply_hours || 0;
    const daysLogged = summary?.days_logged || 0;
    const anomalyCount = summary?.anomaly_count || 0;
    const internetDowntimeMinutes = summary?.total_internet_downtime_minutes || 0;

    return {
      locationCount: locations.length,
      submittedToday: todaysLogs.filter(log => log.status === 'submitted' || log.status === 'approved').length,
      draftToday: todaysLogs.filter(log => log.status === 'draft').length,
      unresolvedAnomalies: anomalies?.length || 0,

      nepaUnits,
      nepaSupplyHours,
      dieselLiters,
      petrolLiters,
      generatorHours,
      nepaCost,
      dieselCost,
      petrolCost,
      totalEnergyCost,
      daysLogged,
      anomalyCount,
      internetDowntimeMinutes,

      deltas: {
        nepaUnits: makeDelta(nepaUnits, prevSummary?.total_nepa_units || 0),
        dieselLiters: makeDelta(dieselLiters, prevSummary?.total_diesel_liters || 0),
        totalEnergyCost: makeDelta(
          totalEnergyCost,
          (prevSummary?.total_nepa_cost || 0) + (prevSummary?.total_diesel_cost || 0) + (prevSummary?.total_petrol_cost || 0)
        ),
        generatorHours: makeDelta(generatorHours, prevSummary?.total_generator_hours || 0),
      },

      isLoading,
      fromSnapshot,

      _raw: {
        analytics: analytics || null,
        recentLogs: recentLogs || [],
        anomalies: anomalies || [],
      },

      // Legacy aliases
      weeklyNepaUnits: nepaUnits,
      weeklyDieselLiters: dieselLiters,
      weeklyGenHours: generatorHours,
      weeklyCost: totalEnergyCost,
    };
  }, [locations, recentLogs, anomalies, analytics, prevAnalytics, snapshotData, prevSnapshotData, hasSnapshots, isLoading, today]);
};
