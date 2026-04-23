// scripts/ci/zoho-salesiq-integration-gate.mjs
// Fail-closed CI gate for Zoho SalesIQ integration integrity.
// Gates S0–S10 per LSMP_ZOHO_SALESIQ_VALIDATOR_V1.

import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const EXTENSIONS = new Set([".ts", ".tsx", ".js", ".jsx"]);
const IGNORE_DIRS = new Set(["node_modules", "dist", "build", ".git", "coverage", ".next"]);

function walk(dir, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const e of entries) {
    if (IGNORE_DIRS.has(e.name)) continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walk(full, acc);
    else if (e.isFile() && EXTENSIONS.has(path.extname(e.name))) acc.push(full);
  }
  return acc;
}

function getLine(content, idx) {
  return content.slice(0, idx).split("\n").length;
}

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), "utf8");
}

function exists(rel) {
  return fs.existsSync(path.join(ROOT, rel));
}

// ─── Results ───
const gates = {};
const failures = [];

function pass(gate, evidence) {
  gates[gate] = { status: "PASS", evidence };
}

function fail(gate, msg, evidence) {
  gates[gate] = { status: "FAIL", evidence: evidence || msg };
  failures.push(`[${gate}] ${msg}`);
}

const srcFiles = walk(path.join(ROOT, "src"));

// ══════════════════════════════════════════════
// S0 — SSOT configuration file exists
// ══════════════════════════════════════════════
const CONFIG_FILE = "src/config/engagement.ts";
if (!exists(CONFIG_FILE)) {
  fail("S0", `Missing SSOT config: ${CONFIG_FILE}`);
} else {
  const cfg = read(CONFIG_FILE);
  const requiredKeys = ["salesiq", "widgetCode", "whatsapp", "phoneNumber", "ENGAGEMENT_EXCLUDED_PATHS", "shouldShowEngagement"];
  const missing = requiredKeys.filter((k) => !cfg.includes(k));
  if (missing.length) {
    fail("S0", `Config missing keys: ${missing.join(", ")}`);
  } else {
    pass("S0", `SSOT config present with all ${requiredKeys.length} required keys.`);
  }
}

// ══════════════════════════════════════════════
// S1 — Core hook files exist
// ══════════════════════════════════════════════
const CORE_FILES = [
  "src/hooks/useSalesIQ.ts",
  "src/components/engagement/PublicEngagementLauncher.tsx",
  "src/components/layout/RootLayoutWrapper.tsx",
  "src/types/global.d.ts",
];
const s1Missing = CORE_FILES.filter((f) => !exists(f));
if (s1Missing.length) {
  fail("S1", `Missing core files: ${s1Missing.join(", ")}`);
} else {
  pass("S1", `All ${CORE_FILES.length} core integration files present.`);
}

// ══════════════════════════════════════════════
// S2 — Widget code consistency (single SSOT)
// ══════════════════════════════════════════════
const WIDGET_CODE_RE = /siq[a-f0-9]{40,}/g;
const widgetCodes = new Map(); // code -> [file:line]

for (const f of srcFiles) {
  const rel = path.relative(ROOT, f).replace(/\\/g, "/");
  const content = fs.readFileSync(f, "utf8");
  let m;
  while ((m = WIDGET_CODE_RE.exec(content)) !== null) {
    const code = m[0];
    if (!widgetCodes.has(code)) widgetCodes.set(code, []);
    widgetCodes.get(code).push(`${rel}:${getLine(content, m.index)}`);
  }
}

if (widgetCodes.size === 0) {
  fail("S2", "No SalesIQ widget codes found in codebase.");
} else if (widgetCodes.size > 2) {
  const details = [...widgetCodes.entries()].map(([code, locs]) => `${code.slice(0, 12)}... → ${locs.join(", ")}`);
  fail("S2", `${widgetCodes.size} distinct widget codes found (expect ≤2 — config SSOT + legacy)`, details.join("\n"));
} else {
  pass("S2", `${widgetCodes.size} widget code(s) found. Locations: ${[...widgetCodes.values()].flat().join(", ")}`);
}

// ══════════════════════════════════════════════
// S3 — No hardcoded widget codes outside SSOT
// ══════════════════════════════════════════════
const WIDGET_SSOT_FILES = new Set([
  "src/config/engagement.ts",
  "src/hooks/useZohoSalesIQ.ts",
  "src/components/chat/ZohoSalesIQ.tsx",
  "src/components/chat/ZohoSalesIQConfig.tsx",
]);
const s3Violations = [];
for (const [code, locations] of widgetCodes.entries()) {
  for (const loc of locations) {
    const filePath = loc.split(":")[0];
    if (!WIDGET_SSOT_FILES.has(filePath) && !filePath.includes("engagement.ts")) {
      s3Violations.push(`${loc} — widget code should reference ENGAGEMENT_CONFIG.salesiq.widgetCode`);
    }
  }
}
if (s3Violations.length) {
  fail("S3", `${s3Violations.length} hardcoded widget code(s) outside SSOT`, s3Violations.slice(0, 5).join("\n"));
} else {
  pass("S3", "All widget code references are in designated SSOT files.");
}

// ══════════════════════════════════════════════
// S4 — useSalesIQ hook has required exports
// ══════════════════════════════════════════════
const SALESIQ_HOOK = "src/hooks/useSalesIQ.ts";
if (exists(SALESIQ_HOOK)) {
  const hook = read(SALESIQ_HOOK);
  const requiredExports = ["loadSalesIQ", "preloadSalesIQ", "openChat", "hideChat", "setVisitorInfo", "isEnabled"];
  const missing = requiredExports.filter((e) => !hook.includes(e));
  if (missing.length) {
    fail("S4", `useSalesIQ missing exports: ${missing.join(", ")}`);
  } else {
    pass("S4", `All ${requiredExports.length} required exports present in useSalesIQ.`);
  }
} else {
  fail("S4", "useSalesIQ.ts not found.");
}

// ══════════════════════════════════════════════
// S5 — Proactive preload wired in launcher
// ══════════════════════════════════════════════
const LAUNCHER = "src/components/engagement/PublicEngagementLauncher.tsx";
if (exists(LAUNCHER)) {
  const launcher = read(LAUNCHER);
  const preloadSignals = ["preloadSalesIQ", "useSalesIQ", "setTimeout"];
  const missing = preloadSignals.filter((s) => !launcher.includes(s));
  if (missing.length) {
    fail("S5", `Launcher missing proactive preload signals: ${missing.join(", ")}`);
  } else {
    pass("S5", "Launcher wires proactive SalesIQ preload with delay.");
  }
} else {
  fail("S5", "PublicEngagementLauncher.tsx not found.");
}

// ══════════════════════════════════════════════
// S6 — Zoho float button CSS suppression
// ══════════════════════════════════════════════
const LAYOUT = "src/components/layout/RootLayoutWrapper.tsx";
if (exists(LAYOUT)) {
  const layout = read(LAYOUT);
  if (layout.includes("zsiq_float") && layout.includes("display: none")) {
    pass("S6", "Zoho default float button suppressed via CSS in RootLayoutWrapper.");
  } else {
    fail("S6", "RootLayoutWrapper missing zsiq_float CSS suppression — Zoho default button will overlap custom launcher.");
  }
} else {
  fail("S6", "RootLayoutWrapper.tsx not found.");
}

// ══════════════════════════════════════════════
// S7 — WhatsApp fallback present
// ══════════════════════════════════════════════
if (exists(SALESIQ_HOOK)) {
  const hook = read(SALESIQ_HOOK);
  if (hook.includes("wa.me") || hook.includes("whatsapp")) {
    pass("S7", "WhatsApp fallback present in useSalesIQ.");
  } else {
    fail("S7", "No WhatsApp fallback detected in useSalesIQ — live chat has no degraded path.");
  }
}

// ══════════════════════════════════════════════
// S8 — Type definitions for $zoho global
// ══════════════════════════════════════════════
const GLOBAL_TYPES = "src/types/global.d.ts";
if (exists(GLOBAL_TYPES)) {
  const types = read(GLOBAL_TYPES);
  const requiredTypes = ["$zoho", "ZohoSalesIQ", "floatwindow", "visitor", "email", "name"];
  const missing = requiredTypes.filter((t) => !types.includes(t));
  if (missing.length) {
    fail("S8", `Type definitions missing: ${missing.join(", ")}`);
  } else {
    pass("S8", "Complete $zoho type definitions in global.d.ts.");
  }
} else {
  fail("S8", "global.d.ts not found.");
}

// ══════════════════════════════════════════════
// S9 — Excluded paths cover internal routes
// ══════════════════════════════════════════════
if (exists(CONFIG_FILE)) {
  const cfg = read(CONFIG_FILE);
  const requiredExclusions = ["/dashboard", "/admin", "/settings", "/auth", "/app"];
  const missing = requiredExclusions.filter((p) => !cfg.includes(`'${p}'`) && !cfg.includes(`"${p}"`));
  if (missing.length) {
    fail("S9", `Engagement excluded paths missing: ${missing.join(", ")} — SalesIQ may load on internal routes.`);
  } else {
    pass("S9", `All ${requiredExclusions.length} critical internal paths excluded from engagement layer.`);
  }
}

// ══════════════════════════════════════════════
// S10 — No direct Zoho script injection outside SSOT
// ══════════════════════════════════════════════
const ZOHO_SCRIPT_RE = /salesiq\.zohopublic\.com|salesiq\.zoho\.com|widget\.salesiq/g;
const SCRIPT_SSOT_FILES = new Set([
  "src/hooks/useSalesIQ.ts",
  "src/components/chat/ZohoSalesIQ.tsx",
]);
const s10Violations = [];
for (const f of srcFiles) {
  const rel = path.relative(ROOT, f).replace(/\\/g, "/");
  if (SCRIPT_SSOT_FILES.has(rel)) continue;
  const content = fs.readFileSync(f, "utf8");
  let m;
  while ((m = ZOHO_SCRIPT_RE.exec(content)) !== null) {
    s10Violations.push(`${rel}:${getLine(content, m.index)} — direct Zoho script URL: "${m[0]}"`);
  }
}
if (s10Violations.length) {
  fail("S10", `${s10Violations.length} direct Zoho script injection(s) outside SSOT`, s10Violations.slice(0, 5).join("\n"));
} else {
  pass("S10", "All Zoho script loading centralized in SSOT files.");
}

// ══════════════════════════════════════════════
// OUTPUT
// ══════════════════════════════════════════════
const report = {
  validator: "LSMP_ZOHO_SALESIQ_VALIDATOR_V1",
  timestamp: new Date().toISOString(),
  verdict: failures.length === 0 ? "GO" : "NO_GO",
  gates,
  failures,
};

// Write JSON artifact
const artifactsDir = path.join(ROOT, "artifacts");
if (!fs.existsSync(artifactsDir)) fs.mkdirSync(artifactsDir, { recursive: true });
fs.writeFileSync(path.join(artifactsDir, "zoho_salesiq_gate_report.json"), JSON.stringify(report, null, 2));

// Write markdown report
const mdLines = [
  "# Zoho SalesIQ Integration Validator — V1 Report",
  "",
  `**Validator:** LSMP_ZOHO_SALESIQ_VALIDATOR_V1`,
  `**Timestamp:** ${report.timestamp}`,
  `**Verdict:** ${report.verdict}`,
  "",
  "## Gate Results",
  "",
  "| Gate | Status | Evidence |",
  "|------|--------|----------|",
];
for (const [gate, info] of Object.entries(gates)) {
  const status = info.status === "PASS" ? "✅ PASS" : "❌ FAIL";
  const ev = typeof info.evidence === "string" ? info.evidence.split("\n")[0] : JSON.stringify(info.evidence);
  mdLines.push(`| ${gate} | ${status} | ${ev.slice(0, 120)} |`);
}
mdLines.push("");
if (failures.length) {
  mdLines.push("## Failures", "");
  for (const f of failures) mdLines.push(`- ${f}`);
}

const docsDir = path.join(ROOT, "docs/validators");
if (!fs.existsSync(docsDir)) fs.mkdirSync(docsDir, { recursive: true });
fs.writeFileSync(path.join(docsDir, "zoho-salesiq-integration-validator-v1.md"), mdLines.join("\n"));

// Verdict
if (failures.length) {
  console.error("❌ Zoho SalesIQ Integration Gate FAIL\n");
  for (const f of failures) console.error(`  - ${f}`);
  console.error(`\nReport: artifacts/zoho_salesiq_gate_report.json`);
  process.exit(1);
}

console.log("✅ Zoho SalesIQ Integration Gate PASS — all S0–S10 gates satisfied.");
console.log(`   Report: artifacts/zoho_salesiq_gate_report.json`);
process.exit(0);
