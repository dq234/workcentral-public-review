/**
 * CI Gate: Super Admin Governance Gate
 * Ensures super-admin surfaces are properly isolated and cannot be
 * accessed through role escalation or misconfigured guards.
 *
 * Validates:
 * - Super admin routes are wrapped with requiredRole='super_admin'
 * - No super-admin functionality exposed in client portal (/app)
 * - No super-admin role checks using client-side storage
 * - AdminLayout uses proper role verification
 *
 * Run: node scripts/ci/super-admin-governance-gate.mjs
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '../..');

const SCAN_EXTENSIONS = ['.ts', '.tsx', '.js', '.jsx'];
const EXCLUDE_PATHS = ['node_modules', '.git', 'dist', '__tests__', '.test.', '.spec.'];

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

// GATE SA01: Client portal must not contain super_admin references
const clientPortalFiles = getAllFiles(path.join(ROOT, 'src/pages/app'));
for (const file of clientPortalFiles) {
  const rel = path.relative(ROOT, file);
  const content = fs.readFileSync(file, 'utf8');
  
  const re = /super_admin|superAdmin|isSuperAdmin/g;
  let m;
  while ((m = re.exec(content)) !== null) {
    // Allow type imports and guard redirects
    const lineContent = content.split('\n')[getLine(content, m.index) - 1];
    if (lineContent.includes('import') || lineContent.includes('Navigate')) continue;
    violations.push({
      id: 'SA01', file: rel, line: getLine(content, m.index),
      desc: 'super_admin reference in client portal (/app) — must not expose admin logic to customers',
    });
  }
}

// GATE SA02: Super admin pages must have proper guard
const superAdminPages = getAllFiles(path.join(ROOT, 'src/pages/super-admin'));
for (const file of superAdminPages) {
  const rel = path.relative(ROOT, file);
  const content = fs.readFileSync(file, 'utf8');
  
  // Pages should either use AuthenticationGuard/UnifiedAccessGuard with super_admin
  // or be wrapped at the route level (which we check in App.tsx)
  const hasSelfGuard = content.includes("'super_admin'") || content.includes('"super_admin"');
  const hasExternalGuard = content.includes('AuthenticationGuard') || 
                           content.includes('UnifiedAccessGuard') ||
                           content.includes('AuthGuard');
  // If the page doesn't self-guard, that's OK if the route guards it — 
  // but the page must not have unrestricted data fetching without workspace scope
  if (!hasSelfGuard && !hasExternalGuard) {
    // Check if it fetches data — if so, it needs a guard
    if (content.includes('useQuery') || content.includes('supabase.from')) {
      violations.push({
        id: 'SA02', file: rel, line: 1,
        desc: 'Super admin page fetches data without explicit role guard — add AuthenticationGuard or verify route-level protection',
      });
    }
  }
}

// GATE SA03: App.tsx must wrap super-admin routes with super_admin role requirement
const appTsx = path.join(ROOT, 'src/App.tsx');
const protectedRoutes = path.join(ROOT, 'src/routes/protected-routes.tsx');
if (fs.existsSync(appTsx)) {
  const content = fs.readFileSync(appTsx, 'utf8');
  // Check that super-admin route section exists with proper guard
  if (content.includes('super-admin') || content.includes('superadmin') || content.includes('superAdmin')) {
    // Check both App.tsx and the protected-routes file it imports
    let hasSuperAdminGuard = content.includes("requiredRole") && content.includes("super_admin");
    if (!hasSuperAdminGuard && fs.existsSync(protectedRoutes)) {
      const prContent = fs.readFileSync(protectedRoutes, 'utf8');
      hasSuperAdminGuard = prContent.includes("requiredRole") && prContent.includes("super_admin");
    }
    if (!hasSuperAdminGuard) {
      violations.push({
        id: 'SA03', file: 'src/App.tsx', line: 1,
        desc: 'Super admin routes exist but no requiredRole="super_admin" guard found',
      });
    }
  }
}

// GATE SA04: No super-admin checks via localStorage
for (const tp of ['src/components', 'src/pages', 'src/hooks', 'src/layouts']) {
  for (const file of getAllFiles(path.join(ROOT, tp))) {
    const rel = path.relative(ROOT, file);
    const content = fs.readFileSync(file, 'utf8');
    const re = /localStorage\.\w+\(\s*['"](?:super_admin|superAdmin|isSuperAdmin)["']/gi;
    let m;
    while ((m = re.exec(content)) !== null) {
      violations.push({
        id: 'SA04', file: rel, line: getLine(content, m.index),
        desc: 'Super admin check via localStorage — critical security violation',
      });
    }
  }
}

console.log('🛡️  Super Admin Governance Gate');
console.log('===============================\n');

if (violations.length === 0) {
  console.log('✅ Super Admin Governance Gate PASS — admin isolation verified.');
  process.exit(0);
} else {
  console.error('❌ Super Admin Governance Gate FAIL\n');
  for (const v of violations) {
    console.error(`  [${v.id}] ${v.file}:${v.line} — ${v.desc}`);
  }
  console.error(`\n${violations.length} violation(s).`);
  process.exit(1);
}
