#!/usr/bin/env node
/**
 * Hub Ops Insights Route Validator Script
 * Checks structural integrity of /internal/hub-operations/insights
 * 
 * Usage: node scripts/validators/hub-ops-insights-route.mjs
 */

import { readFileSync, existsSync } from 'fs';
import { resolve } from 'path';

const ROOT = resolve(import.meta.dirname, '../..');
const PASS = '✅ PASS';
const PARTIAL = '🟡 PARTIAL';
const FAIL = '❌ FAIL';

let totalScore = 0;
let maxScore = 0;
const results = [];

function gate(id, label, score, max, reason) {
  totalScore += score;
  maxScore += max;
  const status = score === max ? PASS : score > 0 ? PARTIAL : FAIL;
  results.push({ id, label, status, score, max, reason });
}

function fileContains(relPath, pattern) {
  const full = resolve(ROOT, relPath);
  if (!existsSync(full)) return false;
  const content = readFileSync(full, 'utf-8');
  return typeof pattern === 'string' ? content.includes(pattern) : pattern.test(content);
}

function fileExists(relPath) {
  return existsSync(resolve(ROOT, relPath));
}

// --- Gates ---

const PAGE = 'src/pages/internal/operations/HubOperationsInsightsPage.tsx';

// G0: No SSOT writes
const hasWrite = fileContains(PAGE, /\.(insert|update|delete|upsert|rpc)\s*\(/);
gate('G0', 'No SSOT Violations', hasWrite ? 0 : 2, 2,
  hasWrite ? 'Write calls found on insights page' : 'No write calls — read-only confirmed');

// G1: Route exists + loads
const pageExists = fileExists(PAGE);
const hasHelmet = fileContains(PAGE, '<Helmet>');
const hasEmptyState = fileContains(PAGE, 'PageEmptyState');
gate('G1', 'Route Exists + Loads', pageExists && hasHelmet && hasEmptyState ? 2 : 1, 2,
  `exists=${pageExists}, helmet=${hasHelmet}, emptyState=${hasEmptyState}`);

// G2: Data sources SSOT-derived
const usesHubInsights = fileContains(PAGE, 'useHubInsights');
const usesIntelligenceDaily = fileContains(PAGE, 'useHubOpsInsightsDaily');
const usesExecBrief = fileContains(PAGE, 'useHubOpsExecutiveBrief');
gate('G2', 'Data Sources SSOT', usesHubInsights && usesIntelligenceDaily ? 2 : usesHubInsights ? 1 : 0, 2,
  `hubInsights=${usesHubInsights}, intelligenceDaily=${usesIntelligenceDaily}, execBrief=${usesExecBrief}`);

// G3: Executive Brief wired
gate('G3', 'Executive Brief', usesExecBrief ? 2 : 0, 2,
  usesExecBrief ? 'Brief hook imported' : 'useHubOpsExecutiveBrief NOT imported');

// G4: SLA Risk wired
const hasSlaDisplay = fileContains(PAGE, 'sla_risk') || fileContains(PAGE, 'SLA');
gate('G4', 'SLA Risk Wired', usesIntelligenceDaily && hasSlaDisplay ? 2 : 0, 2,
  `intelligenceDaily=${usesIntelligenceDaily}, slaDisplay=${hasSlaDisplay}`);

// G5: Confidence wired
const hasConfidence = fileContains(PAGE, 'confidence_score') || fileContains(PAGE, 'Confidence');
gate('G5', 'Confidence Wired', usesIntelligenceDaily && hasConfidence ? 2 : 0, 2,
  `intelligenceDaily=${usesIntelligenceDaily}, confidenceDisplay=${hasConfidence}`);

// G6: Downtime analytics
const hasDowntime = fileContains(PAGE, 'downtime') && fileContains(PAGE, 'drilldown');
gate('G6', 'Downtime Analytics', hasDowntime ? 2 : 0, 2,
  hasDowntime ? 'Downtime + drilldown found' : 'No decision-grade downtime analytics');

// G7: Cost signals
const hasCost = fileContains(PAGE, 'cost_correlation') || fileContains(PAGE, 'missing_policy');
gate('G7', 'Cost Signals', hasCost ? 2 : 0, 2,
  hasCost ? 'Cost correlation displayed' : 'No cost signals or missing-policy state');

// G8: Hygiene panel
const hasMissedFlags = fileContains(PAGE, 'MissedEventFlags');
gate('G8', 'Hygiene Panel', hasMissedFlags ? 2 : 0, 2,
  hasMissedFlags ? 'MissedEventFlags component used' : 'MissedEventFlags NOT imported');

// G9: Drilldown coverage
const hasLinks = fileContains(PAGE, /Link\s+to=/) || fileContains(PAGE, /navigate\s*\(/);
gate('G9', 'Drilldown Coverage', hasLinks ? 2 : 0, 2,
  hasLinks ? 'Drilldown links present' : 'ZERO drilldown links — 0% coverage');

// G10: Access control
const routeFile = 'src/config/navigation/hub-operations-routes.ts';
const hasAdminRoles = fileContains(routeFile, 'HUB_OPS_ADMIN_ROLES');
const gateEnforced = !fileContains('src/components/routing/InternalAccessGate.tsx', 'pass-through');
gate('G10', 'Access Control', hasAdminRoles ? (gateEnforced ? 2 : 1) : 0, 2,
  `manifestGated=${hasAdminRoles}, gateEnforced=${gateEnforced}`);

// --- Output ---
console.log('\n═══════════════════════════════════════════');
console.log(' HUB OPS INSIGHTS ROUTE VALIDATOR');
console.log('═══════════════════════════════════════════\n');

for (const r of results) {
  const critical = ['G0', 'G2', 'G9', 'G10'].includes(r.id) ? ' (CRITICAL)' : '';
  console.log(`${r.status} ${r.id}${critical} — ${r.label} [${r.score}/${r.max}]`);
  console.log(`   ${r.reason}\n`);
}

const pct = Math.round((totalScore / maxScore) * 100);
const criticalFail = results.some(r => ['G0', 'G2', 'G9', 'G10'].includes(r.id) && r.score === 0);
const verdict = criticalFail ? '❌ NO-GO' : pct >= 90 ? '✅ GO' : pct >= 80 ? '🟡 CONDITIONAL GO' : '❌ NO-GO';

console.log('═══════════════════════════════════════════');
console.log(`SCORE: ${totalScore}/${maxScore} (${pct}%)`);
console.log(`VERDICT: ${verdict}`);
console.log('═══════════════════════════════════════════\n');

process.exit(criticalFail || pct < 80 ? 1 : 0);
