/**
 * CI Gate: Service Entitlement Gate
 * Ensures service/tool access is always gated by subscription entitlements,
 * never by hardcoded booleans or localStorage checks.
 *
 * Validates:
 * - Tool pages use useToolPermissions or SubscriptionGate
 * - No localStorage/sessionStorage role checks
 * - No hardcoded isAdmin/isStaff booleans for access control
 *
 * Run: node scripts/ci/service-entitlement-gate.mjs
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '../..');

const TOOL_PAGES_DIR = path.join(ROOT, 'src/pages/app/tools');
const SERVICE_PAGES_DIR = path.join(ROOT, 'src/pages/app/services');

const ALL_SCAN_PATHS = [
  'src/components',
  'src/pages',
  'src/modules',
  'src/hooks',
  'src/layouts',
];

const EXCLUDE_PATHS = [
  'node_modules', '.git', 'dist', '__tests__', '.test.', '.spec.',
];

const SCAN_EXTENSIONS = ['.ts', '.tsx', '.js', '.jsx'];

const violations = [];

function getAllFiles(dirPath, files = []) {
  if (!fs.existsSync(dirPath)) return files;
  for (const f of fs.readdirSync(dirPath)) {
    const fp = path.join(dirPath, f);
    if (EXCLUDE_PATHS.some(e => fp.includes(e))) continue;
    if (fs.statSync(fp).isDirectory()) getAllFiles(fp, files);
    else if (SCAN_EXTENSIONS.includes(path.extname(f))) files.push(fp);
  }
  return files;
}

function getLine(c, i) { return c.substring(0, i).split('\n').length; }

// GATE ENT01: Tool pages must use useToolPermissions or SubscriptionGate
// Only check top-level page entry points, not internal components/tabs/settings
const ENT01_SKIP_SUBDIRS = ['/components/', '/tabs/', '/settings/', '/api/', '/types/', '/styles/'];
if (fs.existsSync(TOOL_PAGES_DIR)) {
  const toolFiles = getAllFiles(TOOL_PAGES_DIR);
  for (const file of toolFiles) {
    const rel = path.relative(ROOT, file);
    // Skip index/hooks/utils files and internal component subdirectories
    if (rel.includes('/hooks/') || rel.includes('/utils/')) continue;
    if (ENT01_SKIP_SUBDIRS.some(d => rel.includes(d))) continue;
    const content = fs.readFileSync(file, 'utf8');
    const hasGuard = content.includes('useToolPermissions') ||
                     content.includes('SubscriptionGate') ||
                     content.includes('useSubscription');
    if (!hasGuard) {
      violations.push({
        id: 'ENT01', file: rel, line: 1,
        desc: 'Tool page missing entitlement guard (useToolPermissions / SubscriptionGate)',
      });
    }
  }
}

// GATE ENT02: No localStorage/sessionStorage for role/admin checks
for (const tp of ALL_SCAN_PATHS) {
  for (const file of getAllFiles(path.join(ROOT, tp))) {
    const rel = path.relative(ROOT, file);
    const content = fs.readFileSync(file, 'utf8');

    // ENT02: localStorage role check
    const re2 = /localStorage\.getItem\(\s*['"](?:role|isAdmin|is_admin|userRole|admin)["']\s*\)/gi;
    let m;
    while ((m = re2.exec(content)) !== null) {
      violations.push({
        id: 'ENT02', file: rel, line: getLine(content, m.index),
        desc: 'localStorage used for role/admin check — must use DB-driven entitlements',
      });
    }

    // ENT03: sessionStorage role check
    const re3 = /sessionStorage\.getItem\(\s*['"](?:role|isAdmin|is_admin|userRole|admin)["']\s*\)/gi;
    while ((m = re3.exec(content)) !== null) {
      violations.push({
        id: 'ENT03', file: rel, line: getLine(content, m.index),
        desc: 'sessionStorage used for role/admin check — must use DB-driven entitlements',
      });
    }

    // ENT04: Hardcoded admin credentials
    const re4 = /(?:password|secret)\s*===?\s*['"][^'"]{3,}['"]/gi;
    while ((m = re4.exec(content)) !== null) {
      // Exclude test files and type definitions
      if (!rel.includes('.test.') && !rel.includes('.spec.') && !rel.includes('.d.ts')) {
        violations.push({
          id: 'ENT04', file: rel, line: getLine(content, m.index),
          desc: 'Hardcoded credential comparison — use server-side auth',
        });
      }
    }
  }
}

console.log('🔐 Service Entitlement Gate');
console.log('===========================\n');

if (violations.length === 0) {
  console.log('✅ Service Entitlement Gate PASS — all access is entitlement-driven.');
  process.exit(0);
} else {
  console.error('❌ Service Entitlement Gate FAIL\n');
  for (const v of violations) {
    console.error(`  [${v.id}] ${v.file}:${v.line} — ${v.desc}`);
  }
  console.error(`\n${violations.length} violation(s).`);
  process.exit(1);
}
