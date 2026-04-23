/**
 * CI Gate: Payment Truth Gate
 * Ensures billing SSOT invariants are maintained:
 * - No hardcoded VAT/tax rates in application code
 * - No client-side invoice numbering (Date.now / Math.random)
 * - No direct INSERT to invoices table (must use RPC)
 * - No bypass of canonicalInvoiceAdapter
 *
 * Run: node scripts/ci/payment-truth-gate.mjs
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '../..');

const TARGET_PATHS = [
  'src/components',
  'src/pages',
  'src/modules',
  'src/hooks',
  'src/services',
  'src/lib',
];

const EXCLUDE_PATHS = [
  'node_modules', '.git', 'dist', 'build',
  '__tests__', '.test.', '.spec.',
  'src/integrations/supabase/types.ts', // auto-generated
];

const SCAN_EXTENSIONS = ['.ts', '.tsx', '.js', '.jsx'];

const GATES = [
  {
    id: 'PAY01',
    desc: 'Hardcoded VAT/tax rate',
    regex: /(?:vat|tax_rate|taxRate)\s*[:=]\s*(?:0\.\d+|\d+(?:\.\d+)?)\s*[;,\n]/gi,
    severity: 'P0',
  },
  {
    id: 'PAY02',
    desc: 'Client-side invoice numbering via Date.now()',
    regex: /invoice.*(?:number|num|id)\s*[:=].*Date\.now\(\)/gi,
    severity: 'P0',
  },
  {
    id: 'PAY03',
    desc: 'Client-side invoice numbering via Math.random()',
    regex: /invoice.*(?:number|num|id)\s*[:=].*Math\.random\(\)/gi,
    severity: 'P0',
  },
  {
    id: 'PAY04',
    desc: 'Direct INSERT to invoices table (bypass RPC)',
    regex: /\.from\(\s*['"]invoices['"]\s*\)\s*\.insert/gi,
    severity: 'P0',
  },
  {
    id: 'PAY05',
    desc: 'Direct INSERT to billing_invoices table (bypass RPC)',
    regex: /\.from\(\s*['"]billing_invoices['"]\s*\)\s*\.insert/gi,
    severity: 'P0',
  },
  {
    id: 'PAY06',
    desc: 'Hardcoded currency symbol without config',
    regex: /['"]₦['"]\s*\+\s*(?:amount|total|price|value)/gi,
    severity: 'P1',
  },
];

// Allowlisted files that legitimately handle payment internals
const ALLOWLIST = [
  'src/services/canonicalInvoiceAdapter.ts',
  'src/types/canonicalInvoice.ts',
  'src/modules/internal/finance/components/ComprehensiveInvoiceForm.tsx', // Internal finance admin — canonical billing layer
];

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

function getLine(content, idx) {
  return content.substring(0, idx).split('\n').length;
}

const violations = [];

for (const tp of TARGET_PATHS) {
  for (const file of getAllFiles(path.join(ROOT, tp))) {
    const rel = path.relative(ROOT, file);
    if (ALLOWLIST.includes(rel)) continue;

    const content = fs.readFileSync(file, 'utf8');
    for (const g of GATES) {
      const re = new RegExp(g.regex.source, 'gim');
      let m;
      while ((m = re.exec(content)) !== null) {
        violations.push({
          id: g.id,
          severity: g.severity,
          file: rel,
          line: getLine(content, m.index),
          desc: g.desc,
          match: m[0].substring(0, 80),
        });
      }
    }
  }
}

console.log('💳 Payment Truth Gate');
console.log('=====================\n');

const p0 = violations.filter(v => v.severity === 'P0');

if (violations.length === 0) {
  console.log('✅ Payment Truth Gate PASS — billing SSOT invariants preserved.');
  process.exit(0);
} else {
  for (const v of violations) {
    console.error(`  [${v.id}/${v.severity}] ${v.file}:${v.line} — ${v.desc}`);
    console.error(`           ${v.match}\n`);
  }
  if (p0.length > 0) {
    console.error(`❌ Payment Truth Gate FAIL — ${p0.length} P0 violation(s).`);
    process.exit(1);
  } else {
    console.warn(`⚠️  Payment Truth Gate WARN — ${violations.length} P1 warning(s). Non-blocking.`);
    process.exit(0);
  }
}
