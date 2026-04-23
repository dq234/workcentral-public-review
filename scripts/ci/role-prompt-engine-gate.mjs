// scripts/ci/role-prompt-engine-gate.mjs
// Fail-closed CI gate for Role Prompt Engine adoption.
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();

function mustExist(relPath) {
  const abs = path.join(ROOT, relPath);
  if (!fs.existsSync(abs)) {
    fail(`Missing required file: ${relPath}`);
  }
  return abs;
}

function read(relPath) {
  const abs = path.join(ROOT, relPath);
  return fs.readFileSync(abs, "utf8");
}

const failures = [];
function fail(msg) {
  failures.push(msg);
}

function finish() {
  if (failures.length) {
    console.error("❌ Role Prompt Engine Gate FAIL\n");
    for (const f of failures) console.error(`  - ${f}`);
    process.exit(1);
  }
  console.log("✅ Role Prompt Engine Gate PASS");
  process.exit(0);
}

// --------------------
// REQUIRED FILES
// --------------------
const MATRIX = "src/content/rolePromptMatrix.ts";
const RESOLVER = "src/lib/ux/rolePromptResolver.ts";
const BANNER = "src/components/ux/SystemStatusBanner.tsx";

mustExist(MATRIX);
mustExist(RESOLVER);
mustExist(BANNER);

// --------------------
// MATRIX CONTENT CHECKS
// --------------------
const matrixContent = read(MATRIX);

const REQUIRED_ROLES = [
  "client_user",
  "prospect_user",
  "client_admin",
  "internal_ops",
  "finance_team",
  "support_team",
  "super_admin",
];

const REQUIRED_MODULES = [
  "system",
  "dashboard",
  "bookings",
  "billing",
  "reports",
  "admin_users",
  "tickets",
  "ai_widgets",
];

const REQUIRED_STATES = [
  "empty",
  "live",
  "locked",
  "trial",
  "limit_reached",
  "success",
  "error",
  "pending",
  "impersonation",
  "maintenance",
];

for (const r of REQUIRED_ROLES) {
  if (!matrixContent.includes(r)) fail(`rolePromptMatrix missing role: "${r}"`);
}
for (const m of REQUIRED_MODULES) {
  if (!matrixContent.includes(m)) fail(`rolePromptMatrix missing module: "${m}"`);
}
for (const s of REQUIRED_STATES) {
  if (!matrixContent.includes(s)) fail(`rolePromptMatrix missing state: "${s}"`);
}

// --------------------
// RESOLVER CHECKS
// --------------------
const resolverContent = read(RESOLVER);

if (!resolverContent.includes("resolveRolePrompt")) {
  fail(`rolePromptResolver must export resolveRolePrompt()`);
}

for (const h of ["maintenance", "impersonation", "fallback"]) {
  if (!resolverContent.toLowerCase().includes(h)) {
    fail(`rolePromptResolver missing behavior: "${h}"`);
  }
}

if (!resolverContent.includes("body")) {
  fail(`rolePromptResolver should return PromptSpec with { body }`);
}

// --------------------
// BANNER CHECKS
// --------------------
const bannerContent = read(BANNER);
if (!bannerContent.includes("SystemStatusBanner")) {
  fail(`SystemStatusBanner component not found in ${BANNER}`);
}
// Banner uses resolver directly or via hook
if (!bannerContent.includes("resolveRolePrompt") && !bannerContent.includes("useRolePrompt")) {
  fail(`SystemStatusBanner must call resolveRolePrompt() or useRolePrompt()`);
}

// --------------------
// LAYOUT MOUNT CHECKS
// --------------------
function walk(dir, out = []) {
  const abs = path.join(ROOT, dir);
  if (!fs.existsSync(abs)) return out;
  const entries = fs.readdirSync(abs, { withFileTypes: true });
  for (const e of entries) {
    const p = path.join(abs, e.name);
    if (e.isDirectory()) walk(path.join(dir, e.name), out);
    else if (e.isFile() && (p.endsWith(".tsx") || p.endsWith(".ts"))) out.push(p);
  }
  return out;
}

const allSrcFiles = walk("src");

const bannerMounts = allSrcFiles.filter((f) =>
  fs.readFileSync(f, "utf8").includes("<SystemStatusBanner")
);

if (bannerMounts.length < 2) {
  fail(
    `SystemStatusBanner must be mounted in ≥2 layout shells. Found ${bannerMounts.length}.`
  );
}

// --------------------
// TARGET MODULE USAGE
// --------------------
// Accept both resolveRolePrompt (direct) and useRolePrompt (hook wrapper)
const RESOLVER_PATTERN = /resolveRolePrompt|useRolePrompt/;

const REQUIRED_TARGET_FILES = [
  "src/pages/app/BookingsPage.tsx",
];

for (const rf of REQUIRED_TARGET_FILES) {
  const abs = path.join(ROOT, rf);
  if (!fs.existsSync(abs)) fail(`Required target missing: ${rf}`);
  else {
    const c = fs.readFileSync(abs, "utf8");
    if (!RESOLVER_PATTERN.test(c)) {
      fail(`${rf} must use resolveRolePrompt() or useRolePrompt()`);
    }
  }
}

// Heuristic soft-targets
const TARGET_HEURISTICS = [
  { name: "Dashboard surface", mustContain: ["dashboard"] },
  { name: "Billing/subscription surface", mustContain: ["subscriptiongate", "billing", "subscription"] },
  { name: "Reports surface", mustContain: ["analytics", "reports"] },
  { name: "Admin users surface", mustContain: ["usermanagement", "staffdirectory"] },
  { name: "Tickets/support surface", mustContain: ["ticket", "myticket"] },
  { name: "AI widget surface", mustContain: ["aiinsight", "ai_widget"] },
];

for (const h of TARGET_HEURISTICS) {
  const hits = allSrcFiles.filter((f) => {
    const rel = path.relative(ROOT, f).toLowerCase().replace(/\\/g, "/");
    const content = fs.readFileSync(f, "utf8");
    const nameMatch = h.mustContain.some((k) => rel.includes(k.toLowerCase()));
    return nameMatch && RESOLVER_PATTERN.test(content);
  });
  if (hits.length === 0) {
    fail(`No ${h.name} found using resolver. Add useRolePrompt() to at least one relevant component.`);
  }
}

finish();
