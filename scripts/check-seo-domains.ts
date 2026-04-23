/**
 * Dev-time SEO Domain Lint Script
 * 
 * Checks for legacy domain references in SEO-critical outputs.
 * Run with: npx ts-node scripts/check-seo-domains.ts
 * 
 * This script fails if "workcentral.ng" appears in:
 * - Canonical URLs
 * - Structured data (JSON-LD)
 * - OpenGraph URL fields
 * - Learn-related SEO components
 */

import * as fs from 'fs';
import * as path from 'path';

const FORBIDDEN_DOMAIN = 'workcentral.ng';
const ALLOWED_CONTEXTS = [
  // Business email addresses are intentionally using .ng
  'email',
  '@workcentral.ng',
  // Internal access gate checking
  'internalDomains',
];

const SEO_CRITICAL_PATTERNS = [
  'canonicalUrl',
  'canonical',
  'og:url',
  '"url":', // JSON-LD url fields
  '"@id":', // JSON-LD @id fields
  'href=',
  'SITE_URL',
];

interface ViolationResult {
  file: string;
  line: number;
  content: string;
  isCritical: boolean;
}

function isAllowedContext(line: string): boolean {
  return ALLOWED_CONTEXTS.some(ctx => line.includes(ctx));
}

function isSEOCritical(line: string): boolean {
  return SEO_CRITICAL_PATTERNS.some(pattern => line.includes(pattern));
}

function scanFile(filePath: string): ViolationResult[] {
  const violations: ViolationResult[] = [];
  const content = fs.readFileSync(filePath, 'utf-8');
  const lines = content.split('\n');

  lines.forEach((line, index) => {
    if (line.includes(FORBIDDEN_DOMAIN)) {
      const isAllowed = isAllowedContext(line);
      if (!isAllowed) {
        violations.push({
          file: filePath,
          line: index + 1,
          content: line.trim().substring(0, 100),
          isCritical: isSEOCritical(line),
        });
      }
    }
  });

  return violations;
}

function scanDirectory(dir: string, extensions: string[]): ViolationResult[] {
  const allViolations: ViolationResult[] = [];

  function walk(currentDir: string) {
    const entries = fs.readdirSync(currentDir, { withFileTypes: true });
    
    for (const entry of entries) {
      const fullPath = path.join(currentDir, entry.name);
      
      if (entry.isDirectory()) {
        // Skip node_modules, dist, .git
        if (!['node_modules', 'dist', '.git', 'build'].includes(entry.name)) {
          walk(fullPath);
        }
      } else if (entry.isFile()) {
        const ext = path.extname(entry.name);
        if (extensions.includes(ext)) {
          const violations = scanFile(fullPath);
          allViolations.push(...violations);
        }
      }
    }
  }

  walk(dir);
  return allViolations;
}

// Main execution
const srcDir = path.join(process.cwd(), 'src');
const publicDir = path.join(process.cwd(), 'public');

console.log('🔍 Scanning for SEO domain violations...\n');

const srcViolations = scanDirectory(srcDir, ['.tsx', '.ts', '.jsx', '.js']);
const publicViolations = scanDirectory(publicDir, ['.html', '.xml', '.txt']);

const allViolations = [...srcViolations, ...publicViolations];
const criticalViolations = allViolations.filter(v => v.isCritical);
const warningViolations = allViolations.filter(v => !v.isCritical);

if (criticalViolations.length > 0) {
  console.log('❌ CRITICAL SEO VIOLATIONS (in canonical/structured data/og:url):');
  criticalViolations.forEach(v => {
    console.log(`   ${v.file}:${v.line}`);
    console.log(`   └─ ${v.content}`);
  });
  console.log('');
}

if (warningViolations.length > 0) {
  console.log('⚠️  WARNINGS (non-critical occurrences):');
  warningViolations.forEach(v => {
    console.log(`   ${v.file}:${v.line}`);
    console.log(`   └─ ${v.content}`);
  });
  console.log('');
}

if (allViolations.length === 0) {
  console.log('✅ No SEO domain violations found!');
  process.exit(0);
} else {
  console.log(`\n📊 Summary: ${criticalViolations.length} critical, ${warningViolations.length} warnings`);
  
  if (criticalViolations.length > 0) {
    console.log('\n🚫 Build FAILED due to critical SEO violations.');
    console.log('   All canonical, structured data, and OpenGraph URLs must use https://www.workcentral.io');
    process.exit(1);
  } else {
    console.log('\n⚠️  Build passed with warnings. Consider fixing non-critical occurrences.');
    process.exit(0);
  }
}
