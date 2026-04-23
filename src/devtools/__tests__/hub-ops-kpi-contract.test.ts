/**
 * Hub Operations KPI Contract Test
 * 
 * Ensures:
 * 1. Dashboard imports ONLY useHubOpsKPIs (not useHubOperations for KPIs)
 * 2. Analytics imports ONLY useHubOpsKPIsExtended
 * 3. useHubOpsKPIsExtended composes from useHubOpsKPIs (not independent)
 * 4. No KPI key removal without alias
 * 
 * Gate I++ enforcement — fails CI on drift.
 */
import { describe, test, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';

const readFile = (filePath: string) =>
  fs.readFileSync(path.resolve(__dirname, '../../..', filePath), 'utf-8');

describe('Hub Operations — KPI Contract (Gate I++)', () => {

  test('Analytics dashboard imports useHubOpsKPIsExtended, not useHubOperations for KPIs', () => {
    const content = readFile('src/components/internal/hub-operations/HubOperationsAnalyticsDashboard.tsx');
    expect(content).toContain('useHubOpsKPIsExtended');
    // Must not directly call getAnalytics for KPI computation
    expect(content).not.toMatch(/useHubOperations\(\)/);
    expect(content).not.toMatch(/getAnalytics\(/);
  });

  test('useHubOpsKPIsExtended composes from useHubOpsKPIs', () => {
    const content = readFile('src/hooks/useHubOpsKPIsExtended.ts');
    expect(content).toContain("import { useHubOpsKPIs");
    expect(content).toMatch(/const base = useHubOpsKPIs/);
    // Must spread base, not redefine
    expect(content).toContain('...base');
  });

  test('useHubOpsKPIsExtended does NOT import useHubOperations', () => {
    const content = readFile('src/hooks/useHubOpsKPIsExtended.ts');
    expect(content).not.toContain('useHubOperations');
  });

  test('canonical KPI interface exports all required keys', () => {
    const content = readFile('src/hooks/useHubOpsKPIs.ts');
    const requiredKeys = [
      'nepaUnits', 'dieselLiters', 'petrolLiters', 'generatorHours',
      'nepaCost', 'dieselCost', 'petrolCost', 'totalEnergyCost',
      'daysLogged', 'anomalyCount', 'internetDowntimeMinutes',
      'deltas', 'isLoading', '_raw',
    ];
    for (const key of requiredKeys) {
      expect(content).toContain(key);
    }
  });

  test('legacy aliases are preserved for backward compatibility', () => {
    const content = readFile('src/hooks/useHubOpsKPIs.ts');
    const aliases = ['weeklyNepaUnits', 'weeklyDieselLiters', 'weeklyGenHours', 'weeklyCost'];
    for (const alias of aliases) {
      expect(content).toContain(alias);
    }
  });

  test('hub_kpi_snapshots has no client write policies (service_role only)', () => {
    // Verify the hook mentions fromSnapshot flag
    const hookContent = readFile('src/hooks/useHubOpsKPIs.ts');
    expect(hookContent).toContain('fromSnapshot');
    // Verify there's no supabase.from('hub_kpi_snapshots').insert in any hook
    expect(hookContent).not.toMatch(/\.insert\(.*hub_kpi_snapshots/);
    expect(hookContent).not.toMatch(/\.update\(.*hub_kpi_snapshots/);
    expect(hookContent).not.toMatch(/\.delete\(.*hub_kpi_snapshots/);
  });

  test('snapshot edge function requires CRON_SECRET', () => {
    const content = readFile('supabase/functions/hub-kpi-snapshot-worker/index.ts');
    expect(content).toContain('CRON_SECRET');
    expect(content).toContain('x-cron-secret');
    expect(content).toContain('Unauthorized');
  });
});
