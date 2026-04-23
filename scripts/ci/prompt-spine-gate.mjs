// scripts/ci/prompt-spine-gate.mjs
// Fail-closed CI gate for Prompt Spine OS Pack readiness.
// Blocks PRs that introduce XXX placeholders, raw "coming soon" stubs,
// or lack production signals in layouts.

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

function getLineNumber(content, index) {
  return content.slice(0, index).split("\n").length;
}

const violations = [];

// ──────────────────────────────────────────────
// (A) Placeholder scan: no XXX in src/**
// ──────────────────────────────────────────────
const PLACEHOLDER_PATTERNS = [
  { name: "XXX placeholder", re: /\+234[-\s]?XXX[-\s]?XXX[-\s]?XXXX/gi },
  { name: "XXX placeholder (bare)", re: /\+234XXXXXXXXX/gi },
];

// Allowlist: these files may legitimately contain XXX in non-user-facing contexts
const PLACEHOLDER_ALLOWLIST = new Set([
  "src/content/promptSpine/workcentralPromptSpine.ts",
  "src/lib/badgeQRGenerator.ts", // VB-YYYYMMDD-XXXX is a format comment
]);

for (const file of walk(path.join(ROOT, "src"))) {
  const rel = path.relative(ROOT, file);
  if (PLACEHOLDER_ALLOWLIST.has(rel.replace(/\\/g, "/"))) continue;

  const content = fs.readFileSync(file, "utf8");
  for (const p of PLACEHOLDER_PATTERNS) {
    let match;
    while ((match = p.re.exec(content)) !== null) {
      violations.push({
        gate: "A-PLACEHOLDER",
        file: rel,
        line: getLineNumber(content, match.index),
        detail: `${p.name}: "${match[0]}"`,
      });
    }
  }
}

// ──────────────────────────────────────────────
// (B) Admin stubs: no raw "coming soon" / "Phase N" in admin components
// ──────────────────────────────────────────────
const ADMIN_STUB_PATTERNS = [
  { name: "coming soon", re: /coming\s+soon/gi },
  { name: "Phase N", re: /Phase\s+\d+/g },
  { name: "not implemented", re: /not\s+implemented/gi },
];

const ADMIN_STUB_ALLOWLIST = new Set([
  "src/content/promptSpine/workcentralPromptSpine.ts",
]);

const adminDir = path.join(ROOT, "src/components/admin");
for (const file of walk(adminDir)) {
  const rel = path.relative(ROOT, file);
  if (ADMIN_STUB_ALLOWLIST.has(rel.replace(/\\/g, "/"))) continue;

  const content = fs.readFileSync(file, "utf8");
  for (const p of ADMIN_STUB_PATTERNS) {
    let match;
    while ((match = p.re.exec(content)) !== null) {
      // Allow "Phase" inside comments only
      const lineStart = content.lastIndexOf("\n", match.index) + 1;
      const lineText = content.slice(lineStart, content.indexOf("\n", match.index));
      if (lineText.trimStart().startsWith("//") || lineText.trimStart().startsWith("*")) continue;

      violations.push({
        gate: "B-ADMIN-STUB",
        file: rel,
        line: getLineNumber(content, match.index),
        detail: `Raw stub: "${match[0]}"`,
      });
    }
  }
}

// ──────────────────────────────────────────────
// (C) Bookings empty state must have trust messaging
// ──────────────────────────────────────────────
const bookingsFile = path.join(ROOT, "src/pages/app/BookingsPage.tsx");
if (fs.existsSync(bookingsFile)) {
  const content = fs.readFileSync(bookingsFile, "utf8");
  const hasTrust =
    content.includes("emptyStates.bookings.trust") ||
    content.includes("systemTrust.realtime") ||
    content.includes("real-time");
  if (!hasTrust) {
    violations.push({
      gate: "C-BOOKING-TRUST",
      file: "src/pages/app/BookingsPage.tsx",
      line: 0,
      detail: "Booking empty state missing trust messaging (emptyStates.bookings.trust or systemTrust.realtime)",
    });
  }
}

// ──────────────────────────────────────────────
// (D) Production signals in layouts
// ──────────────────────────────────────────────
const layoutFiles = walk(path.join(ROOT, "src/layouts")).filter(
  (f) => path.basename(f).includes("Layout") && f.endsWith(".tsx")
);

// We require ProductionBadge OR productionSignals in at least 3 layout files
let layoutsWithSignals = 0;
for (const file of layoutFiles) {
  const content = fs.readFileSync(file, "utf8");
  if (content.includes("ProductionBadge") || content.includes("productionSignals")) {
    layoutsWithSignals++;
  }
}

if (layoutsWithSignals < 3) {
  violations.push({
    gate: "D-PRODUCTION-SIGNALS",
    file: "src/layouts/",
    line: 0,
    detail: `Only ${layoutsWithSignals}/3 layouts contain production signals (need ≥3)`,
  });
}

// ──────────────────────────────────────────────
// VERDICT
// ──────────────────────────────────────────────
if (violations.length) {
  console.error("❌ Prompt Spine OS Gate FAIL\n");
  for (const v of violations) {
    console.error(`  [${v.gate}] ${v.file}:${v.line} — ${v.detail}`);
  }
  console.error(`\n${violations.length} violation(s) found.`);
  console.error("Remediation: use GovernedDisclosure for admin stubs, replace XXX with real values, ensure ProductionBadge in layouts.");
  process.exit(1);
}

console.log("✅ Prompt Spine OS Gate PASS — no placeholders, no raw stubs, production signals present.");
