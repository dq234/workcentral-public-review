/**
 * CI Guardrail: No Email-Domain Access Shortcuts
 * 
 * This script scans production code paths for email-domain-based access logic
 * which is a security anti-pattern. All access must be DB-driven.
 * 
 * Run: node scripts/ci/no-email-domain-access-guardrail.mjs
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Production code paths to scan
const TARGET_PATHS = [
  'src/components',
  'src/hooks',
  'src/pages',
  'src/modules',
  'src/lib',
  'src/layouts',
  'src/utils',
];

// Paths to exclude from scanning
const EXCLUDE_PATHS = [
  'src/components/debug', // Debug tools are allowed to show domain info
  'src/components/tests',
  'src/components/stories',
  'src/hooks/tests',
  'src/pages/tests',
  'src/modules/tests',
  'node_modules',
  '.git',
  'dist',
  'build',
];

// Patterns that indicate email-domain-based access control
const BANNED_PATTERNS = [
  {
    regex: /internalDomains\s*=\s*\[/,
    description: 'internalDomains array definition',
  },
  {
    regex: /endsWith\(\s*['"]workcentral\./,
    description: 'endsWith workcentral domain check',
  },
  {
    regex: /isWorkCentralStaff\s*\(/,
    description: 'isWorkCentralStaff function call',
  },
  {
    regex: /isWorkCentralStaff\s*=/,
    description: 'isWorkCentralStaff variable assignment',
  },
  {
    regex: /const\s+isWorkCentralStaff\s*:/,
    description: 'isWorkCentralStaff type definition',
  },
  {
    regex: /email\.endsWith\([^)]*workcentral/i,
    description: 'email.endsWith workcentral check',
  },
  {
    regex: /userEmail\.endsWith\([^)]*workcentral/i,
    description: 'userEmail.endsWith workcentral check',
  },
];

// File extensions to scan
const SCAN_EXTENSIONS = ['.ts', '.tsx', '.js', '.jsx'];

function getAllFiles(dirPath, arrayOfFiles = []) {
  if (!fs.existsSync(dirPath)) {
    return arrayOfFiles;
  }

  const files = fs.readdirSync(dirPath);

  files.forEach(file => {
    const filePath = path.join(dirPath, file);
    
    // Skip excluded paths
    if (EXCLUDE_PATHS.some(excludePath => filePath.includes(excludePath))) {
      return;
    }

    if (fs.statSync(filePath).isDirectory()) {
      arrayOfFiles = getAllFiles(filePath, arrayOfFiles);
    } else {
      const ext = path.extname(file);
      if (SCAN_EXTENSIONS.includes(ext)) {
        arrayOfFiles.push(filePath);
      }
    }
  });

  return arrayOfFiles;
}

function getLineNumber(content, index) {
  return content.substring(0, index).split('\n').length;
}

function scanFile(filePath) {
  const violations = [];
  const content = fs.readFileSync(filePath, 'utf8');
  
  for (const pattern of BANNED_PATTERNS) {
    let match;
    const regex = new RegExp(pattern.regex.source, 'gm');
    
    while ((match = regex.exec(content)) !== null) {
      const lineNumber = getLineNumber(content, match.index);
      violations.push({
        file: filePath,
        line: lineNumber,
        pattern: pattern.description,
        match: match[0].substring(0, 50) + (match[0].length > 50 ? '...' : ''),
      });
    }
  }
  
  return violations;
}

function main() {
  console.log('🔒 Email-Domain Access Guardrail');
  console.log('================================');
  console.log('Scanning production code for email-domain access shortcuts...\n');

  const projectRoot = path.resolve(__dirname, '../..');
  let allViolations = [];

  for (const targetPath of TARGET_PATHS) {
    const fullPath = path.join(projectRoot, targetPath);
    const files = getAllFiles(fullPath);
    
    console.log(`📂 Scanning ${targetPath}... (${files.length} files)`);
    
    for (const file of files) {
      const violations = scanFile(file);
      allViolations = allViolations.concat(violations);
    }
  }

  console.log('\n');

  if (allViolations.length === 0) {
    console.log('✅ No email-domain access shortcuts found.');
    console.log('   All access decisions are DB-driven.');
    process.exit(0);
  } else {
    console.log('❌ SECURITY VIOLATION: Email-domain access shortcuts detected!\n');
    console.log('The following files contain email-domain-based access logic,');
    console.log('which is a security anti-pattern. All access must be DB-driven.\n');

    for (const violation of allViolations) {
      const relativePath = path.relative(projectRoot, violation.file);
      console.log(`  [ERROR] ${relativePath}:${violation.line}`);
      console.log(`          Pattern: ${violation.pattern}`);
      console.log(`          Match: ${violation.match}`);
      console.log('');
    }

    console.log(`\nTotal violations: ${allViolations.length}`);
    console.log('\nTo fix:');
    console.log('  1. Replace email-domain checks with useStaffEntitlements hook');
    console.log('  2. Use canAccessPortal() and canAccessDepartment() for access decisions');
    console.log('  3. All access must come from user_roles table in the database');
    
    process.exit(1);
  }
}

main();
