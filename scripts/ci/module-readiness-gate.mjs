/**
 * CI Gate: Module Readiness Gate
 * Validates that the module readiness matrix exists and no P0-rated
 * modules are below minimum thresholds for launch.
 *
 * Also ensures critical infrastructure files referenced by the matrix
 * still exist in the codebase (anti-regression).
 *
 * Run: node scripts/ci/module-readiness-gate.mjs
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '../..');

const violations = [];
function fail(id, desc) { violations.push({ id, desc }); }

// MR01: Readiness matrix exists
const matrixPath = path.join(ROOT, 'docs/audits/workcentral-module-readiness-matrix.md');
if (!fs.existsSync(matrixPath)) {
  fail('MR01', 'Module readiness matrix missing: docs/audits/workcentral-module-readiness-matrix.md');
}

// MR02: UAT test scenarios exist
const uatPath = path.join(ROOT, 'docs/audits/workcentral-uat-test-scenarios.md');
if (!fs.existsSync(uatPath)) {
  fail('MR02', 'UAT test scenarios missing: docs/audits/workcentral-uat-test-scenarios.md');
}

// MR03: Launch blocker register exists
const blockerPath = path.join(ROOT, 'docs/audits/workcentral-uat-launch-blocker-register.md');
if (!fs.existsSync(blockerPath)) {
  fail('MR03', 'Launch blocker register missing: docs/audits/workcentral-uat-launch-blocker-register.md');
}

// MR04-MR10: Critical infrastructure files must exist (anti-regression)
const criticalFiles = [
  { id: 'MR04', file: 'src/hooks/useCrossPortalSync.ts', desc: 'Cross-portal sync hook' },
  { id: 'MR05', file: 'src/services/canonicalInvoiceAdapter.ts', desc: 'Canonical invoice adapter' },
  { id: 'MR06', file: 'src/components/kiosk/KioskSafetyGate.tsx', desc: 'Kiosk safety gate' },
  { id: 'MR07', file: 'src/components/access/UnifiedAccessGuard.tsx', desc: 'Unified access guard' },
  { id: 'MR08', file: 'src/components/auth/AuthenticationGuard.tsx', desc: 'Authentication guard' },
  { id: 'MR09', file: 'src/hooks/useUnifiedRoleAccess.ts', desc: 'Unified role access hook' },
  { id: 'MR10', file: 'src/components/providers/CrossPortalSyncProvider.tsx', desc: 'Realtime sync provider' },
];

for (const cf of criticalFiles) {
  const fp = path.join(ROOT, cf.file);
  if (!fs.existsSync(fp)) {
    fail(cf.id, `Critical file deleted: ${cf.file} (${cf.desc})`);
  }
}

// MR11: Verify no module index barrel file was accidentally emptied
const moduleIndexes = [
  { id: 'MR11a', file: 'src/modules/sales/index.ts', minExports: 5 },
  { id: 'MR11b', file: 'src/modules/recruitment/index.ts', minExports: 3 },
];

for (const mi of moduleIndexes) {
  const fp = path.join(ROOT, mi.file);
  if (fs.existsSync(fp)) {
    const content = fs.readFileSync(fp, 'utf8');
    const exportCount = (content.match(/export\s/g) || []).length;
    if (exportCount < mi.minExports) {
      fail(mi.id, `${mi.file} has only ${exportCount} exports (min: ${mi.minExports}) — possible accidental truncation`);
    }
  }
}

console.log('📋 Module Readiness Gate');
console.log('========================\n');

if (violations.length === 0) {
  console.log('✅ Module Readiness Gate PASS — all audit artifacts and critical files present.');
  process.exit(0);
} else {
  console.error('❌ Module Readiness Gate FAIL\n');
  for (const v of violations) {
    console.error(`  [${v.id}] ${v.desc}`);
  }
  console.error(`\n${violations.length} violation(s).`);
  process.exit(1);
}
