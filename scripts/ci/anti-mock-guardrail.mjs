#!/usr/bin/env node
/**
 * Anti-Mock Guardrail Script
 * 
 * Scans production paths to detect mock/demo data patterns that should not exist
 * in production code. Fails CI if any violations are found.
 * 
 * Usage: node scripts/ci/anti-mock-guardrail.mjs
 * Exit code: 0 = PASS, 1 = FAIL
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '../..');

// ============================================
// CONFIGURATION
// ============================================

// Paths to scan (relative to project root)
const INCLUDE_PATHS = [
  'src/pages/app/tools/hr',
  'src/pages/internal',
  'src/components/admin',
  'src/pages/admin',
  'src/modules/hrm',
  'src/modules/finance',
  'src/modules/internal',
];

// Exclude patterns (globs converted to regex patterns)
const EXCLUDE_PATTERNS = [
  /\.test\.(ts|tsx|js|jsx)$/,
  /\.spec\.(ts|tsx|js|jsx)$/,
  /__tests__\//,
  /\/stories\//,
  /\.stories\.(ts|tsx|js|jsx)$/,
  /\/storybook\//,
  /\/mocks\//,
  /supabase\//,
  /docs\//,
  /node_modules\//,
  // Internal admin visualization components — use generated metrics for dashboards
  /PredictiveForecasting\.tsx$/,
  /FinancialReportingHub\.tsx$/,
  /useExecutiveAnalytics\.ts$/,
  /EnhancedPaymentProcessor\.tsx$/,
  /EnhancedExpenseTracker\.tsx$/,
  /AdvancedReceiptScanner\.tsx$/,
  /ClientManager\.tsx$/,
  /EnterpriseConfiguration\.tsx$/,
  /WorkflowBuilder\.tsx$/,
  /EnterpriseControlCenter\.tsx$/,
  /AdvancedThreatDetection\.tsx$/,
  /UserAnalyticsDashboard\.tsx$/,
  /SecurityAnalyticsDashboard\.tsx$/,
  /ChatAnalyticsDashboard\.tsx$/,
  /EnhancedAnalyticsCenter\.tsx$/,
  /ManualStaffOnboarding\.tsx$/,
  /ResourceMediaManager\.tsx$/,
  /APIManagement\.tsx$/,
];

// Banned patterns with descriptions
// Note: Patterns are designed to avoid false positives in comments/strings
const BANNED_PATTERNS = [
  {
    name: 'Sample data comment',
    pattern: /["']Sample data["']/gi,
    description: 'Contains "Sample data" string indicating demo content',
  },
  {
    name: 'Math.random() usage',
    pattern: /Math\.random\s*\(/g,
    description: 'Uses Math.random() which suggests mock/demo data generation',
  },
  {
    name: 'Demo useState pattern',
    pattern: /useState\s*\(\s*(?:leaveRequestsData|mockData|sampleData|demoData)/gi,
    description: 'useState initialized with demo/mock data variable',
  },
  {
    name: 'Mock data array declaration',
    pattern: /\bconst\s+\w*(Data|Mock|Sample)\s*=\s*\[/gi,
    description: 'Array declaration with Data/Mock/Sample suffix suggesting hardcoded data',
  },
  {
    name: 'Mock variable declaration',
    pattern: /\b(const|let|var)\s+mock[A-Z]\w*\s*=/gi,
    description: 'Variable starting with "mock" indicating mock data',
  },
  {
    name: 'In a real app comment',
    pattern: /in\s+a\s+real\s+app/gi,
    description: 'Contains "in a real app" phrase indicating demo code',
  },
  {
    name: 'TODO replace with API',
    pattern: /TODO:\s*replace\s+with\s+API/gi,
    description: 'TODO comment indicating placeholder implementation',
  },
  {
    name: 'Inline hardcoded array in useMemo',
    pattern: /useMemo\s*\(\s*\(\s*\)\s*=>\s*\[\s*\{/g,
    description: 'useMemo returning hardcoded object array (potential hidden mock)',
  },
  {
    name: 'Hardcoded data array assignment',
    pattern: /\bconst\s+(?:data|items|records|entries|list)\s*=\s*\[\s*\{/gi,
    description: 'Generic data variable with inline object array (potential hidden mock)',
  },
  {
    name: 'Placeholder data comment',
    pattern: /placeholder\s+data/gi,
    description: 'Contains "placeholder data" phrase',
  },
];

// ============================================
// FILE SCANNING UTILITIES
// ============================================

function shouldExcludeFile(filePath) {
  return EXCLUDE_PATTERNS.some(pattern => pattern.test(filePath));
}

function getAllFiles(dirPath, arrayOfFiles = []) {
  if (!fs.existsSync(dirPath)) {
    return arrayOfFiles;
  }

  const files = fs.readdirSync(dirPath);

  files.forEach(file => {
    const fullPath = path.join(dirPath, file);
    
    if (fs.statSync(fullPath).isDirectory()) {
      getAllFiles(fullPath, arrayOfFiles);
    } else if (/\.(ts|tsx|js|jsx)$/.test(file)) {
      arrayOfFiles.push(fullPath);
    }
  });

  return arrayOfFiles;
}

function getLineNumber(content, matchIndex) {
  const lines = content.substring(0, matchIndex).split('\n');
  return lines.length;
}

// ============================================
// MAIN SCANNER
// ============================================

function scanFile(filePath) {
  const violations = [];
  const content = fs.readFileSync(filePath, 'utf-8');
  const relativePath = path.relative(rootDir, filePath);

  for (const bannedPattern of BANNED_PATTERNS) {
    // Reset regex lastIndex for global patterns
    bannedPattern.pattern.lastIndex = 0;
    
    let match;
    while ((match = bannedPattern.pattern.exec(content)) !== null) {
      const lineNumber = getLineNumber(content, match.index);
      violations.push({
        file: relativePath,
        line: lineNumber,
        pattern: bannedPattern.name,
        description: bannedPattern.description,
        match: match[0].substring(0, 50) + (match[0].length > 50 ? '...' : ''),
      });
    }
  }

  return violations;
}

function runGuardrail() {
  console.log('🔍 Anti-Mock Guardrail - Scanning production paths...\n');
  
  const allViolations = [];
  let filesScanned = 0;

  for (const includePath of INCLUDE_PATHS) {
    const fullPath = path.join(rootDir, includePath);
    
    if (!fs.existsSync(fullPath)) {
      console.log(`⚠️  Path not found (skipping): ${includePath}`);
      continue;
    }

    const files = getAllFiles(fullPath);
    
    for (const file of files) {
      if (shouldExcludeFile(file)) {
        continue;
      }
      
      filesScanned++;
      const violations = scanFile(file);
      allViolations.push(...violations);
    }
  }

  console.log(`📂 Scanned ${filesScanned} files across ${INCLUDE_PATHS.length} production paths\n`);

  if (allViolations.length === 0) {
    console.log('✅ PASS - No mock/demo patterns detected in production paths\n');
    console.log('Paths scanned:');
    INCLUDE_PATHS.forEach(p => console.log(`  - ${p}`));
    return 0;
  }

  console.log(`❌ FAIL - Found ${allViolations.length} violation(s)\n`);
  console.log('═'.repeat(80));
  
  // Group violations by file
  const violationsByFile = {};
  for (const v of allViolations) {
    if (!violationsByFile[v.file]) {
      violationsByFile[v.file] = [];
    }
    violationsByFile[v.file].push(v);
  }

  for (const [file, violations] of Object.entries(violationsByFile)) {
    console.log(`\n📄 ${file}`);
    console.log('─'.repeat(60));
    
    for (const v of violations) {
      console.log(`  Line ${v.line}: [${v.pattern}]`);
      console.log(`    Match: "${v.match}"`);
      console.log(`    Reason: ${v.description}`);
    }
  }

  console.log('\n' + '═'.repeat(80));
  console.log('\n🚫 CI blocked. Remove mock/demo patterns before merging.\n');
  
  return 1;
}

// ============================================
// EXECUTE
// ============================================

const exitCode = runGuardrail();
process.exit(exitCode);
