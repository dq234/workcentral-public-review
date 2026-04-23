#!/usr/bin/env node
/**
 * LSMP — VO Market Readiness Validator (Workcentral)
 * Gates:
 *  G0 Repo Integrity
 *  G1 VO Payment MUST Create Portal Identity (P0)
 *  G2 No Mock Subscription Service (P0)
 *  G3 Subscription Management Route Exists (P0)
 *  G4 UI Calls vo-update-subscription (P0)
 *  G5 Welcome Email Observable (P1)
 *  G6 Orphan Cleanup Enforcement Exists (P2)
 *  G7 Security Invariants (P0)
 *
 * Artifact: artifacts/vo_market_readiness_violations.json
 * Exit: 0=GO, 1=NO-GO
 */

import fs from "node:fs/promises";
import path from "node:path";
import { existsSync } from "node:fs";

const ROOT = process.cwd();
const abs = (p) => path.join(ROOT, p);
const rel = (p) => path.relative(ROOT, p);

const ARTIFACT_DIR = "artifacts";
const ARTIFACT_FILE = "artifacts/vo_market_readiness_violations.json";

const REQUIRED = [
  "supabase/functions/vo-verify-payment/index.ts",
  "supabase/functions/vo-update-subscription/index.ts",
  "src/services/subscriptions/userSubscriptionService.ts",
  ".github/workflows/security-gates.yml",
];

const PORTAL_ROUTE_CANDIDATES = [
  "src/pages/app/services/virtual-office/components/tabs/SubscriptionManagementTab.tsx",
  "src/components/subscription/SubscriptionDashboard.tsx",
  "src/pages/company/CompanySubscriptionManagement.tsx",
  "src/App.tsx",
];

const IGNORE_DIRS = new Set(["node_modules", ".git", "dist", "build", "coverage", ".next", "out", "artifacts", ".cache"]);

async function walk(dir) {
  const out = [];
  let entries;
  try { entries = await fs.readdir(dir, { withFileTypes: true }); } catch { return out; }
  entries.sort((a, b) => a.name.localeCompare(b.name));
  for (const e of entries) {
    if (IGNORE_DIRS.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(p)));
    else if (/\.(ts|tsx|js|mjs)$/.test(e.name)) out.push(p);
  }
  return out;
}

function lineOf(text, needle) {
  const idx = typeof needle === "string" ? text.indexOf(needle) : text.search(needle);
  if (idx === -1) return null;
  return text.slice(0, idx).split("\n").length;
}

/** @type {Array<{gate:string,severity:"P0"|"P1"|"P2",file:string,line:number|null,match:string,message:string}>} */
const violations = [];
function fail(gate, severity, file, line, match, message) {
  violations.push({ gate, severity, file, line: line ?? null, match, message });
}

async function mustRead(file, gate, severity = "P0") {
  if (!existsSync(abs(file))) {
    fail(gate, severity, file, null, file, `Missing required file: ${file}`);
    return null;
  }
  return fs.readFile(abs(file), "utf8");
}

/** G0 */
async function runG0() {
  let pass = true;
  for (const f of REQUIRED) {
    if (!existsSync(abs(f))) {
      fail("G0", "P0", f, null, f, `Required file missing: ${f}`);
      pass = false;
    }
  }
  return pass;
}

/** G1: vo-verify-payment must set identity + create profile/auth */
async function runG1() {
  const file = "supabase/functions/vo-verify-payment/index.ts";
  const text = await mustRead(file, "G1", "P0");
  if (!text) return false;

  const linksUserId =
    /vo_customers/.test(text) &&
    (/user_id/.test(text) && /(update|upsert|insert)/.test(text));

  const createsProfile =
    /profiles/.test(text) && /(insert|upsert)/.test(text);

  const createsAuthUser =
    /(admin\.auth\.createUser|createUser\(|inviteUserByEmail|generateLink)/.test(text);

  if (!linksUserId) {
    fail("G1", "P0", file, null, "vo_customers.user_id", "vo-verify-payment does not appear to link the customer to an auth user (vo_customers.user_id remains NULL risk).");
    return false;
  }
  if (!createsProfile && !createsAuthUser) {
    fail("G1", "P0", file, null, "profiles/auth invite", "vo-verify-payment does not create a profiles row or auth invite/user creation. Paying customers cannot log into portal.");
    return false;
  }
  return true;
}

/** G2: userSubscriptionService must not be mock */
async function runG2() {
  const file = "src/services/subscriptions/userSubscriptionService.ts";
  const text = await mustRead(file, "G2", "P0");
  if (!text) return false;

  const mockSignals = [
    /return\s+mock/i,
    /\/\/\s*mock/i,
    /Mock:/i,
    /TODO:\s*replace/i,
    /hardcoded/i,
  ];

  const hit = mockSignals.find((re) => re.test(text));
  if (hit) {
    fail("G2", "P0", file, lineOf(text, hit), String(hit), "userSubscriptionService.ts appears to return mock data. Must be backed by DB/RPC/edge function.");
    return false;
  }
  return true;
}

/** G3: subscription management route/page must exist */
async function runG3() {
  const candidates = PORTAL_ROUTE_CANDIDATES.filter((f) => existsSync(abs(f)));
  if (candidates.length === 0) {
    fail("G3", "P0", "src/**", null, "SubscriptionManagementPage", "No portal subscription management page/route found in expected locations.");
    return false;
  }

  const needles = [/upgrade/i, /downgrade/i, /add-?on/i, /bulk/i, /manage subscription/i, /plan/i];
  let found = false;

  for (const f of candidates) {
    const t = await fs.readFile(abs(f), "utf8");
    if (needles.some((re) => re.test(t))) { found = true; break; }
  }

  if (!found) {
    fail("G3", "P0", candidates[0], null, "subscription management UI", "Portal route files exist but no obvious subscription management UI copy/controls found (upgrade/downgrade/add-ons/bulk).");
    return false;
  }
  return true;
}

/** G4: UI must call vo-update-subscription (no placeholder) */
async function runG4() {
  const files = await walk(abs("src"));
  const hits = [];
  for (const f of files) {
    const t = await fs.readFile(f, "utf8");
    if (/vo-update-subscription/.test(t)) hits.push(rel(f));
  }
  if (hits.length === 0) {
    fail("G4", "P0", "src/**", null, "vo-update-subscription", "No UI code references vo-update-subscription. Plan changes cannot work end-to-end.");
    return false;
  }
  return true;
}

/** G5: welcome email observable via logs/audit inserts */
async function runG5() {
  const file = "supabase/functions/vo-verify-payment/index.ts";
  const text = await mustRead(file, "G5", "P1");
  if (!text) return false;

  const observable =
    /(vo_email_log|email_logs|notification_logs|audit_events)/.test(text) &&
    /(insert|upsert)/.test(text);

  if (!observable) {
    fail("G5", "P1", file, null, "email observability", "Welcome email is not observable (no email log/audit insert). Delivery failures will be silent.");
    return false;
  }
  return true;
}

/** G6: orphan cleanup exists */
async function runG6() {
  const cronCandidates = [
    "supabase/functions/vo-daily-renewals/index.ts",
    "supabase/functions/vo-cleanup-orphans/index.ts",
  ].filter((f) => existsSync(abs(f)));

  let pass = false;

  for (const f of cronCandidates) {
    const t = await fs.readFile(abs(f), "utf8");
    if (/(pending_payment|orphan|cleanup|expire)/i.test(t)) { pass = true; break; }
  }

  if (!pass) {
    const verifyPayment = await mustRead("supabase/functions/vo-verify-payment/index.ts", "G6", "P2");
    if (verifyPayment && /(pending_payment|unpaid|cleanup|expire)/i.test(verifyPayment)) pass = true;
  }

  if (!pass) {
    fail("G6", "P2", "supabase/functions/**", null, "orphan cleanup", "No orphan cleanup cron/worker found and vo-verify-payment does not appear to close stale pending_payment subscriptions.");
    return false;
  }
  return true;
}

/** G7: security invariants — service_role in user-facing fn must be guarded */
async function runG7() {
  const files = await walk(abs("supabase/functions"));
  let pass = true;

  for (const f of files) {
    const r = rel(f);
    if (r.includes("/_shared/")) continue;
    const t = await fs.readFile(f, "utf8");

    const usesServiceRole = /SUPABASE_SERVICE_ROLE_KEY/.test(t);
    if (!usesServiceRole) continue;

    const userFacing = /req\.headers\.get\(\s*['"]authorization['"]\s*\)/i.test(t);
    if (!userFacing) continue;

    // Must verify the auth token before proceeding
    const validatesAuth = /(getUser|verifyToken|auth\.getUser)\s*\(/.test(t);
    if (!validatesAuth) {
      fail("G7", "P0", r, null, "service_role without auth validation", "User-facing function uses service_role without validating the auth token.");
      pass = false;
    }
  }
  return pass;
}

const GATES = [
  ["G0", runG0],
  ["G1", runG1],
  ["G2", runG2],
  ["G3", runG3],
  ["G4", runG4],
  ["G5", runG5],
  ["G6", runG6],
  ["G7", runG7],
];

console.log("\n╔══════════════════════════════════════════════════════════════╗");
console.log("║  LSMP · VO Market Readiness Validator (Workcentral)         ║");
console.log("╚══════════════════════════════════════════════════════════════╝\n");

let allPass = true;
const results = {};

for (const [id, fn] of GATES) {
  process.stdout.write(`  ${id} — `);
  let ok = false;
  try { ok = await fn(); } catch (e) {
    ok = false;
    fail(id, "P0", "validator-runtime", null, "uncaught", `Gate threw: ${e?.message ?? String(e)}`);
  }
  results[id] = ok ? "PASS" : "FAIL";
  console.log(ok ? "✅ PASS" : "❌ FAIL");
  if (!ok) allPass = false;
}

const summary = {
  total: violations.length,
  p0: violations.filter(v => v.severity === "P0").length,
  p1: violations.filter(v => v.severity === "P1").length,
  p2: violations.filter(v => v.severity === "P2").length,
};

const artifact = {
  lsmp: "LSMP-VO-Market-Readiness",
  run_at: new Date().toISOString(),
  status: allPass ? "PASS" : "FAIL",
  gates: results,
  violations,
  summary,
};

await fs.mkdir(abs(ARTIFACT_DIR), { recursive: true });
await fs.writeFile(abs(ARTIFACT_FILE), JSON.stringify(artifact, null, 2), "utf8");
console.log(`\n  📄 Artifact → ${ARTIFACT_FILE}`);

if (!allPass) {
  console.log("\n  Violations:");
  for (const v of violations) {
    console.log(`  [${v.gate}][${v.severity}] ${v.file}:${v.line ?? "?"}  ${v.message}`);
  }
  console.log(`\n  ❌ VERDICT: NO-GO — ${summary.total} violation(s) (${summary.p0} P0)\n`);
  process.exit(1);
}

console.log("\n  ✅ VERDICT: GO — VO market readiness gates passed.\n");
process.exit(0);
