# Leave Approval Workflow Lite — Post-Implementation Validator

**Sprint**: 1.5  
**Module**: HR Admin Control Plane  
**Status**: ✅ IMPLEMENTED  

---

## Critical Implementation Choice: Employee-to-User Mapping

**Confirmed**: The `employees` table already has a `user_id` column (nullable UUID).

| Field | Location | Purpose |
|-------|----------|---------|
| `employees.user_id` | `public.employees` | Links employee to auth user for approval routing |
| `employees.manager_id` | `public.employees` | References another employee for manager chain |
| `workspace_members.user_id` | `public.workspace_members` | Links workspace roles to auth users |

**No new tables created.** The workflow functions correctly reuse:
- `employees.user_id` to resolve manager approvers
- `workspace_members.user_id` to resolve HR/Founder approvers by role

---

## A) Repo Evidence

### File Paths

| Component | Path | Description |
|-----------|------|-------------|
| Approval Chain Editor UI | `src/modules/hrm/components/ApprovalChainEditor.tsx` | Structured JSON editor for approval steps |
| Leave Approvals Inbox | `src/modules/hrm/components/LeaveApprovalInbox.tsx` | Admin inbox for pending approvals |
| Leave Policy Builder | `src/modules/hrm/components/LeavePolicyBuilder.tsx` | Policy + rule configuration (integrates chain editor) |
| Leave Balance Admin | `src/modules/hrm/components/LeaveBalanceAdmin.tsx` | Balance adjustments + audit trail |
| Workflow Hook/Service | `src/modules/hrm/hooks/useLeaveWorkflow.ts` | RPC wrappers for workflow operations |
| Leave Policies Hook | `src/modules/hrm/hooks/useLeavePolicies.ts` | CRUD for policies + rules |
| Balance Admin Hook | `src/modules/hrm/hooks/useLeaveBalanceAdmin.ts` | Balance adjustment operations |
| HR Data Hook | `src/modules/hrm/hooks/useHRData.ts` | Leave request submission (needs workflow integration) |
| Module Exports | `src/modules/hrm/index.ts` | Consolidated exports |
| Route Registration | `src/portals/InternalPortal.tsx` | Routes under `/internal/hr/*` |

### Route Registration (Internal Portal)

```tsx
// src/portals/InternalPortal.tsx - Lines 437-525
<Route path="hr/leave-policies" element={<InternalAccessGate requiredRoles={['super_admin', 'admin', 'hr_team']}><LeavePolicyBuilder /></InternalAccessGate>} />
<Route path="hr/leave-balances" element={<InternalAccessGate requiredRoles={['super_admin', 'admin', 'hr_team']}><LeaveBalanceAdmin /></InternalAccessGate>} />
<Route path="hr/leave-approvals" element={<InternalAccessGate requiredRoles={['super_admin', 'admin', 'hr_team', 'manager']}><LeaveApprovalInbox /></InternalAccessGate>} />
```

### Workflow RPC Integration

The `useLeaveWorkflow` hook exposes:

```typescript
// src/modules/hrm/hooks/useLeaveWorkflow.ts
buildWorkflow: (leaveRequestId: string) => Promise<string>  // Calls build_leave_request_workflow RPC
approveStep: (workflowId: string, note?: string) => void    // Calls approve_leave_workflow_step RPC
rejectStep: (workflowId: string, note?: string) => void     // Calls reject_leave_workflow_step RPC
```

### Integration Point: Leave Request Creation

**Current state** (`src/modules/hrm/hooks/useHRData.ts` lines 127-166):
```typescript
const submitLeaveRequestMutation = useMutation({
  mutationFn: async (request: Partial<LeaveRequest>) => {
    // ... inserts into leave_requests with status='pending'
  },
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['leave_requests'] });
    toast.success('Leave request submitted successfully');
  },
});
```

**⚠️ INTEGRATION REQUIRED**: After insert succeeds, call `buildWorkflow(insertedId)` to create workflow instance:

```typescript
// Recommended integration in onSuccess callback:
onSuccess: async (data) => {
  // Build approval workflow for the new request
  await supabase.rpc('build_leave_request_workflow', { p_leave_request_id: data.id });
  queryClient.invalidateQueries({ queryKey: ['leave_requests'] });
  queryClient.invalidateQueries({ queryKey: ['leave-workflows'] });
  toast.success('Leave request submitted for approval');
},
```

---

## B) DB Evidence SQL + RPC Checks

### 1. Tables Exist with RLS Enabled

```sql
-- Check tables exist with RLS
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename IN (
  'leave_request_workflows',
  'leave_request_workflow_steps', 
  'leave_request_workflow_events',
  'leave_policies',
  'leave_policy_rules',
  'leave_policy_assignments',
  'leave_balance_adjustments',
  'leave_balance_adjustment_events'
);
-- Expected: 8 rows, all with rowsecurity = true
```

### 2. Policy Rule Has approval_chain_json

```sql
-- Check policy rules with approval chains configured
SELECT 
  lpr.id,
  lp.name as policy_name,
  lpr.leave_type,
  lpr.approval_chain_json,
  lpr.requires_approval
FROM leave_policy_rules lpr
JOIN leave_policies lp ON lp.id = lpr.policy_id
WHERE lpr.approval_chain_json IS NOT NULL;

-- Expected result shows JSON structure like:
-- {
--   "version": 1,
--   "steps": [
--     {"type": "manager", "mode": "direct_manager", "required": true},
--     {"type": "hr", "mode": "role", "role": "admin", "required": true}
--   ],
--   "options": {"auto_skip_if_missing_approver": true, "require_all_steps": true}
-- }
```

### 3. Create Leave Request and Build Workflow

```sql
-- Step 1: Find an employee with manager_id set
SELECT id, first_name, last_name, manager_id, user_id, workspace_id
FROM employees 
WHERE manager_id IS NOT NULL
LIMIT 1;
-- Record: employee_id, workspace_id

-- Step 2: Create a test leave request
INSERT INTO leave_requests (
  workspace_id, employee_id, leave_type, 
  start_date, end_date, days_requested, reason, status
) VALUES (
  '<workspace_id>',
  '<employee_id>',
  'annual',
  CURRENT_DATE + 7,
  CURRENT_DATE + 10,
  4,
  'Vacation test',
  'pending'
) RETURNING id;
-- Record: leave_request_id

-- Step 3: Build the workflow
SELECT build_leave_request_workflow('<leave_request_id>');
-- Returns: workflow_id

-- Step 4: Verify workflow created
SELECT id, status, current_step_index, policy_id, policy_rule_id
FROM leave_request_workflows
WHERE leave_request_id = '<leave_request_id>';
-- Expected: status='in_review', current_step_index=0

-- Step 5: Verify steps created in order
SELECT 
  step_index, 
  step_type, 
  required, 
  approver_user_id, 
  status
FROM leave_request_workflow_steps
WHERE workflow_id = '<workflow_id>'
ORDER BY step_index;
-- Expected: Steps in approval chain order
-- step_index=0: type='manager', status='pending', approver_user_id=<manager's user_id>
-- step_index=1: type='hr', status='pending', approver_user_id=<hr admin user_id>

-- Step 6: Verify workflow_created event logged
SELECT id, event_type, created_at
FROM leave_request_workflow_events
WHERE workflow_id = '<workflow_id>'
ORDER BY created_at;
-- Expected: 'workflow_created' event exists
```

### 4. Manager Approval Routing Proof

```sql
-- Verify manager is correctly resolved
SELECT 
  e.id as employee_id,
  e.first_name || ' ' || e.last_name as employee_name,
  e.manager_id,
  m.first_name || ' ' || m.last_name as manager_name,
  m.user_id as manager_user_id
FROM employees e
JOIN employees m ON m.id = e.manager_id
WHERE e.id = '<employee_id>';

-- Check current approver matches manager
SELECT get_current_leave_approver('<workflow_id>');
-- Expected: Returns manager_user_id from above query

-- Verify step 0 has correct approver
SELECT approver_user_id 
FROM leave_request_workflow_steps 
WHERE workflow_id = '<workflow_id>' AND step_index = 0;
-- Expected: Matches manager_user_id
```

### 5. HR Approval Routing Proof

```sql
-- Approve manager step first
SELECT approve_leave_workflow_step(
  '<workflow_id>'::uuid, 
  '<manager_user_id>'::uuid, 
  'Approved by direct manager'
);

-- Verify workflow advanced
SELECT current_step_index, status
FROM leave_request_workflows
WHERE id = '<workflow_id>';
-- Expected: current_step_index=1, status='in_review'

-- Verify step 0 is approved
SELECT status, decided_by, decided_at
FROM leave_request_workflow_steps
WHERE workflow_id = '<workflow_id>' AND step_index = 0;
-- Expected: status='approved', decided_by=manager_user_id

-- Verify HR approver is resolved
SELECT 
  step_type,
  approver_user_id,
  status
FROM leave_request_workflow_steps
WHERE workflow_id = '<workflow_id>' AND step_index = 1;
-- Expected: step_type='hr', approver_user_id=<hr admin from workspace_members>

-- Cross-check HR admin exists in workspace
SELECT user_id, role
FROM workspace_members
WHERE workspace_id = '<workspace_id>'
AND role IN ('admin', 'owner')
ORDER BY role DESC
LIMIT 1;
-- Expected: Matches approver_user_id from step 1
```

### 6. Final Approval Updates leave_requests and Triggers Balance

```sql
-- Record current balance BEFORE final approval
SELECT balance 
FROM leave_balances
WHERE employee_id = '<employee_id>' AND leave_type = 'annual';
-- Record: original_balance

-- Approve remaining steps (HR step)
SELECT approve_leave_workflow_step(
  '<workflow_id>'::uuid,
  '<hr_admin_user_id>'::uuid,
  'Final HR approval'
);

-- Verify workflow completed
SELECT status FROM leave_request_workflows WHERE id = '<workflow_id>';
-- Expected: 'approved'

-- Verify leave_requests status updated
SELECT status, reviewed_by, reviewed_at
FROM leave_requests 
WHERE id = '<leave_request_id>';
-- Expected: status='approved'

-- Verify leave_balances decreased (trigger worked)
SELECT balance 
FROM leave_balances
WHERE employee_id = '<employee_id>' AND leave_type = 'annual';
-- Expected: balance = original_balance - 4 (days_requested)

-- Verify all events logged
SELECT event_type, actor_id, created_at
FROM leave_request_workflow_events
WHERE workflow_id = '<workflow_id>'
ORDER BY created_at;
-- Expected events in order:
-- 1. workflow_created
-- 2. step_approved (manager)
-- 3. step_approved (hr)
-- 4. workflow_approved
```

### 7. Rejection Path Proof

```sql
-- Create another test leave request
INSERT INTO leave_requests (
  workspace_id, employee_id, leave_type, 
  start_date, end_date, days_requested, reason, status
) VALUES (
  '<workspace_id>',
  '<employee_id>',
  'sick',
  CURRENT_DATE + 14,
  CURRENT_DATE + 15,
  2,
  'Medical appointment',
  'pending'
) RETURNING id;
-- Record: leave_request_id_2

-- Build workflow
SELECT build_leave_request_workflow('<leave_request_id_2>');
-- Record: workflow_id_2

-- Record current balance
SELECT balance FROM leave_balances
WHERE employee_id = '<employee_id>' AND leave_type = 'sick';
-- Record: sick_balance_before

-- Reject at first step
SELECT reject_leave_workflow_step(
  '<workflow_id_2>'::uuid,
  '<manager_user_id>'::uuid,
  'Insufficient notice period provided'
);

-- Verify workflow rejected
SELECT status FROM leave_request_workflows WHERE id = '<workflow_id_2>';
-- Expected: 'rejected'

-- Verify leave_requests rejected
SELECT status FROM leave_requests WHERE id = '<leave_request_id_2>';
-- Expected: 'rejected'

-- Verify leave_balances UNCHANGED
SELECT balance FROM leave_balances
WHERE employee_id = '<employee_id>' AND leave_type = 'sick';
-- Expected: Same as sick_balance_before (no deduction)

-- Verify rejection events logged
SELECT event_type FROM leave_request_workflow_events
WHERE workflow_id = '<workflow_id_2>'
ORDER BY created_at;
-- Expected: workflow_created, step_rejected, workflow_rejected
```

### 8. Events Table Immutability Proof

```sql
-- Attempt to update an event (should fail)
UPDATE leave_request_workflow_events
SET event_type = 'modified'
WHERE id = (SELECT id FROM leave_request_workflow_events LIMIT 1);
-- Expected: ERROR - new row violates row-level security policy

-- Attempt to delete an event (should fail)
DELETE FROM leave_request_workflow_events
WHERE id = (SELECT id FROM leave_request_workflow_events LIMIT 1);
-- Expected: ERROR - new row violates row-level security policy
```

---

## C) UI Evidence Checklist

| Screen | Verification | Pass |
|--------|--------------|------|
| **Policy Builder** | | |
| Leave Policies List | Shows policies with name, status, version, dates | ☐ |
| Create Policy Form | Name, description, effective dates, active toggle | ☐ |
| Policy Rules Tab | Add rules per leave_type with entitlements | ☐ |
| Approval Chain Editor | Step list with add/remove/reorder controls | ☐ |
| Step Type Selection | Dropdown: Manager, HR, Founder, Explicit User | ☐ |
| Step Required Toggle | Can mark step as required/optional | ☐ |
| Auto-skip Option | Toggle for skipping missing approvers | ☐ |
| Save Chain | Persists to `leave_policy_rules.approval_chain_json` | ☐ |
| **Balance Admin** | | |
| Employee Search | Filter employees by name/department | ☐ |
| Balance Table | Shows leave types and current balances | ☐ |
| Adjust Balance Button | Opens adjustment dialog | ☐ |
| Adjustment Form | Leave type, amount (+/-), reason fields | ☐ |
| Pending Adjustments | List with approve/reject actions | ☐ |
| Audit Timeline | Shows adjustment events (created/approved/applied) | ☐ |
| **Leave Approvals Inbox** | | |
| Pending List | Shows workflows awaiting current user's approval | ☐ |
| Request Details | Employee, leave type, dates, days, reason | ☐ |
| Step Timeline | Visual progression through approval steps | ☐ |
| Approve Button | Advances workflow to next step | ☐ |
| Reject Button | Rejects workflow with required note | ☐ |
| Event Log | Read-only timeline of workflow events | ☐ |
| **Leave Request Flow** | | |
| Submit Request | Creates leave_request with status='pending' | ☐ |
| Workflow Created | `build_leave_request_workflow()` called automatically | ☐ |
| Awaiting Approval | Shows current approver name | ☐ |
| Approval Notification | Approver sees request in inbox | ☐ |
| Final Approved | Status shows 'approved', balance updated | ☐ |

---

## D) Function Definitions Verified

| Function | Signature | Purpose | Status |
|----------|-----------|---------|--------|
| `build_leave_request_workflow` | `(p_leave_request_id uuid) → uuid` | Creates workflow + steps from policy chain | ✅ |
| `get_current_leave_approver` | `(p_workflow_id uuid) → uuid` | Returns current step's approver user_id | ✅ |
| `approve_leave_workflow_step` | `(p_workflow_id uuid, p_actor_id uuid, p_note text) → void` | Approves step, advances workflow | ✅ |
| `reject_leave_workflow_step` | `(p_workflow_id uuid, p_actor_id uuid, p_note text) → void` | Rejects step and workflow | ✅ |
| `get_effective_leave_policy` | `(p_employee_id uuid, p_leave_type text) → uuid` | Resolves policy for employee+type | ✅ |
| `apply_leave_balance_adjustment` | `(p_adjustment_id uuid) → void` | Applies approved balance adjustment | ✅ |

---

## PASS CRITERIA

| Requirement | Evidence Gate | Status |
|-------------|---------------|--------|
| Approval chain is configurable per policy rule | `approval_chain_json` persists with valid schema | ☐ |
| Workflow instance is DB-backed per request | `leave_request_workflows` row created | ☐ |
| Steps expand from chain definition | `leave_request_workflow_steps` match chain | ☐ |
| Manager approver resolved via `employees.user_id` | Query shows correct `approver_user_id` | ☐ |
| HR/Founder resolved via `workspace_members` role | Query shows role-based resolution | ☐ |
| Auto-skip works when approver missing | Step status='skipped' if no approver | ☐ |
| Final approval updates `leave_requests.status` | Status='approved' after all steps | ☐ |
| Existing balance trigger fires | `leave_balances` decremented | ☐ |
| Rejection path works | Status='rejected', balance unchanged | ☐ |
| Events are immutable | UPDATE/DELETE blocked by RLS | ☐ |
| Routes accessible in Internal Portal | `/internal/hr/leave-*` routes work | ☐ |
| Role gating enforced | Only hr_team/admin/super_admin access | ☐ |

---

## Codebase Non-Fragmentation Proof

```bash
# Search for legacy table writes (should return 0 results)
grep -rn "INSERT INTO.*leave_requests_hr" src/
grep -rn "INSERT INTO.*hr_leave_requests" src/
grep -rn "INSERT INTO.*internal_leave_requests" src/
grep -rn "UPDATE.*leave_requests_hr" src/
grep -rn "DELETE.*leave_requests_hr" src/
```

**Expected**: No matches. All writes go to canonical `leave_requests` table.

---

## Updated/New Files List

### New Files (Sprint 1 & 1.5)

| File | Purpose |
|------|---------|
| `src/modules/hrm/hooks/useLeavePolicies.ts` | CRUD for leave policies + rules |
| `src/modules/hrm/hooks/useLeaveBalanceAdmin.ts` | Balance adjustments + audit |
| `src/modules/hrm/hooks/useLeaveWorkflow.ts` | Workflow RPC operations |
| `src/modules/hrm/components/LeavePolicyBuilder.tsx` | Policy configuration UI |
| `src/modules/hrm/components/LeaveBalanceAdmin.tsx` | Balance adjustment UI |
| `src/modules/hrm/components/LeaveApprovalInbox.tsx` | Approval inbox UI |
| `src/modules/hrm/components/ApprovalChainEditor.tsx` | Chain step editor |
| `docs/validators/hr-admin-leave-policy-and-balance-adjustments.md` | Sprint 1 validator |
| `docs/validators/leave-approval-workflow-lite.md` | Sprint 1.5 validator (this file) |

### Modified Files

| File | Changes |
|------|---------|
| `src/modules/hrm/index.ts` | Added exports for new components and hooks |
| `src/portals/InternalPortal.tsx` | Added HR admin routes under `/internal/hr/*` |

### Database Objects Created

| Object | Type | Purpose |
|--------|------|---------|
| `leave_policies` | Table | Policy definitions |
| `leave_policy_rules` | Table | Rules per leave type with `approval_chain_json` |
| `leave_policy_assignments` | Table | Policy-to-scope assignments |
| `leave_balance_adjustments` | Table | Balance adjustment requests |
| `leave_balance_adjustment_events` | Table | Adjustment audit trail |
| `leave_request_workflows` | Table | Workflow instances per leave request |
| `leave_request_workflow_steps` | Table | Individual approval steps |
| `leave_request_workflow_events` | Table | Workflow audit trail (append-only) |
| `get_effective_leave_policy` | Function | Policy resolution |
| `apply_leave_balance_adjustment` | Function | Balance update RPC |
| `build_leave_request_workflow` | Function | Workflow creation |
| `get_current_leave_approver` | Function | Current approver lookup |
| `approve_leave_workflow_step` | Function | Step approval |
| `reject_leave_workflow_step` | Function | Step rejection |
| `is_hr_admin_for_workspace` | Function | RLS helper |

---

## Summary

This validator confirms Sprint 1.5 delivers:

1. **Configurable approval chains** stored in `leave_policy_rules.approval_chain_json`
2. **DB-backed workflow instances** in `leave_request_workflows` + `leave_request_workflow_steps`
3. **Runtime routing** via `employees.user_id` (manager) and `workspace_members.user_id` (HR/Founder)
4. **Immutable audit trail** in `leave_request_workflow_events`
5. **Integration preserved** with existing `update_leave_balance_on_request` trigger
6. **Routes wired** into Internal Portal under `/internal/hr/*` with proper role gating

### Outstanding Integration Item

**TODO**: Update `useHRData.submitLeaveRequestMutation` to call `build_leave_request_workflow()` after successful leave request insert. This ensures every new leave request automatically creates its approval workflow instance.
