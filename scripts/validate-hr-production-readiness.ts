#!/usr/bin/env npx ts-node
/**
 * HR Production Readiness Validator
 * 
 * This CI validator ensures:
 * 1. No direct leave_requests status bypass updates exist in frontend code
 * 2. No mock HR data arrays are used in production routes
 * 3. Leave approvals go through workflow system only
 * 
 * Run: npx ts-node scripts/validate-hr-production-readiness.ts
 */

import * as fs from 'fs';
import * as path from 'path';

interface ValidationResult {
  passed: boolean;
  errors: string[];
  warnings: string[];
}

const SRC_DIR = path.join(process.cwd(), 'src');

// Patterns that indicate direct status bypass (MUST NOT EXIST in frontend)
const BYPASS_PATTERNS = [
  // Direct update of leave_requests status to approved/rejected
  {
    pattern: /\.from\(['"]leave_requests['"]\)\s*\.update\(\s*\{[^}]*status:\s*['"]approved['"]/gs,
    description: 'Direct leave_requests status update to approved',
    allowedIn: ['useLeaveWorkflow.ts', 'test', '.test.', '.spec.']
  },
  {
    pattern: /\.from\(['"]leave_requests['"]\)\s*\.update\(\s*\{[^}]*status:\s*['"]rejected['"]/gs,
    description: 'Direct leave_requests status update to rejected',
    allowedIn: ['useLeaveWorkflow.ts', 'test', '.test.', '.spec.']
  },
  // Update with status spread into approved/rejected
  {
    pattern: /\.update\(\{[^}]*status:\s*['"](?:approved|rejected)['"][^}]*\}\)\s*\.eq\(['"]id['"],/gs,
    description: 'Direct status update with eq(id) pattern',
    allowedIn: ['useLeaveWorkflow.ts', 'test', '.test.', '.spec.']
  }
];

// Mock data patterns that MUST NOT exist in production HR routes
const MOCK_PATTERNS = [
  {
    pattern: /const\s+leaveRequestsData\s*:\s*LeaveRequest\[\]\s*=\s*\[/g,
    description: 'Hardcoded leaveRequestsData array',
    blockedIn: ['LeaveManagementTab', 'HRManagementTool', 'LeaveManagement']
  },
  {
    pattern: /Sample leave requests|sample leave|mock leave/gi,
    description: 'Sample/mock leave request comments',
    blockedIn: ['pages/app/tools/hr']
  },
  {
    pattern: /employeeName:\s*['"]Jane Smith['"]|employeeName:\s*['"]John Doe['"]/g,
    description: 'Hardcoded sample employee names in leave data',
    blockedIn: ['pages/app/tools/hr']
  },
  {
    pattern: /const\s+leaveStatuses\s*=\s*\["Approved",\s*"Pending",\s*"Rejected"\]/g,
    description: 'Static leave status array (mock indicator)',
    blockedIn: ['LeaveManagement.tsx']
  }
];

// Files that should NOT be imported in production routes
const BLOCKED_IMPORTS = [
  {
    import: 'LeaveManagementTab',
    blockedIn: ['HRManagementTool.tsx'],
    replacement: 'Use src/modules/hrm/components/LeaveManagement.tsx (DB-backed)'
  }
];

function getAllTsFiles(dir: string): string[] {
  const files: string[] = [];
  
  function walk(currentDir: string) {
    if (!fs.existsSync(currentDir)) return;
    
    const entries = fs.readdirSync(currentDir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(currentDir, entry.name);
      if (entry.isDirectory()) {
        if (!['node_modules', 'dist', '.git', 'coverage'].includes(entry.name)) {
          walk(fullPath);
        }
      } else if (entry.isFile() && (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx'))) {
        files.push(fullPath);
      }
    }
  }
  
  walk(dir);
  return files;
}

function validateNoBypass(files: string[]): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  
  for (const file of files) {
    const relativePath = path.relative(process.cwd(), file);
    const content = fs.readFileSync(file, 'utf-8');
    
    for (const { pattern, description, allowedIn } of BYPASS_PATTERNS) {
      // Check if file is in allowed list
      const isAllowed = allowedIn.some(allowed => relativePath.includes(allowed));
      if (isAllowed) continue;
      
      const matches = content.match(pattern);
      if (matches) {
        errors.push(
          `BYPASS DETECTED in ${relativePath}:\n` +
          `  - ${description}\n` +
          `  - Fix: Use approve_leave_workflow_step() or reject_leave_workflow_step() RPC instead`
        );
      }
    }
  }
  
  return { passed: errors.length === 0, errors, warnings };
}

function validateNoMockData(files: string[]): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  
  for (const file of files) {
    const relativePath = path.relative(process.cwd(), file);
    const content = fs.readFileSync(file, 'utf-8');
    
    for (const { pattern, description, blockedIn } of MOCK_PATTERNS) {
      // Check if file matches blocked patterns
      const isBlocked = blockedIn.some(blocked => relativePath.includes(blocked));
      if (!isBlocked) continue;
      
      const matches = content.match(pattern);
      if (matches) {
        errors.push(
          `MOCK DATA in ${relativePath}:\n` +
          `  - ${description}\n` +
          `  - Fix: Replace with DB-backed data from canonical tables`
        );
      }
    }
  }
  
  return { passed: errors.length === 0, errors, warnings };
}

function validateNoBlockedImports(files: string[]): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  
  for (const file of files) {
    const relativePath = path.relative(process.cwd(), file);
    const content = fs.readFileSync(file, 'utf-8');
    
    for (const { import: blockedImport, blockedIn, replacement } of BLOCKED_IMPORTS) {
      const isBlocked = blockedIn.some(blocked => relativePath.includes(blocked));
      if (!isBlocked) continue;
      
      // Check for import statement
      const importPattern = new RegExp(`import\\s+.*${blockedImport}.*from`, 'g');
      if (importPattern.test(content)) {
        errors.push(
          `BLOCKED IMPORT in ${relativePath}:\n` +
          `  - Import: ${blockedImport}\n` +
          `  - Fix: ${replacement}`
        );
      }
    }
  }
  
  return { passed: errors.length === 0, errors, warnings };
}

function main() {
  console.log('🔍 HR Production Readiness Validator\n');
  console.log('=' .repeat(60) + '\n');
  
  const files = getAllTsFiles(SRC_DIR);
  console.log(`Scanning ${files.length} TypeScript files...\n`);
  
  let allPassed = true;
  
  // Gate 1: No Direct Bypass
  console.log('GATE 1: No Direct Leave Approval Bypass');
  console.log('-'.repeat(40));
  const bypassResult = validateNoBypass(files);
  if (bypassResult.passed) {
    console.log('✅ PASS: No direct status bypass patterns found\n');
  } else {
    console.log('❌ FAIL: Direct bypass patterns detected\n');
    bypassResult.errors.forEach(err => console.log(err + '\n'));
    allPassed = false;
  }
  
  // Gate 2: No Mock Data
  console.log('GATE 2: No Mock HR Data in Production Routes');
  console.log('-'.repeat(40));
  const mockResult = validateNoMockData(files);
  if (mockResult.passed) {
    console.log('✅ PASS: No mock data patterns found in production routes\n');
  } else {
    console.log('❌ FAIL: Mock data patterns detected\n');
    mockResult.errors.forEach(err => console.log(err + '\n'));
    allPassed = false;
  }
  
  // Gate 3: No Blocked Imports
  console.log('GATE 3: No Blocked Component Imports');
  console.log('-'.repeat(40));
  const importResult = validateNoBlockedImports(files);
  if (importResult.passed) {
    console.log('✅ PASS: No blocked imports detected\n');
  } else {
    console.log('❌ FAIL: Blocked imports detected\n');
    importResult.errors.forEach(err => console.log(err + '\n'));
    allPassed = false;
  }
  
  // Final Verdict
  console.log('=' .repeat(60));
  if (allPassed) {
    console.log('\n✅ HR PRODUCTION READINESS: PASS');
    console.log('All gates passed. HR module is production-ready.\n');
    process.exit(0);
  } else {
    console.log('\n❌ HR PRODUCTION READINESS: FAIL');
    console.log('Fix the issues above before deploying to production.\n');
    process.exit(1);
  }
}

main();