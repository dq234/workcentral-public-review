/**
 * CI Gate: Public Kiosk Safety Gate
 * Ensures public kiosk routes never expose internal role/admin/staff metadata.
 *
 * Validates:
 * - Kiosk pages don't import admin/staff hooks
 * - Kiosk pages don't query profiles table directly
 * - Kiosk pages don't reference role constants
 * - KioskSafetyGate wrapper exists on routes
 *
 * Run: node scripts/ci/public-kiosk-safety-gate.mjs
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '../..');

const KIOSK_PATHS = [
  'src/pages/public',
  'src/components/kiosk',
];

const SCAN_EXTENSIONS = ['.ts', '.tsx'];
const violations = [];

function getAllFiles(dirPath, files = []) {
  if (!fs.existsSync(dirPath)) return files;
  for (const f of fs.readdirSync(dirPath)) {
    const fp = path.join(dirPath, f);
    if (fs.statSync(fp).isDirectory()) getAllFiles(fp, files);
    else if (SCAN_EXTENSIONS.includes(path.extname(f))) files.push(fp);
  }
  return files;
}

function getLine(c, i) { return c.substring(0, i).split('\n').length; }

const BANNED_IMPORTS = [
  { regex: /from\s+['"].*useUnifiedRoleAccess['"]/, id: 'KSK01', desc: 'Imports role access hook in kiosk' },
  { regex: /from\s+['"].*useStaffEntitlements['"]/, id: 'KSK02', desc: 'Imports staff entitlements in kiosk' },
  { regex: /from\s+['"].*useImpersonation['"]/, id: 'KSK03', desc: 'Imports impersonation hook in kiosk' },
];

const BANNED_PATTERNS = [
  { regex: /\.from\(\s*['"]profiles['"]\s*\)/, id: 'KSK04', desc: 'Direct profiles table query in kiosk' },
  { regex: /\.from\(\s*['"]user_roles['"]\s*\)/, id: 'KSK05', desc: 'Direct user_roles table query in kiosk' },
  { regex: /\.from\(\s*['"]staff_profiles['"]\s*\)/, id: 'KSK06', desc: 'Direct staff_profiles table query in kiosk' },
  { regex: /super_admin|internal_team_role|app_role/, id: 'KSK07', desc: 'Role constant reference in kiosk code' },
];

for (const tp of KIOSK_PATHS) {
  for (const file of getAllFiles(path.join(ROOT, tp))) {
    const rel = path.relative(ROOT, file);
    // Skip the safety gate itself and policy files
    if (rel.includes('SafetyGate') || rel.includes('kioskAccessPolicy')) continue;
    
    const content = fs.readFileSync(file, 'utf8');
    const allPatterns = [...BANNED_IMPORTS, ...BANNED_PATTERNS];
    
    for (const p of allPatterns) {
      const re = new RegExp(p.regex.source, 'gim');
      let m;
      while ((m = re.exec(content)) !== null) {
        violations.push({
          id: p.id, file: rel, line: getLine(content, m.index),
          desc: p.desc, match: m[0].substring(0, 60),
        });
      }
    }
  }
}

// KSK08: Verify KioskSafetyGate exists
const safetyGatePath = path.join(ROOT, 'src/components/kiosk/KioskSafetyGate.tsx');
if (!fs.existsSync(safetyGatePath)) {
  violations.push({ id: 'KSK08', file: 'N/A', line: 0, desc: 'KioskSafetyGate component missing' });
}

// KSK09: Verify App.tsx wraps kiosk routes with safety gate
const appPath = path.join(ROOT, 'src/App.tsx');
if (fs.existsSync(appPath)) {
  const appContent = fs.readFileSync(appPath, 'utf8');
  if (appContent.includes('/kiosk') && !appContent.includes('KioskSafetyGate')) {
    violations.push({ id: 'KSK09', file: 'src/App.tsx', line: 0, desc: 'Kiosk routes not wrapped with KioskSafetyGate' });
  }
}

console.log('🔒 Public Kiosk Safety Gate');
console.log('===========================\n');

if (violations.length === 0) {
  console.log('✅ Public Kiosk Safety Gate PASS — no internal data leakage in public surfaces.');
  process.exit(0);
} else {
  console.error('❌ Public Kiosk Safety Gate FAIL\n');
  for (const v of violations) {
    console.error(`  [${v.id}] ${v.file}:${v.line} — ${v.desc}`);
  }
  console.error(`\n${violations.length} violation(s).`);
  process.exit(1);
}
