/**
 * CI Gate: Realtime Sync Gate
 * Ensures cross-portal realtime synchronization infrastructure remains intact.
 *
 * Validates:
 * - useCrossPortalSync hook exists and exports correctly
 * - CrossPortalSyncProvider exists
 * - Provider is mounted in all authenticated layouts
 * - TABLE_INVALIDATION_MAP covers required tables
 *
 * Run: node scripts/ci/realtime-sync-gate.mjs
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '../..');

const violations = [];
function fail(id, desc) { violations.push({ id, desc }); }

// RT01: Hook file exists
const hookPath = path.join(ROOT, 'src/hooks/useCrossPortalSync.ts');
if (!fs.existsSync(hookPath)) {
  fail('RT01', 'useCrossPortalSync.ts hook file missing');
} else {
  const hookContent = fs.readFileSync(hookPath, 'utf8');

  // RT02: Hook exports useCrossPortalSync
  if (!hookContent.includes('export function useCrossPortalSync')) {
    fail('RT02', 'useCrossPortalSync not exported from hook file');
  }

  // RT03: Required tables are in invalidation map
  const requiredTables = [
    'room_bookings',
    'coworking_bookings',
    'invoices',
    'billing_invoices',
    'payment_transactions',
    'reception_visitors',
    'canonical_visitor_visits',
  ];
  for (const table of requiredTables) {
    if (!hookContent.includes(`'${table}'`) && !hookContent.includes(`"${table}"`)) {
      fail('RT03', `Required table "${table}" missing from TABLE_INVALIDATION_MAP`);
    }
  }

  // RT04: Hook subscribes to postgres_changes
  if (!hookContent.includes('postgres_changes')) {
    fail('RT04', 'Hook does not subscribe to postgres_changes — realtime broken');
  }
}

// RT05: Provider component exists
const providerPath = path.join(ROOT, 'src/components/providers/CrossPortalSyncProvider.tsx');
if (!fs.existsSync(providerPath)) {
  fail('RT05', 'CrossPortalSyncProvider.tsx missing');
}

// RT06-RT08: Provider mounted in authenticated layouts
const layoutChecks = [
  { id: 'RT06', file: 'src/components/layout/InternalLayout.tsx', name: 'InternalLayout' },
  { id: 'RT07', file: 'src/components/layout/AppLayout.tsx', name: 'AppLayout' },
  { id: 'RT08', file: 'src/components/layout/AdminLayout.tsx', name: 'AdminLayout' },
];

for (const check of layoutChecks) {
  const fp = path.join(ROOT, check.file);
  if (fs.existsSync(fp)) {
    const content = fs.readFileSync(fp, 'utf8');
    const hasProvider = content.includes('CrossPortalSyncProvider') || 
                        content.includes('useCrossPortalSync');
    if (!hasProvider) {
      fail(check.id, `${check.name} does not mount CrossPortalSyncProvider or useCrossPortalSync`);
    }
  } else {
    // Layout file doesn't exist — not necessarily a failure if architecture changed
    console.warn(`  ⚠️  ${check.file} not found, skipping ${check.id}`);
  }
}

console.log('📡 Realtime Sync Gate');
console.log('=====================\n');

if (violations.length === 0) {
  console.log('✅ Realtime Sync Gate PASS — cross-portal sync infrastructure intact.');
  process.exit(0);
} else {
  console.error('❌ Realtime Sync Gate FAIL\n');
  for (const v of violations) {
    console.error(`  [${v.id}] ${v.desc}`);
  }
  console.error(`\n${violations.length} violation(s).`);
  process.exit(1);
}
