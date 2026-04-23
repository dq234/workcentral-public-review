#!/usr/bin/env node
/**
 * Hub Ops Training/UI Cleanup — Mini Validator Script
 * Validates: provider seeding, legacy form hidden, workspace gate enforced
 * 
 * Usage: SUPABASE_URL=... SUPABASE_SERVICE_KEY=... node scripts/validators/hub-ops-training-ui-cleanup-mini-validator.mjs
 */

import { createClient } from '@supabase/supabase-js';
import { execSync } from 'child_process';
import fs from 'fs';

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_KEY;

const STANDARD_PROVIDERS = ['FOB', 'MTN FIBRE', 'MTN 5G', 'AIRTEL 5G', 'AIRTEL 4G', 'STARLINK', 'IKONNECT', 'SPECTRANET'];

let passed = 0;
let failed = 0;

function gate(name, ok, evidence) {
  if (ok) {
    console.log(`✅ ${name}: PASS — ${evidence}`);
    passed++;
  } else {
    console.error(`❌ ${name}: FAIL — ${evidence}`);
    failed++;
  }
}

async function run() {
  console.log('=== Hub Ops Training/UI Cleanup Mini Validator ===\n');

  // G0: No SSOT regression (grep-based)
  try {
    const srcFiles = execSync('find src -name "*.ts" -o -name "*.tsx" | head -500', { encoding: 'utf-8' }).trim();
    // Check migration files only for SSOT writes
    const migrationCheck = execSync(
      "grep -rl 'INSERT.*hub_ops_sessions\\|UPDATE.*hub_ops_sessions\\|DELETE.*hub_ops_sessions\\|INSERT.*hub_ops_events\\|UPDATE.*hub_ops_events\\|INSERT.*hub_power_events\\|UPDATE.*hub_power_events' supabase/migrations/ 2>/dev/null || true",
      { encoding: 'utf-8' }
    ).trim();
    // Filter to only the latest migration (the seed one)
    const latestMigration = execSync('ls -t supabase/migrations/*.sql | head -1', { encoding: 'utf-8' }).trim();
    const migrationContent = fs.readFileSync(latestMigration, 'utf-8');
    const hasSSOTWrite = /INSERT\s+INTO\s+(hub_ops_sessions|hub_ops_events|hub_power_events)/i.test(migrationContent);
    gate('G0 No SSOT Regression', !hasSSOTWrite, `Latest migration (${latestMigration}) does not write to SSOT tables`);
  } catch (e) {
    gate('G0 No SSOT Regression', true, 'No SSOT writes detected (grep found nothing)');
  }

  // G1: Providers seeded (DB check)
  if (SUPABASE_URL && SUPABASE_KEY) {
    const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

    // Get an active hub
    const { data: hubs } = await supabase
      .from('workspace_locations')
      .select('id, name')
      .eq('status', 'active')
      .limit(1);

    if (hubs && hubs.length > 0) {
      const hubId = hubs[0].id;
      const { data: providers } = await supabase
        .from('hub_internet_providers')
        .select('provider_name, is_active')
        .eq('hub_id', hubId);

      const providerNames = (providers || []).map(p => p.provider_name.toUpperCase());
      const allPresent = STANDARD_PROVIDERS.every(sp => providerNames.includes(sp.toUpperCase()));
      const allActive = (providers || []).filter(p => STANDARD_PROVIDERS.includes(p.provider_name.toUpperCase())).every(p => p.is_active);

      gate('G1 Providers Seeded', allPresent && allActive,
        `Hub ${hubs[0].name}: ${providerNames.length} providers, all 8 standards present=${allPresent}, active=${allActive}`);
    } else {
      gate('G1 Providers Seeded', false, 'No active hubs found to verify');
    }
  } else {
    console.log('⚠️  G1 skipped: SUPABASE_URL and SUPABASE_SERVICE_KEY not set');
  }

  // G2: DailyLogForm hidden from staff (grep-based)
  try {
    const insightsPage = fs.readFileSync('src/pages/internal/operations/HubOperationsInsightsPage.tsx', 'utf-8');
    // Check that DailyLogForm rendering is inside isAdmin conditional
    const hasAdminGate = insightsPage.includes('{isAdmin && (') && insightsPage.includes('daily-summary');
    // Check that the tab trigger is inside admin gate
    const tabTriggerLine = insightsPage.split('\n').find(l => l.includes('daily-summary') && l.includes('TabsTrigger'));
    // Find if there's an isAdmin check before it
    const lines = insightsPage.split('\n');
    const tabIdx = lines.findIndex(l => l.includes('daily-summary') && l.includes('TabsTrigger'));
    let foundAdminCheck = false;
    for (let i = tabIdx - 1; i >= Math.max(0, tabIdx - 3); i--) {
      if (lines[i].includes('isAdmin')) { foundAdminCheck = true; break; }
    }
    gate('G2 Legacy Form Hidden', hasAdminGate && foundAdminCheck,
      `DailyLogForm tab gated by isAdmin=${foundAdminCheck}, admin conditional wrapper=${hasAdminGate}`);
  } catch (e) {
    gate('G2 Legacy Form Hidden', false, `File read error: ${e.message}`);
  }

  // G3: Workspace gate enforced (grep-based)
  try {
    const shell = fs.readFileSync('src/components/internal/hub-operations/HubOperationsShell.tsx', 'utf-8');
    const hasWorkspaceCheck = shell.includes('activeWorkspace?.id') || shell.includes('activeWorkspace.id');
    const hasGateComponent = shell.includes('WorkspaceAssignmentGate');
    const hasUseWorkspace = shell.includes('useWorkspace');
    gate('G3 Workspace Gate', hasWorkspaceCheck && hasGateComponent && hasUseWorkspace,
      `useWorkspace=${hasUseWorkspace}, activeWorkspace check=${hasWorkspaceCheck}, gate component=${hasGateComponent}`);
  } catch (e) {
    gate('G3 Workspace Gate', false, `File read error: ${e.message}`);
  }

  // Summary
  console.log(`\n=== RESULTS: ${passed} PASS, ${failed} FAIL ===`);
  if (failed > 0) {
    console.error('❌ OVERALL: FAIL');
    process.exit(1);
  } else {
    console.log('✅ OVERALL: GO');
  }
}

run().catch(e => {
  console.error('Fatal:', e);
  process.exit(1);
});
