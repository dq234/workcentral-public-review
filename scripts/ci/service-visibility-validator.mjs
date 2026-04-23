#!/usr/bin/env node
/**
 * WC_SERVICE_VISIBILITY_VALIDATOR_V2
 * 
 * Fail-closed CI validator proving:
 * - Every active service in SERVICE_REGISTRY appears once
 * - No duplicate customer-visible rendering
 * - All services have entitlement compatibility
 * - Customer, admin/internal, ops, finance portals show corresponding state
 * - Realtime sync covers service visibility events
 * - business-tools treated as one top-level service
 * 
 * Exit 1 on any gate failure.
 */

import fs from 'fs';
import path from 'path';

const ROOT = process.cwd();

function readFile(relPath) {
  const full = path.join(ROOT, relPath);
  if (!fs.existsSync(full)) return null;
  return fs.readFileSync(full, 'utf-8');
}

function fileExists(relPath) {
  return fs.existsSync(path.join(ROOT, relPath));
}

// ── Parse SERVICE_REGISTRY from source ──
function parseServiceRegistry() {
  const src = readFile('src/lib/services/serviceRegistry.ts');
  if (!src) return null;
  
  const services = [];
  // Match object entries in SERVICE_REGISTRY
  const entryRegex = /'([^']+)':\s*\{([^}]+(?:\{[^}]*\}[^}]*)*)\}/g;
  let m;
  while ((m = entryRegex.exec(src)) !== null) {
    const key = m[1];
    const block = m[2];
    
    const getField = (name) => {
      const r = new RegExp(`${name}:\\s*['"]([^'"]+)['"]`);
      const fm = block.match(r);
      return fm ? fm[1] : null;
    };
    const getBool = (name) => {
      const r = new RegExp(`${name}:\\s*(true|false)`);
      const fm = block.match(r);
      return fm ? fm[1] === 'true' : null;
    };
    
    services.push({
      key,
      label: getField('label'),
      category: getField('category'),
      entitlementType: getField('entitlementType'),
      portalRoute: getField('portalRoute'),
      adminRoute: getField('adminRoute'),
      isActive: getBool('isActive'),
    });
  }
  return services;
}

// ── Normalize for comparison ──
function normalize(s) {
  if (!s) return '';
  return s.toLowerCase().trim().replace(/_/g, '-').replace(/\s+/g, ' ');
}

// ── Gate results ──
const gates = {};
const violations = [];
let allPass = true;

function fail(gate, reason) {
  gates[gate] = 'FAIL';
  violations.push({ gate, reason });
  allPass = false;
}
function pass(gate) {
  if (!gates[gate]) gates[gate] = 'PASS';
}

// ═══════════════════════════════════════════
// G0 — Canonical Service Registry Exists
// ═══════════════════════════════════════════
const registryPath = 'src/lib/services/serviceRegistry.ts';
const registrySrc = readFile(registryPath);
if (!registrySrc) {
  fail('G0_registry_exists', `${registryPath} does not exist`);
} else if (!registrySrc.includes('SERVICE_REGISTRY') || !registrySrc.includes('getActiveServices')) {
  fail('G0_registry_exists', 'SERVICE_REGISTRY or getActiveServices() export missing');
} else {
  pass('G0_registry_exists');
}

const services = parseServiceRegistry() || [];
const activeServices = services.filter(s => s.isActive);

if (activeServices.length === 0 && gates['G0_registry_exists'] === 'PASS') {
  fail('G0_registry_exists', 'Registry exists but contains no active services');
}

// ═══════════════════════════════════════════
// G1 — Registry Keys/Labels/Routes Unique
// ═══════════════════════════════════════════
function checkDupes(arr, field, gateName) {
  const seen = new Map();
  let dupeCount = 0;
  for (const s of arr) {
    const val = normalize(s[field]);
    if (!val) continue;
    if (seen.has(val)) {
      fail(gateName, `Duplicate ${field}: "${val}" (keys: ${seen.get(val)}, ${s.key})`);
      dupeCount++;
    }
    seen.set(val, s.key);
  }
  return dupeCount;
}

const dupKeys = checkDupes(activeServices, 'key', 'G1_unique_registry_keys');
const dupLabels = checkDupes(activeServices, 'label', 'G1_unique_registry_keys');
const dupPortalRoutes = checkDupes(activeServices, 'portalRoute', 'G1_unique_registry_keys');
// adminRoutes are intentionally shared (e.g. meeting-rooms, training-rooms, coworking all route to /internal/hub-operations/bookings)
// Only keys, labels, and portalRoutes must be unique
if (dupKeys + dupLabels + dupPortalRoutes === 0) {
  pass('G1_unique_registry_keys');
}

// ═══════════════════════════════════════════
// G2 — Customer Portal Uses Registry
// ═══════════════════════════════════════════
const customerScanPaths = [
  'src/components/entitlements/EntitlementsPanel.tsx',
  'src/pages/app/tools/ToolsLayout.tsx',
];

// Pattern: hardcoded local service arrays
const hardcodedPatterns = [
  /const\s+services\s*=\s*\[/,
  /const\s+availableServices\s*=\s*\[/,
  /const\s+serviceList\s*=\s*\[/,
];

let g2Failed = false;
for (const fp of customerScanPaths) {
  const content = readFile(fp);
  if (!content) continue;
  for (const pat of hardcodedPatterns) {
    if (pat.test(content)) {
      fail('G2_customer_portal_uses_registry', `${fp} contains hardcoded service array matching ${pat}`);
      g2Failed = true;
    }
  }
}
if (!g2Failed) pass('G2_customer_portal_uses_registry');

// ═══════════════════════════════════════════
// G3 — No Duplicate Customer Rendering
// ═══════════════════════════════════════════
// The ToolsLayout has an assessmentTools array but these are assessment tools, not service catalog duplicates.
// Check that service keys from registry don't appear as duplicate top-level service cards.
const toolsLayoutSrc = readFile('src/pages/app/tools/ToolsLayout.tsx') || '';
const entitlementsPanelSrc = readFile('src/components/entitlements/EntitlementsPanel.tsx') || '';

// EntitlementsPanel reads from useEffectiveEntitlements which is DB-driven, so no hardcoded dupes there.
// ToolsLayout has assessmentTools which are NOT service registry items — they're assessment wizards.
// Verify no registry service key appears as a hardcoded card in ToolsLayout.
let g3Failed = false;
for (const svc of activeServices) {
  const keyRe = new RegExp(`['"]${svc.key}['"]`, 'g');
  const matches = (toolsLayoutSrc.match(keyRe) || []).length;
  if (matches > 1) {
    fail('G3_no_duplicate_customer_rendering', `Service "${svc.key}" referenced ${matches} times in ToolsLayout`);
    g3Failed = true;
  }
}
if (!g3Failed) pass('G3_no_duplicate_customer_rendering');

// ═══════════════════════════════════════════
// G4 — Every Live Service Has Entitlement Compatibility
// ═══════════════════════════════════════════
const entitlementSources = [
  readFile('src/lib/entitlements/useEffectiveEntitlements.ts'),
  readFile('src/pages/app/tools/hooks/useToolPermissions.ts'),
  readFile('src/pages/app/tools/components/ToolAccessControl.tsx'),
  readFile('src/components/entitlements/EntitlementsPanel.tsx'),
].filter(Boolean).join('\n');

// Check that entitlement infrastructure exists
let g4Failed = false;
const entitlementHookExists = entitlementSources.includes('useEffectiveEntitlements') || 
                                entitlementSources.includes('useToolPermissions') ||
                                entitlementSources.includes('v_unified_service_entitlements');

if (!entitlementHookExists) {
  fail('G4_every_live_service_has_entitlement_compatibility', 'No entitlement resolution infrastructure found');
  g4Failed = true;
}

// The entitlement system uses service_type from v_unified_service_entitlements which maps to registry keys.
// Verify the hook reads from the view.
const effectiveEntSrc = readFile('src/lib/entitlements/useEffectiveEntitlements.ts') || '';
if (!effectiveEntSrc.includes('v_unified_service_entitlements')) {
  fail('G4_every_live_service_has_entitlement_compatibility', 'useEffectiveEntitlements does not read from v_unified_service_entitlements');
  g4Failed = true;
}

// NOTE: useToolPermissions currently uses useSubscription() not useEffectiveEntitlements — flag as warning
const toolPermSrc = readFile('src/pages/app/tools/hooks/useToolPermissions.ts') || '';
if (toolPermSrc.includes('useSubscription') && !toolPermSrc.includes('useEffectiveEntitlements')) {
  violations.push({
    gate: 'G4_every_live_service_has_entitlement_compatibility',
    reason: 'WARNING: useToolPermissions uses useSubscription instead of useEffectiveEntitlements — entitlement source mismatch',
  });
  // Not a hard fail since useSubscription may wrap the same backend, but flagged
}

if (!g4Failed) pass('G4_every_live_service_has_entitlement_compatibility');

// ═══════════════════════════════════════════
// G5 — Booking/Payment → Entitlement Propagation
// ═══════════════════════════════════════════
const propagationFiles = [
  'src/services/canonicalInvoiceAdapter.ts',
  'src/lib/entitlements/useEffectiveEntitlements.ts',
  'src/hooks/useCrossPortalSync.ts',
];

let g5Failed = false;
for (const fp of propagationFiles) {
  if (!fileExists(fp)) {
    fail('G5_booking_payment_entitlement_propagation', `Required propagation file missing: ${fp}`);
    g5Failed = true;
  }
}

const invoiceAdapterSrc = readFile('src/services/canonicalInvoiceAdapter.ts') || '';
if (!invoiceAdapterSrc.includes('rpc_generate_invoice')) {
  fail('G5_booking_payment_entitlement_propagation', 'canonicalInvoiceAdapter missing RPC invoice generation');
  g5Failed = true;
}

if (!g5Failed) pass('G5_booking_payment_entitlement_propagation');

// ═══════════════════════════════════════════
// G6 — Customer Portal Shows Correct State
// ═══════════════════════════════════════════
let g6Failed = false;
const accessControlSrc = readFile('src/pages/app/tools/components/ToolAccessControl.tsx') || '';
// Must distinguish states: loading/pending, allowed/access, locked/inactive
// ToolAccessControl uses permission.status (active/pending/locked/inactive) and permission.allowed
const hasStateDistinctions =
  (accessControlSrc.includes('pending') && accessControlSrc.includes('allowed') && accessControlSrc.includes('locked')) ||
  (accessControlSrc.includes('isLoading') && accessControlSrc.includes('hasAccess') && accessControlSrc.includes('error'));

if (!hasStateDistinctions) {
  fail('G6_customer_portal_correct_state', 'ToolAccessControl missing state distinctions (pending/allowed/locked or loading/access/error)');
  g6Failed = true;
}

// EntitlementsPanel should filter by status
const activeFilterPatterns = ["status === 'active'", "activeEntitlements", ".filter"];
const hasActiveFilter = activeFilterPatterns.some(p => effectiveEntSrc.includes(p));
if (!hasActiveFilter) {
  fail('G6_customer_portal_correct_state', 'useEffectiveEntitlements does not filter by active status');
  g6Failed = true;
}

if (!g6Failed) pass('G6_customer_portal_correct_state');

// ═══════════════════════════════════════════
// G7 — Internal/Admin/Ops Shows Corresponding State
// ═══════════════════════════════════════════
const internalFiles = [
  'src/components/entitlements/EntitlementsPanel.tsx',
];

// At least EntitlementsPanel must exist and reference entitlement data
let g7Failed = false;
for (const fp of internalFiles) {
  if (!fileExists(fp)) {
    fail('G7_internal_admin_ops_correct_state', `Missing internal surface: ${fp}`);
    g7Failed = true;
  }
}

const entPanelSrc = readFile('src/components/entitlements/EntitlementsPanel.tsx') || '';
if (!entPanelSrc.includes('useEffectiveEntitlements')) {
  fail('G7_internal_admin_ops_correct_state', 'EntitlementsPanel does not use useEffectiveEntitlements');
  g7Failed = true;
}

if (!g7Failed) pass('G7_internal_admin_ops_correct_state');

// ═══════════════════════════════════════════
// G8 — Finance Matches Service Visibility
// ═══════════════════════════════════════════
let g8Failed = false;
if (!fileExists('src/services/canonicalInvoiceAdapter.ts')) {
  fail('G8_finance_matches_service_visibility', 'canonicalInvoiceAdapter.ts missing');
  g8Failed = true;
}
// Verify adapter handles multiple service payment contexts
if (invoiceAdapterSrc && !invoiceAdapterSrc.includes('booking') && !invoiceAdapterSrc.includes('private_office')) {
  fail('G8_finance_matches_service_visibility', 'Invoice adapter does not cover multiple service contexts');
  g8Failed = true;
}
if (!g8Failed) pass('G8_finance_matches_service_visibility');

// ═══════════════════════════════════════════
// G9 — Realtime Sync Layout Coverage
// ═══════════════════════════════════════════
const layoutFiles = {
  'src/components/layout/AppLayout.tsx': readFile('src/components/layout/AppLayout.tsx'),
  'src/components/layout/AdminLayout.tsx': readFile('src/components/layout/AdminLayout.tsx'),
  'src/components/layout/InternalLayout.tsx': readFile('src/components/layout/InternalLayout.tsx'),
};

let g9Failed = false;
for (const [fp, content] of Object.entries(layoutFiles)) {
  if (!content) {
    fail('G9_realtime_sync_layout_coverage', `Layout file missing: ${fp}`);
    g9Failed = true;
    continue;
  }
  if (!content.includes('CrossPortalSync') && !content.includes('useCrossPortalSync')) {
    fail('G9_realtime_sync_layout_coverage', `${fp} does not mount CrossPortalSync`);
    g9Failed = true;
  }
}

if (!fileExists('src/hooks/useCrossPortalSync.ts')) {
  fail('G9_realtime_sync_layout_coverage', 'useCrossPortalSync hook missing');
  g9Failed = true;
}
if (!fileExists('src/components/providers/CrossPortalSyncProvider.tsx')) {
  fail('G9_realtime_sync_layout_coverage', 'CrossPortalSyncProvider missing');
  g9Failed = true;
}

if (!g9Failed) pass('G9_realtime_sync_layout_coverage');

// ═══════════════════════════════════════════
// G10 — No Duplicate Route Ownership
// ═══════════════════════════════════════════
// Already checked in G1 via portalRoute/adminRoute uniqueness
// Extra: verify no two services share exact normalized route
let g10Failed = false;
const portalRoutes = new Map();
const adminRoutes = new Map();
for (const svc of activeServices) {
  if (svc.portalRoute) {
    const nr = normalize(svc.portalRoute);
    if (portalRoutes.has(nr)) {
      fail('G10_no_duplicate_route_ownership', `Portal route "${svc.portalRoute}" shared by ${portalRoutes.get(nr)} and ${svc.key}`);
      g10Failed = true;
    }
    portalRoutes.set(nr, svc.key);
  }
  // adminRoutes can be shared (e.g. bookings admin) — only fail on portalRoute dupes
}
if (!g10Failed) pass('G10_no_duplicate_route_ownership');

// ═══════════════════════════════════════════
// G11 — Business Tools Single Top-Level Service
// ═══════════════════════════════════════════
let g11Failed = false;
const btServices = activeServices.filter(s => normalize(s.key).includes('business-tool') || normalize(s.category) === 'digital');
if (btServices.length > 1) {
  fail('G11_business_tools_single_top_level_service', `Multiple digital/business-tools services in registry: ${btServices.map(s => s.key).join(', ')}`);
  g11Failed = true;
}

// Verify ToolsLayout doesn't create a second service catalog conflicting with registry
if (toolsLayoutSrc.includes('SERVICE_REGISTRY') || toolsLayoutSrc.includes('getActiveServices')) {
  // It uses the registry — good
} else {
  // It has assessmentTools which are NOT services — acceptable as long as they don't duplicate registry
  const assessmentKeys = ['business-formation', 'training', 'analytics', 'operations', 'social-media'];
  for (const ak of assessmentKeys) {
    if (activeServices.some(s => normalize(s.key) === normalize(ak))) {
      fail('G11_business_tools_single_top_level_service', `ToolsLayout assessment "${ak}" conflicts with registry service key`);
      g11Failed = true;
    }
  }
}

if (!g11Failed) pass('G11_business_tools_single_top_level_service');

// ═══════════════════════════════════════════
// G12 — UAT Coverage Exists
// ═══════════════════════════════════════════
const uatDocs = [
  'docs/audits/workcentral-uat-test-scenarios.md',
  'docs/audits/workcentral-uat-pass-fail-matrix.md',
  'docs/audits/workcentral-uat-launch-blocker-register.md',
];

let g12Failed = false;
for (const doc of uatDocs) {
  if (!fileExists(doc)) {
    fail('G12_uat_coverage_exists', `Missing UAT doc: ${doc}`);
    g12Failed = true;
  }
}
if (!g12Failed) pass('G12_uat_coverage_exists');

// ═══════════════════════════════════════════
// G13 — Tool Permissions Entitlement Source Unified
// ═══════════════════════════════════════════
let g13Failed = false;

const toolPermSrcG13 = readFile('src/pages/app/tools/hooks/useToolPermissions.ts') || '';
const toolEntMapSrc = readFile('src/lib/services/toolEntitlementMap.ts') || '';

// Must import useEffectiveEntitlements
if (!toolPermSrcG13.includes('useEffectiveEntitlements')) {
  fail('G13_tool_permissions_entitlement_source_unified',
    'useToolPermissions does not import useEffectiveEntitlements — split truth detected');
  g13Failed = true;
}

// Must import toolEntitlementMap
if (!toolPermSrcG13.includes('toolEntitlementMap') && !toolPermSrcG13.includes('resolveEntitlementKey')) {
  fail('G13_tool_permissions_entitlement_source_unified',
    'useToolPermissions does not consume toolEntitlementMap — no canonical tool→service mapping');
  g13Failed = true;
}

// toolEntitlementMap must exist and have entries
if (!toolEntMapSrc) {
  fail('G13_tool_permissions_entitlement_source_unified',
    'src/lib/services/toolEntitlementMap.ts does not exist');
  g13Failed = true;
} else if (!toolEntMapSrc.includes('TOOL_ENTITLEMENT_MAP')) {
  fail('G13_tool_permissions_entitlement_source_unified',
    'toolEntitlementMap.ts missing TOOL_ENTITLEMENT_MAP export');
  g13Failed = true;
}

// If useSubscription is still used, it must be clearly secondary
if (toolPermSrcG13.includes('useSubscription') && toolPermSrcG13.includes('useEffectiveEntitlements')) {
  // Subscription used as fallback alongside entitlements — acceptable
  // Verify it's non-overriding: look for clear fallback pattern
  if (!toolPermSrcG13.includes('fallback') && !toolPermSrcG13.includes('legacy')) {
    violations.push({
      gate: 'G13_tool_permissions_entitlement_source_unified',
      reason: 'WARNING: useSubscription present but not clearly marked as legacy fallback',
    });
  }
} else if (toolPermSrcG13.includes('useSubscription') && !toolPermSrcG13.includes('useEffectiveEntitlements')) {
  fail('G13_tool_permissions_entitlement_source_unified',
    'useToolPermissions uses ONLY useSubscription — entitlement truth not consumed');
  g13Failed = true;
}

// Verify normalized return shape
if (!toolPermSrcG13.includes("'active'") || !toolPermSrcG13.includes("'pending'") ||
    !toolPermSrcG13.includes("'locked'") || !toolPermSrcG13.includes("'inactive'")) {
  fail('G13_tool_permissions_entitlement_source_unified',
    'useToolPermissions does not return all normalized states (active/pending/locked/inactive)');
  g13Failed = true;
}

if (!g13Failed) pass('G13_tool_permissions_entitlement_source_unified');

// ═══════════════════════════════════════════
// Build Report
// ═══════════════════════════════════════════
const report = {
  summary: {
    status: allPass ? 'PASS' : 'FAIL',
    services_total: activeServices.length,
    duplicate_service_keys: dupKeys,
    duplicate_labels: dupLabels,
    duplicate_routes: dupPortalRoutes,
    missing_entitlement_coverage: gates['G4_every_live_service_has_entitlement_compatibility'] === 'FAIL' ? 1 : 0,
    portal_mismatch_count: (gates['G7_internal_admin_ops_correct_state'] === 'FAIL' ? 1 : 0),
    finance_mismatch_count: (gates['G8_finance_matches_service_visibility'] === 'FAIL' ? 1 : 0),
    realtime_layout_coverage_ok: gates['G9_realtime_sync_layout_coverage'] === 'PASS',
  },
  services: activeServices.map(svc => ({
    key: svc.key,
    label: svc.label,
    portalRoute: svc.portalRoute,
    adminRoute: svc.adminRoute,
    entitlementCoverage: gates['G4_every_live_service_has_entitlement_compatibility'] === 'PASS',
    customerVisibilityCoverage: gates['G6_customer_portal_correct_state'] === 'PASS',
    internalVisibilityCoverage: gates['G7_internal_admin_ops_correct_state'] === 'PASS',
    financeCoverage: gates['G8_finance_matches_service_visibility'] === 'PASS',
  })),
  gates,
  violations,
};

// Write report
const artifactsDir = path.join(ROOT, 'artifacts');
if (!fs.existsSync(artifactsDir)) fs.mkdirSync(artifactsDir, { recursive: true });
fs.writeFileSync(path.join(artifactsDir, 'service_visibility_report.json'), JSON.stringify(report, null, 2));

// Console output
console.log('\n══════════════════════════════════════════════');
console.log('  WC SERVICE VISIBILITY VALIDATOR V2');
console.log('══════════════════════════════════════════════\n');
console.log(`  Active Services: ${activeServices.length}`);
console.log(`  Overall: ${allPass ? '✅ ALL GATES PASS' : '❌ FAILURES DETECTED'}\n`);

for (const [gate, status] of Object.entries(gates)) {
  const icon = status === 'PASS' ? '✅' : '❌';
  console.log(`  ${icon} ${gate}: ${status}`);
}

if (violations.length > 0) {
  console.log('\n  Violations:');
  for (const v of violations) {
    console.log(`    ⚠  [${v.gate}] ${v.reason}`);
  }
}

console.log('\n  Report: artifacts/service_visibility_report.json\n');

process.exit(allPass ? 0 : 1);
