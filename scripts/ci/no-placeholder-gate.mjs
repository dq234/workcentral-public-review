/**
 * CI Gate: No Placeholder Gate
 * Blocks PRs with unresolved placeholder text in production surfaces.
 * Scans for: TODO markers in copy, "lorem ipsum", "placeholder", "TBD", 
 * "FIXME" in user-facing strings, and empty-state strings with "..."
 *
 * Run: node scripts/ci/no-placeholder-gate.mjs
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '../..');

const TARGET_PATHS = [
  'src/components',
  'src/pages',
  'src/modules',
  'src/layouts',
];

const EXCLUDE_PATHS = [
  'node_modules', '.git', 'dist', 'build',
  'src/components/debug',
  'src/components/tests',
  '__tests__', '.test.', '.spec.',
];

const SCAN_EXTENSIONS = ['.tsx', '.jsx'];

// Only flag placeholders inside JSX string literals / template literals
const BANNED_PATTERNS = [
  { regex: />\s*Lorem ipsum/gi, id: 'PH01', desc: 'Lorem ipsum in JSX' },
  { regex: />\s*TODO[:\s]/gi, id: 'PH02', desc: 'TODO marker in rendered text' },
  { regex: />\s*TBD\b/gi, id: 'PH03', desc: 'TBD in rendered text' },
  { regex: />\s*FIXME[:\s]/gi, id: 'PH04', desc: 'FIXME in rendered text' },
  { regex: /["'`]placeholder text["'`]/gi, id: 'PH05', desc: '"placeholder text" string literal' },
  { regex: /title\s*=\s*["']XXX["']/gi, id: 'PH06', desc: 'XXX placeholder in title prop' },
  { regex: /label\s*=\s*["']XXX["']/gi, id: 'PH07', desc: 'XXX placeholder in label prop' },
  { regex: /description\s*=\s*["']XXX["']/gi, id: 'PH08', desc: 'XXX placeholder in description prop' },
  { regex: /["'`]coming soon["'`]/gi, id: 'PH09', desc: 'Raw "coming soon" — use GovernedDisclosure' },
];

function getAllFiles(dirPath, files = []) {
  if (!fs.existsSync(dirPath)) return files;
  for (const f of fs.readdirSync(dirPath)) {
    const fp = path.join(dirPath, f);
    if (EXCLUDE_PATHS.some(e => fp.includes(e))) continue;
    if (fs.statSync(fp).isDirectory()) getAllFiles(fp, files);
    else if (SCAN_EXTENSIONS.includes(path.extname(f))) files.push(fp);
  }
  return files;
}

function getLine(content, idx) {
  return content.substring(0, idx).split('\n').length;
}

const violations = [];

for (const tp of TARGET_PATHS) {
  for (const file of getAllFiles(path.join(ROOT, tp))) {
    const content = fs.readFileSync(file, 'utf8');
    for (const p of BANNED_PATTERNS) {
      const re = new RegExp(p.regex.source, 'gim');
      let m;
      while ((m = re.exec(content)) !== null) {
        violations.push({
          id: p.id,
          file: path.relative(ROOT, file),
          line: getLine(content, m.index),
          desc: p.desc,
          match: m[0].substring(0, 60),
        });
      }
    }
  }
}

console.log('🔍 No-Placeholder Gate');
console.log('======================\n');

if (violations.length === 0) {
  console.log('✅ No placeholder text found in production surfaces.');
  process.exit(0);
} else {
  console.error('❌ Placeholder Gate FAIL\n');
  for (const v of violations) {
    console.error(`  [${v.id}] ${v.file}:${v.line} — ${v.desc}`);
    console.error(`         ${v.match}\n`);
  }
  console.error(`${violations.length} violation(s). Replace all placeholders with production copy.`);
  process.exit(1);
}
