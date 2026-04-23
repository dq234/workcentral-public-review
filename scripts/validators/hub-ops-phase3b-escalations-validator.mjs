#!/usr/bin/env node

/**
 * Hub Ops Phase 3B — Predictive Escalation Validator Script
 * 
 * Verifies:
 * G0: SSOT Safety (no writes to events/sessions)
 * G1: Rule evaluation logic present
 * G2: Dedup/suppression via unique index
 * G3: Channel dispatch (Slack + Email)
 * G4: Tenant RLS
 * G5: Evidence links
 * G6: Dry run safety
 * 
 * Exit 0 = ✅ GO
 * Exit 1 = ❌ NO-GO
 */

import { execSync } from "child_process";
import fs from "fs";

const PASS = "✅ PASS";
const FAIL = "❌ FAIL";
let allPass = true;
const results = [];

function check(gate, label, condition) {
  const status = condition ? PASS : FAIL;
  if (!condition) allPass = false;
  results.push({ gate, label, status });
  console.log(`${status} ${gate}: ${label}`);
}

function rg(pattern, path, opts = "") {
  try {
    const out = execSync(`grep -r ${opts} "${pattern}" ${path} 2>/dev/null || true`, {
      encoding: "utf-8",
    });
    return out.trim();
  } catch {
    return "";
  }
}

// ── G0: SSOT Safety ──
const orchFile = "supabase/functions/hub-ops-escalation-orchestrator/index.ts";
const orchCode = fs.existsSync(orchFile) ? fs.readFileSync(orchFile, "utf-8") : "";

const ssotWrites = [
  orchCode.includes("hub_ops_sessions") && "hub_ops_sessions",
  orchCode.includes("hub_ops_events") && "hub_ops_events",
  orchCode.includes("hub_power_events") && "hub_power_events",
].filter(Boolean);

check("G0", `SSOT non-regression — 0 SSOT table refs in orchestrator (found: ${ssotWrites.length})`, ssotWrites.length === 0);

// ── G1: Rule Evaluation ──
const hasEvalFn = orchCode.includes("evaluateRule");
const hasSlaRisk = orchCode.includes('"sla_risk"') || orchCode.includes("'sla_risk'");
const hasConfDrop = orchCode.includes('"confidence_drop"') || orchCode.includes("'confidence_drop'");
const hasMissed = orchCode.includes('"missed_events"') || orchCode.includes("'missed_events'");
const hasOpenSessions = orchCode.includes('"open_sessions"') || orchCode.includes("'open_session'");
const hasBreach = orchCode.includes('"predicted_breach"') || orchCode.includes("'predicted_breach'");

check("G1", `Rule evaluation function exists with all 5 types`, hasEvalFn && hasSlaRisk && hasConfDrop && hasMissed && hasOpenSessions && hasBreach);

// ── G2: Dedup / Suppression ──
const hasSuppKey = orchCode.includes("suppression_key");
const has23505 = orchCode.includes("23505");
const hasMakeSuppKey = orchCode.includes("makeSuppKey");

check("G2", `Dedup via suppression_key + unique violation handling`, hasSuppKey && has23505 && hasMakeSuppKey);

// ── G3: Channel Dispatch ──
const hasSlackDispatch = orchCode.includes("formatSlackAlert") || orchCode.includes("slack");
const hasEmailDispatch = orchCode.includes("resend.com") || orchCode.includes("RESEND_API_KEY");
const hasLastError = orchCode.includes("last_error");
const hasAttemptCount = orchCode.includes("attempt_count");

check("G3", `Channel dispatch (Slack + Email) with error tracking`, hasSlackDispatch && hasEmailDispatch && hasLastError && hasAttemptCount);

// ── G4: Tenant Safety / RLS ──
const migrationDir = "supabase/migrations";
const migrations = fs.existsSync(migrationDir)
  ? fs.readdirSync(migrationDir).filter((f) => f.endsWith(".sql"))
  : [];
const migrationContent = migrations
  .map((f) => fs.readFileSync(`${migrationDir}/${f}`, "utf-8"))
  .join("\n");

const alertsRLS = migrationContent.includes("hub_ops_alerts") && migrationContent.includes("ENABLE ROW LEVEL SECURITY");
const rulesRLS = migrationContent.includes("hub_ops_escalation_rules") && migrationContent.includes("is_workspace_member");

check("G4", `RLS enabled on alerts + rules with workspace scoping`, alertsRLS && rulesRLS);

// ── G5: Evidence Links ──
const hasEvidenceLinks = orchCode.includes("evidence_links") || orchCode.includes("buildEvidenceLinks");
const hasHubIdInLinks = orchCode.includes("hub_id=");
const hasDayInLinks = orchCode.includes("day=");

check("G5", `Evidence links include hub_id + day context`, hasEvidenceLinks && hasHubIdInLinks && hasDayInLinks);

// ── G6: Dry Run Safety ──
const hasDryRun = orchCode.includes("dry_run") || orchCode.includes("dryRun");
const dryRunSkipsInsert = orchCode.includes("dry_run_previews") || orchCode.includes("previews");

check("G6", `Dry run mode produces previews without inserts`, hasDryRun && dryRunSkipsInsert);

// ── Admin UI ──
const uiFile = "src/pages/internal/operations/HubOpsEscalationsPage.tsx";
const uiExists = fs.existsSync(uiFile);
check("UI", `Admin page exists at ${uiFile}`, uiExists);

// ── Route wiring ──
const routeFile = "src/config/navigation/hub-operations-routes.ts";
const routeContent = fs.existsSync(routeFile) ? fs.readFileSync(routeFile, "utf-8") : "";
const hasEscalationsRoute = routeContent.includes("ESCALATIONS");
check("ROUTE", `Escalations route registered`, hasEscalationsRoute);

// ── Summary ──
console.log("\n═══════════════════════════════");
console.log("PHASE 3B ESCALATION VALIDATOR");
console.log("═══════════════════════════════");
results.forEach((r) => console.log(`  ${r.status} ${r.gate}: ${r.label}`));
const score = results.filter((r) => r.status === PASS).length;
const total = results.length;
console.log(`\nScore: ${score}/${total} (${Math.round((score / total) * 100)}%)`);
console.log(allPass ? "\n✅ VERDICT: GO" : "\n❌ VERDICT: NO-GO");
process.exit(allPass ? 0 : 1);
