# Internal Ops Canonicalization Validator

## Purpose

This document provides evidence-based validation that the Internal Ops data model has been successfully canonicalized. Use these queries and checks to verify:

1. All employee data flows through the canonical `employees` table
2. All leave requests flow through the canonical `leave_requests` table
3. Leave balances are updated correctly regardless of write path
4. Org chart includes all employees (both scopes)
5. Payroll pulls from the correct employee set

---

## Quick Validation Commands

### 1. Run CI Validator Script

```bash
npx ts-node scripts/validate-no-fragmentation.ts
```

Expected output: All checks pass with exit code 0.

---

## SQL Proof Queries

### Proof 1: No Orphan Leave Requests

All leave requests must have a valid employee reference.

```sql
SELECT COUNT(*) AS orphan_count 
FROM leave_requests lr 
LEFT JOIN employees e ON lr.employee_id = e.id 
WHERE e.id IS NULL;
```

**Expected Result:** `orphan_count = 0`

---

### Proof 2: All Employees in Canonical Table

Internal employees should now exist in the `employees` table with `employee_scope = 'internal'`.

```sql
SELECT 
  employee_scope,
  COUNT(*) AS count,
  COUNT(DISTINCT workspace_id) AS workspaces
FROM employees 
GROUP BY employee_scope;
```

**Expected Result:**
| employee_scope | count | workspaces |
|----------------|-------|------------|
| tenant         | N     | M          |
| internal       | 8     | 1          |

---

### Proof 3: Views Return Correct Subsets

The compatibility views should return matching counts.

```sql
-- Internal employees view matches canonical filter
SELECT 
  (SELECT COUNT(*) FROM internal_employees) AS view_count,
  (SELECT COUNT(*) FROM employees WHERE employee_scope = 'internal') AS canonical_count,
  (SELECT COUNT(*) FROM internal_employees) = 
  (SELECT COUNT(*) FROM employees WHERE employee_scope = 'internal') AS match;
```

**Expected Result:** `match = true`

```sql
-- Internal leaves view matches canonical filter
SELECT 
  (SELECT COUNT(*) FROM internal_leaves) AS view_count,
  (SELECT COUNT(*) FROM leave_requests lr 
   JOIN employees e ON e.id = lr.employee_id 
   WHERE e.employee_scope = 'internal') AS canonical_count;
```

**Expected Result:** Counts should match.

---

### Proof 4: Leave Balances Update After Canonical Insert

Test that inserting a leave request triggers balance updates.

```sql
-- Get a test employee
SELECT id, first_name, last_name, workspace_id 
FROM employees 
WHERE employee_scope = 'internal' 
LIMIT 1;

-- Check current balance before test
SELECT * FROM leave_balances 
WHERE employee_id = '<employee_id>' AND leave_type = 'annual';

-- Insert a test leave request (approved status triggers balance update)
INSERT INTO leave_requests (employee_id, workspace_id, leave_type, start_date, end_date, days_requested, total_days, status)
VALUES ('<employee_id>', '<workspace_id>', 'annual', CURRENT_DATE + 30, CURRENT_DATE + 32, 3, 3, 'approved');

-- Verify balance updated
SELECT * FROM leave_balances 
WHERE employee_id = '<employee_id>' AND leave_type = 'annual';
```

**Expected Result:** `used_days` should increase by 3.

---

### Proof 5: INSTEAD OF Triggers Work

Test that writes to views route to canonical tables.

```sql
-- Insert via internal_leaves view
INSERT INTO internal_leaves (employee_id, leave_type, start_date, end_date, days_requested, reason, status)
VALUES ('<employee_uuid>', 'sick', CURRENT_DATE + 60, CURRENT_DATE + 61, 2, 'Test via view', 'pending');

-- Verify it landed in canonical leave_requests
SELECT id, employee_id, leave_type, source_table 
FROM leave_requests 
WHERE reason = 'Test via view' 
ORDER BY created_at DESC 
LIMIT 1;
```

**Expected Result:** Row exists with `source_table = 'internal_leaves_view'`.

---

### Proof 6: Archive Tables Are Read-Only

Verify that archive tables cannot be written to by normal users.

```sql
-- This should FAIL with permission denied
INSERT INTO internal_employees_archive (employee_id, first_name, last_name, email, position, department, hire_date, status)
VALUES ('TEST', 'Test', 'User', 'test@test.com', 'Test', 'Test', CURRENT_DATE, 'active');
```

**Expected Result:** Permission denied error for `anon` and `authenticated` roles.

---

### Proof 7: Migration Audit Trail

Check that all migrations were logged.

```sql
SELECT 
  entity_type,
  legacy_table,
  action,
  COUNT(*) AS count
FROM internal_ops_migration_audit
GROUP BY entity_type, legacy_table, action
ORDER BY entity_type, legacy_table;
```

**Expected Result:** Should show migration counts for employees and leave requests.

---

## Critical Path Verification

### A. Leave Balance Update Path

| Action | Table Written | Trigger Fires | Balance Updates |
|--------|---------------|---------------|-----------------|
| Direct insert to `leave_requests` | `leave_requests` | Yes | Yes |
| Insert via `internal_leaves` view | `leave_requests` (via trigger) | Yes | Yes |
| Insert via `internal_leave_requests` view | `leave_requests` (via trigger) | Yes | Yes |

### B. Org Chart Data Path

```sql
-- Verify org chart can see all employees
SELECT 
  e.id,
  e.first_name,
  e.last_name,
  e.department,
  e.employee_scope,
  m.first_name || ' ' || m.last_name AS manager_name
FROM employees e
LEFT JOIN employees m ON e.manager_id = m.id
ORDER BY e.employee_scope, e.department;
```

**Expected Result:** All employees visible, with correct manager relationships.

### C. Payroll Data Path

```sql
-- Verify payroll can access employee records
SELECT 
  e.id,
  e.first_name,
  e.last_name,
  e.salary,
  e.employee_scope,
  e.employment_status
FROM employees e
WHERE e.employee_scope = 'internal'  -- or 'tenant' depending on payroll scope
ORDER BY e.department, e.last_name;
```

**Expected Result:** All employees with salary data accessible.

---

## CI Integration

### GitHub Actions Step

Add to `.github/workflows/ci-cd.yml`:

```yaml
- name: Validate no fragmentation
  run: npx ts-node scripts/validate-no-fragmentation.ts
```

### Pass Criteria

| Check | Requirement |
|-------|-------------|
| Migrations | No CREATE TABLE for hr_*/internal_* variants |
| Source code | No direct archive table references |
| Edge functions | No direct archive table references |

---

## Rollback Procedure

If issues arise, the archive tables preserve original data:

```sql
-- View archived data
SELECT * FROM internal_employees_archive;
SELECT * FROM internal_leave_requests_archive;

-- Rollback steps (if needed):
-- 1. Drop compatibility views
-- 2. Rename archive tables back to original names
-- 3. Remove canonical columns from employees/leave_requests
```

---

## Validation Sign-Off

| Check | Status | Date | Validator |
|-------|--------|------|-----------|
| SQL Proof 1 (Orphans) | ⬜ | | |
| SQL Proof 2 (Canonical Count) | ⬜ | | |
| SQL Proof 3 (View Parity) | ⬜ | | |
| SQL Proof 4 (Balance Update) | ⬜ | | |
| SQL Proof 5 (View Triggers) | ⬜ | | |
| SQL Proof 6 (Archive Lock) | ⬜ | | |
| CI Validator | ⬜ | | |
| Org Chart Visual | ⬜ | | |
| Payroll Test | ⬜ | | |
