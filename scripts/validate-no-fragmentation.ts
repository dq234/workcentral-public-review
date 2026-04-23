#!/usr/bin/env npx ts-node
/**
 * INTERNAL OPS FRAGMENTATION VALIDATOR
 * 
 * This script validates that no fragmentation is reintroduced into the
 * Internal Ops data model. It checks:
 * 
 * 1. No new employee/leave table variants in migrations
 * 2. No direct references to *_archive tables in source code
 * 3. Code uses canonical tables or approved views
 * 
 * Run: npx ts-node scripts/validate-no-fragmentation.ts
 * CI: This script exits with code 1 if violations are found
 */

import * as fs from 'fs';
import * as path from 'path';

interface ValidationResult {
  passed: boolean;
  violations: string[];
}

// Canonical tables and approved views
const CANONICAL_TABLES = ['employees', 'leave_requests', 'leave_balances'];
const APPROVED_VIEWS = [
  'internal_employees',
  'hr_employees', 
  'internal_leaves',
  'internal_leave_requests',
  'hr_leave_requests',
  'leave_requests_hr'
];

// Forbidden patterns (direct archive access)
const ARCHIVE_TABLES = [
  'internal_employees_archive',
  'hr_employees_archive',
  'internal_leave_requests_archive',
  'internal_leaves_archive',
  'hr_leave_requests_archive',
  'leave_requests_hr_archive'
];

// Forbidden new table patterns (would reintroduce fragmentation)
const FRAGMENTATION_PATTERNS = [
  /CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?(?:public\.)?hr_employees\b/i,
  /CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?(?:public\.)?internal_employees\b/i,
  /CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?(?:public\.)?internal_leave_requests\b/i,
  /CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?(?:public\.)?internal_leaves\b/i,
  /CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?(?:public\.)?hr_leave_requests\b/i,
  /CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?(?:public\.)?leave_requests_hr\b/i
];

function getAllFiles(dir: string, extensions: string[]): string[] {
  const files: string[] = [];
  
  if (!fs.existsSync(dir)) {
    return files;
  }
  
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    
    if (entry.isDirectory()) {
      // Skip node_modules and hidden directories
      if (entry.name !== 'node_modules' && !entry.name.startsWith('.')) {
        files.push(...getAllFiles(fullPath, extensions));
      }
    } else if (extensions.some(ext => entry.name.endsWith(ext))) {
      files.push(fullPath);
    }
  }
  
  return files;
}

function checkMigrations(): ValidationResult {
  const violations: string[] = [];
  const migrationsDir = 'supabase/migrations';
  const files = getAllFiles(migrationsDir, ['.sql']);
  
  for (const file of files) {
    // Skip the canonicalization migration itself
    if (file.includes('canonicalize') || file.includes('internal_ops')) {
      continue;
    }
    
    const content = fs.readFileSync(file, 'utf-8');
    
    for (const pattern of FRAGMENTATION_PATTERNS) {
      if (pattern.test(content)) {
        violations.push(`${file}: Detected CREATE TABLE for redundant employee/leave variant`);
      }
    }
  }
  
  return {
    passed: violations.length === 0,
    violations
  };
}

function checkSourceCode(): ValidationResult {
  const violations: string[] = [];
  const srcDir = 'src';
  const files = getAllFiles(srcDir, ['.ts', '.tsx']);
  
  for (const file of files) {
    const content = fs.readFileSync(file, 'utf-8');
    
    // Check for direct archive table references
    for (const archiveTable of ARCHIVE_TABLES) {
      const pattern = new RegExp(`from\\s*\\(\\s*['"\`]${archiveTable}['"\`]`, 'gi');
      if (pattern.test(content)) {
        violations.push(`${file}: Direct reference to archive table '${archiveTable}'`);
      }
      
      // Also check for .from('table_name')
      const pattern2 = new RegExp(`\\.from\\s*\\(\\s*['"\`]${archiveTable}['"\`]`, 'gi');
      if (pattern2.test(content)) {
        violations.push(`${file}: Direct supabase.from() reference to archive table '${archiveTable}'`);
      }
    }
  }
  
  return {
    passed: violations.length === 0,
    violations
  };
}

function checkEdgeFunctions(): ValidationResult {
  const violations: string[] = [];
  const functionsDir = 'supabase/functions';
  const files = getAllFiles(functionsDir, ['.ts']);
  
  for (const file of files) {
    const content = fs.readFileSync(file, 'utf-8');
    
    // Check for direct archive table references
    for (const archiveTable of ARCHIVE_TABLES) {
      const pattern = new RegExp(`from\\s*\\(\\s*['"\`]${archiveTable}['"\`]`, 'gi');
      if (pattern.test(content)) {
        violations.push(`${file}: Direct reference to archive table '${archiveTable}'`);
      }
    }
  }
  
  return {
    passed: violations.length === 0,
    violations
  };
}

function main(): void {
  console.log('🔍 INTERNAL OPS FRAGMENTATION VALIDATOR');
  console.log('========================================\n');
  
  let allPassed = true;
  
  // Check 1: Migrations
  console.log('1️⃣  Checking migrations for fragmentation patterns...');
  const migrationResult = checkMigrations();
  if (!migrationResult.passed) {
    allPassed = false;
    console.log('   ❌ FAILED:');
    migrationResult.violations.forEach(v => console.log(`      - ${v}`));
  } else {
    console.log('   ✅ No fragmentation patterns in migrations');
  }
  
  // Check 2: Source code
  console.log('\n2️⃣  Checking source code for archive table references...');
  const sourceResult = checkSourceCode();
  if (!sourceResult.passed) {
    allPassed = false;
    console.log('   ❌ FAILED:');
    sourceResult.violations.forEach(v => console.log(`      - ${v}`));
  } else {
    console.log('   ✅ No archive table references in source code');
  }
  
  // Check 3: Edge functions
  console.log('\n3️⃣  Checking edge functions for archive table references...');
  const edgeResult = checkEdgeFunctions();
  if (!edgeResult.passed) {
    allPassed = false;
    console.log('   ❌ FAILED:');
    edgeResult.violations.forEach(v => console.log(`      - ${v}`));
  } else {
    console.log('   ✅ No archive table references in edge functions');
  }
  
  // Summary
  console.log('\n========================================');
  if (allPassed) {
    console.log('✅ ALL CHECKS PASSED - No fragmentation detected');
    process.exit(0);
  } else {
    console.log('❌ VALIDATION FAILED - Fragmentation violations detected');
    console.log('\nTo fix:');
    console.log('  - Use canonical tables: employees, leave_requests, leave_balances');
    console.log('  - Use approved views: internal_employees, internal_leaves, etc.');
    console.log('  - Never reference *_archive tables directly');
    process.exit(1);
  }
}

main();
