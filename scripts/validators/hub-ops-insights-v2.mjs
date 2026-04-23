#!/usr/bin/env node
/**
 * Hub Ops Insights v2 Validator Script
 * Validates that /insights is a pure intelligence renderer.
 */
import { readFileSync, existsSync } from 'fs';

const PAGE = 'src/pages/internal/operations/HubOperationsInsightsPage.tsx';
const HOOK = 'src/hooks/internal/useHubOpsIntelligence.ts';
const ROUTES = 'src/config/navigation/hub-operations-routes.ts';

let failures = 0;
let passes = 0;

function gate(id, label, pass, detail) {
  const status = pass ? '✅ PASS' : '❌ FAIL';
  console.log(`${status}  ${id} — ${label}`);
  if (detail) console.log(`         ${detail}`);
  pass ? passes++ : failures++;
}

// Read files
if (!existsSync(PAGE)) {
  console.error(`FATAL: ${PAGE} not found`);
  process.exit(1);
}
const page = readFileSync(PAGE, 'utf-8');
const hook = existsSync(HOOK) ? readFileSync(HOOK, 'utf-8') : '';
const routes = existsSync(ROUTES) ? readFileSync(ROUTES, 'utf-8') : '';

// G0 — No SSOT write paths
const hasMutations = /\.insert\s*\(|\.update\s*\(|\.delete\s*\(|\.upsert\s*\(/.test(page);
gate('G0', 'No SSOT write paths (CRITICAL)', !hasMutations,
  hasMutations ? 'Found direct mutation calls in page' : 'Zero direct mutations in page');

// G1 — No v1 rule-engine
const hasV1Imports = /useHubInsights|insightsEngine|hub_daily_operations|generateAllInsights|GeneratedInsight/.test(page);
gate('G1', 'No v1 rule-engine (CRITICAL)', !hasV1Imports,
  hasV1Imports ? 'Found v1 intelligence references in page' : 'Zero v1 references');

// G2 — Intelligence SSOT wiring
const hasInsightsDaily = /useHubOpsInsightsDaily/.test(page);
const hasBriefHook = /useHubOpsExecutiveBrief/.test(page);
const hasTrend = /useHubOpsInsightsTrend/.test(page);
gate('G2', 'Intelligence SSOT wiring (CRITICAL)', hasInsightsDaily && hasBriefHook && hasTrend,
  `insights_daily=${hasInsightsDaily}, brief=${hasBriefHook}, trend=${hasTrend}`);

// G3 — Executive brief exactness
const hasMarkdown = /ReactMarkdown/.test(page) && /brief_markdown/.test(page);
gate('G3', 'Executive brief renders stored markdown', hasMarkdown);

// G4 — SLA risk explainability
const hasSLA = /sla_risk_pct/.test(page) && /predicted_breach/.test(page) && /sla_risk_factors/.test(page);
gate('G4', 'SLA risk explainability', hasSLA);

// G5 — Confidence integrity
const hasConf = /ops_confidence_score/.test(page) && /ops_confidence_factors/.test(page);
gate('G5', 'Confidence score integrity', hasConf);

// G6 — Downtime analytics
const hasDowntime = /downtime_minutes/.test(page);
gate('G6', 'Downtime analytics', hasDowntime);

// G7 — Hygiene panel
const hasHygiene = /missed_event_flags/.test(page) && /missed_event_count/.test(page);
gate('G7', 'Hygiene panel', hasHygiene);

// G8 — Cost signals
const hasCostHandling = /missing_policy/.test(page) && /cost_correlation/.test(page);
gate('G8', 'Cost signal handling', hasCostHandling);

// G9 — Drilldown coverage
const drilldownLinks = (page.match(/drilldownToHistory|drilldownToToday|HUB_OPS_ROUTES\.\w+/g) || []).length;
gate('G9', 'Drilldown coverage (CRITICAL)', drilldownLinks >= 8,
  `${drilldownLinks} drilldown references found (need ≥8)`);

// G10 — Drilldown correctness
const hasDateParams = /start.*day|end.*day/.test(page);
const hasDomainParam = /domain.*power/.test(page);
gate('G10', 'Drilldown correctness', hasDateParams && hasDomainParam,
  `date_params=${hasDateParams}, domain_param=${hasDomainParam}`);

// G11 — Access control
const hasRoleGate = /InternalAccessGate/.test(routes) && /isAdmin/.test(page);
const hasHubScoping = /useHubContext/.test(page);
gate('G11', 'Access control (CRITICAL)', hasRoleGate && hasHubScoping,
  `role_gate=${hasRoleGate}, hub_scoping=${hasHubScoping}`);

// Hook validation — read-only
const hookHasMutations = /\.insert\s*\(|\.update\s*\(|\.delete\s*\(/.test(hook);
const hookReadsCorrectTables = /hub_ops_insights_daily/.test(hook) && /hub_ops_executive_briefs/.test(hook);
gate('H0', 'Hook reads correct SSOT tables', hookReadsCorrectTables);
gate('H1', 'Hook has no direct mutations', !hookHasMutations);

// Summary
console.log(`\n${'═'.repeat(50)}`);
console.log(`PASSED: ${passes}/${passes + failures}`);
console.log(`SCORE: ${((passes / (passes + failures)) * 100).toFixed(0)}%`);
const criticalPass = !hasMutations && !hasV1Imports && hasInsightsDaily && hasBriefHook && drilldownLinks >= 8 && hasRoleGate && hasHubScoping;
console.log(`CRITICAL GATES: ${criticalPass ? '✅ ALL PASS' : '❌ FAILURE'}`);
console.log(`VERDICT: ${criticalPass && failures === 0 ? '✅ GO' : failures <= 2 ? '🟡 CONDITIONAL' : '❌ NO-GO'}`);
process.exit(failures > 0 ? 1 : 0);
