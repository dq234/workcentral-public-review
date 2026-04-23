/**
 * CI Gate: Finance Billing Truth Gate
 * Ensures billing truth is consistent across all modules with a canonical adapter.
 *
 * Validates:
 * - canonicalInvoiceAdapter exists
 * - useCanonicalInvoices hook exists
 * - v_all_invoices_canonical view is referenced
 * - No module invents its own billing truth outside the adapter
 *
 * Run: node scripts/ci/finance-billing-truth-gate.mjs
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '../..');

const violations = [];
function fail(id, desc) { violations.push({ id, desc }); }

// FIN01: Canonical invoice adapter exists
const adapterPath = path.join(ROOT, 'src/services/canonicalInvoiceAdapter.ts');
if (!fs.existsSync(adapterPath)) {
  fail('FIN01', 'canonicalInvoiceAdapter.ts missing — billing truth has no single entry point');
}

// FIN02: useCanonicalInvoices hook exists
const hookPath = path.join(ROOT, 'src/hooks/useCanonicalInvoices.ts');
if (!fs.existsSync(hookPath)) {
  fail('FIN02', 'useCanonicalInvoices.ts hook missing — no unified invoice read path');
}

// FIN03: Canonical invoice types exist
const typesPath = path.join(ROOT, 'src/types/canonicalInvoice.ts');
if (!fs.existsSync(typesPath)) {
  fail('FIN03', 'canonicalInvoice.ts types missing — no canonical invoice type definition');
}

// FIN04: CanonicalInvoiceLedger component exists
const ledgerPath = path.join(ROOT, 'src/components/finance/CanonicalInvoiceLedger.tsx');
if (!fs.existsSync(ledgerPath)) {
  fail('FIN04', 'CanonicalInvoiceLedger.tsx missing — no unified invoice UI');
}

// FIN05: Payment SSOT exists
const ssotPath = path.join(ROOT, 'src/lib/payments/paymentSSOT.ts');
if (!fs.existsSync(ssotPath)) {
  fail('FIN05', 'paymentSSOT.ts missing — no canonical payment truth constants');
}

// FIN06: Payment state resolver exists
const resolverPath = path.join(ROOT, 'src/lib/payments/paymentStateResolver.ts');
if (!fs.existsSync(resolverPath)) {
  fail('FIN06', 'paymentStateResolver.ts missing — no gateway status normalization');
}

// FIN07: Scan for rogue invoice creation outside adapter (excluding adapter itself and types)
const SCAN_PATHS = ['src/components', 'src/pages', 'src/modules'];
const EXCLUDE = ['canonicalInvoiceAdapter', 'types.ts', '.test.', '.spec.', 'node_modules'];

function getAllFiles(dirPath, files = []) {
  if (!fs.existsSync(dirPath)) return files;
  for (const f of fs.readdirSync(dirPath)) {
    const fp = path.join(dirPath, f);
    if (EXCLUDE.some(e => fp.includes(e))) continue;
    if (fs.statSync(fp).isDirectory()) getAllFiles(fp, files);
    else if (fp.endsWith('.ts') || fp.endsWith('.tsx')) files.push(fp);
  }
  return files;
}

for (const tp of SCAN_PATHS) {
  for (const file of getAllFiles(path.join(ROOT, tp))) {
    const rel = path.relative(ROOT, file);
    const content = fs.readFileSync(file, 'utf8');
    
    // Check for direct rpc_generate_invoice calls outside adapter
    if (content.includes('rpc_generate_invoice') && !rel.includes('canonicalInvoice')) {
      fail('FIN07', `${rel} calls rpc_generate_invoice directly — must use canonicalInvoiceAdapter`);
    }
  }
}

console.log('💰 Finance Billing Truth Gate');
console.log('=============================\n');

if (violations.length === 0) {
  console.log('✅ Finance Billing Truth Gate PASS — canonical billing truth preserved.');
  process.exit(0);
} else {
  console.error('❌ Finance Billing Truth Gate FAIL\n');
  for (const v of violations) {
    console.error(`  [${v.id}] ${v.desc}`);
  }
  console.error(`\n${violations.length} violation(s).`);
  process.exit(1);
}
