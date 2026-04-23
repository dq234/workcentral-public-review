// scripts/ci/journey-resolver-gate.mjs
// Fail-closed CI gate: blocks bare /book usage on services marketing surfaces.
// All CTAs must route via resolveCtaHref() / JourneyCtaLink with context.

import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();

const SCAN_DIRS = [
  "src/pages/website/services",
  "src/components/services",
  "src/components/physical-office",
];

const EXTENSIONS = new Set([".ts", ".tsx", ".js", ".jsx"]);

const IGNORE_DIRS = new Set([
  "node_modules",
  "dist",
  "build",
  ".next",
  ".git",
  "coverage",
]);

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

// Bare /book patterns to block on services pages
const PATTERNS = [
  { name: 'to="/book"', re: /\bto\s*=\s*["']\/book["']/g },
  { name: "to={'/book'}", re: /\bto\s*=\s*\{\s*["']\/book["']\s*\}/g },
  { name: 'href="/book"', re: /\bhref\s*=\s*["']\/book["']/g },
  { name: "navigate('/book')", re: /\bnavigate\s*\(\s*["']\/book["']\s*\)/g },
  { name: "navigate('/book?...' without context)", re: /\bnavigate\s*\(\s*["']\/book\?(?!.*(?:resource=|service=|location=)).*["']\s*\)/g },
  { name: "location='/book'", re: /\bwindow\.location\s*=\s*["']\/book["']/g },
];

const REQUIRED_QUERY_KEYS = ["resource=", "service=", "location="];

function isAllowedBookWithQuery(snippet) {
  if (!snippet.includes("/book?")) return false;
  return REQUIRED_QUERY_KEYS.some((k) => snippet.includes(k));
}

function getLineNumber(content, index) {
  return content.slice(0, index).split("\n").length;
}

function extractContext(content, index, radius = 80) {
  const start = Math.max(0, index - radius);
  const end = Math.min(content.length, index + radius);
  return content.slice(start, end).replace(/\s+/g, " ").trim();
}

const violations = [];

for (const relDir of SCAN_DIRS) {
  const absDir = path.join(ROOT, relDir);
  for (const file of walk(absDir)) {
    const content = fs.readFileSync(file, "utf8");

    for (const p of PATTERNS) {
      let match;
      // Reset regex lastIndex for each file
      p.re.lastIndex = 0;
      while ((match = p.re.exec(content)) !== null) {
        const idx = match.index;
        const ctx = extractContext(content, idx);

        if (isAllowedBookWithQuery(ctx)) continue;

        violations.push({
          file: path.relative(ROOT, file),
          line: getLineNumber(content, idx),
          pattern: p.name,
          context: ctx,
        });
      }
    }
  }
}

if (violations.length) {
  console.error(
    "❌ Journey Resolver Gate FAIL — bare /book usage found in services surfaces.\n"
  );
  for (const v of violations) {
    console.error(
      `  - ${v.file}:${v.line} [${v.pattern}]\n    Context: ${v.context}\n`
    );
  }
  console.error(
    "Remediation: replace bare /book CTAs with resolveCtaHref()/JourneyCtaLink " +
      "and include resourceId/service/location context.\n"
  );
  process.exit(1);
}

console.log(
  "✅ Journey Resolver Gate PASS — no bare /book usage in services surfaces."
);
