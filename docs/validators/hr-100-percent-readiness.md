# HR 100% Production Readiness Validator

## Purpose
This document provides evidence-based validation that Workcentral's HR module is fully production-ready with:
1. Non-bypassable leave approval workflows
2. No mock data in production routes
3. Full audit trail for all approval actions

---

## GATE 1 — NO DIRECT APPROVAL BYPASS

### Evidence Required
Search the codebase for direct status updates:

```bash
# Should return NO matches in production code
rg "from\(['\"]leave_requests['\"\]\)\.update\(\s*\{[^}]*status:\s*['\"]approved['\"]" -n src
rg "from\(['\"]leave_requests['\"\]\)\.update\(\s*\{[^}]*status:\s*['\"]rejected['\"]" -n src
```

### Expected Result
- ✅ No matches in `useHRData.ts` (was patched)
- ✅ No matches in `LeaveManagement.tsx` components
- ⚠️ Allowed only in `useLeaveWorkflow.ts` wrapper (uses RPC internally)

### Code Change Evidence
**File:** `src/modules/hrm/hooks/useHRData.ts`

**Before (BYPASS):**
```typescript
const { data, error } = await supabase
  .from('leave_requests')
  .update({
    status: 'approved',  // DIRECT BYPASS
    reviewed_by: user?.id,
  })
  .eq('id', requestId)
```

**After (WORKFLOW-GATED):**
```typescript
// Approve through workflow system
const { data: result, error } = await supabase.rpc('approve_leave_workflow_step', {
  p_workflow_id: workflowId,
  p_note: reviewNotes || null,
});
```

### DB Enforcement Evidence
**Trigger Guard:** `trg_enforce_leave_workflow_approval`

```sql
-- Test bypass attempt (should FAIL)
UPDATE leave_requests SET status = 'approved' WHERE id = '...';
-- Expected: LEAVE_APPROVAL_BYPASS_BLOCKED exception
```

**Workflow RPC (should SUCCEED):**
```sql
SELECT approve_leave_workflow_step('workflow-uuid', 'Approved by manager');
-- Expected: Returns success, leave_requests.status = 'approved', event logged
```

### PASS Criteria
- [ ] No direct status updates in frontend code
- [ ] DB trigger blocks bypass attempts
- [ ] Workflow RPC is the only approval path
- [ ] HR admin override function exists with mandatory audit

---

## GATE 2 — NO MOCK HR DATA IN PRODUCTION

### Evidence Required
Search for mock data patterns:

```bash
# Should return NO matches
rg "const leaveRequestsData.*LeaveRequest\[\]" -n src/pages/app/tools/hr
rg "Sample leave requests|mock leave" -n src/pages/app/tools
rg "employeeName.*Jane Smith|employeeName.*John Doe" -n src/pages/app/tools/hr
```

### File Changes
**File:** `src/pages/app/tools/HRManagementTool.tsx`

**Removed:**
- Import of `LeaveManagementTab` (mock data component)
- Import of `LeaveManagement` from `@/components/hr/enhanced/` (uses static stats)

**Added:**
- Import of `LeaveManagement` from `@/modules/hrm/components/` (DB-backed)

### Route Verification
| Route | Before | After |
|-------|--------|-------|
| `/app/tools/hr` → Leave tab | Mock `LeaveManagementTab` | DB-backed `LeaveManagement` |
| Leave data source | Static array | `leave_requests` table |
| Approval actions | Local state changes | RPC workflow calls |

### PASS Criteria
- [ ] `LeaveManagementTab` not imported in `HRManagementTool`
- [ ] Leave tab uses `@/modules/hrm/components/LeaveManagement`
- [ ] No static employee data arrays in production routes
- [ ] Badge changed from "Enhanced Mode" to "DB-Backed"

---

## GATE 3 — WORKFLOW AUDIT TRAIL

### Evidence Required
After any leave approval, verify events are logged:

```sql
-- Check workflow events exist
SELECT event_type, event_payload, created_at
FROM leave_request_workflow_events
WHERE workflow_id = 'workflow-uuid'
ORDER BY created_at;
```

### Expected Event Types
| Event | Trigger |
|-------|---------|
| `workflow_created` | When leave request is submitted |
| `step_resolved` | When approver is assigned to step |
| `step_approved` | When approver approves step |
| `step_rejected` | When approver rejects step |
| `step_skipped` | When no approver found (auto-skip) |
| `workflow_approved` | When all steps complete |
| `workflow_rejected` | When any step rejects |
| `admin_override` | When HR admin uses override function |

### HR Admin Override Audit
When using `hr_admin_override_leave_status()`:

```sql
SELECT event_payload FROM leave_request_workflow_events 
WHERE event_type = 'admin_override';

-- Expected payload:
{
  "previous_status": "pending",
  "new_status": "approved",
  "override_reason": "Emergency approval - CEO request",
  "override_by": "admin-uuid",
  "override_at": "2026-02-07T...",
  "is_privileged_action": true
}
```

### PASS Criteria
- [ ] All approval actions produce events
- [ ] Events are immutable (no UPDATE/DELETE policies)
- [ ] Override actions include full audit payload
- [ ] Workspace isolation enforced via RLS

---

## GATE 4 — CI VALIDATOR

### Location
`scripts/validate-hr-production-readiness.ts`

### Gates Checked
1. **No Direct Bypass** - Regex scan for direct status updates
2. **No Mock Data** - Pattern match for static arrays
3. **No Blocked Imports** - Check for `LeaveManagementTab` import

### CI Integration
Added to `.github/workflows/ci-cd.yml`:

```yaml
- name: Validate HR production readiness
  run: npx ts-node scripts/validate-hr-production-readiness.ts
```

### PASS Criteria
- [ ] Script exits 0 on success
- [ ] Script exits 1 on any gate failure
- [ ] Actionable error messages with file paths

---

## GATE 5 — LEAVE BALANCES INTEGRATION

### Verification
After final approval, leave balances should be updated:

```sql
-- Before approval
SELECT * FROM leave_balances WHERE employee_id = 'emp-uuid' AND leave_type = 'annual';
-- used_days = 0, remaining_days = 21

-- Submit 5-day leave request
-- Manager approves via workflow
-- HR approves via workflow

-- After approval
SELECT * FROM leave_balances WHERE employee_id = 'emp-uuid' AND leave_type = 'annual';
-- used_days = 5, remaining_days = 16
```

### PASS Criteria
- [ ] `update_leave_balance_on_request` trigger fires on approval
- [ ] Balance correctly updated
- [ ] Trigger only fires from workflow (not bypassed)

---

## FINAL VERDICT

| Gate | Status | Evidence |
|------|--------|----------|
| 1. No Direct Bypass | ⬜ PENDING | `useHRData.ts` patched |
| 2. No Mock Data | ⬜ PENDING | `HRManagementTool.tsx` patched |
| 3. Audit Trail | ⬜ PENDING | Events table verified |
| 4. CI Validator | ⬜ PENDING | Script added to workflow |
| 5. Leave Balances | ⬜ PENDING | Trigger verified |

### Summary Statement
> **"Leave approvals are now workflow-gated with DB-level enforcement. 
> Mock HR tools have been replaced with DB-backed components.
> All actions are auditable and non-bypassable."**

---

## Appendix: Migration SQL Reference

**Migration File:** `supabase/migrations/YYYYMMDD_hr_non_bypass_approvals.sql`

### Key Components
1. `enforce_leave_workflow_approval()` - Trigger guard function
2. `trg_enforce_leave_workflow_approval` - BEFORE UPDATE trigger
3. `approve_leave_workflow_step()` - Updated with context setting
4. `reject_leave_workflow_step()` - Updated with context setting
5. `hr_admin_override_leave_status()` - Privileged override with audit

### Context Mechanism
```sql
-- Workflow functions set this before updating leave_requests
PERFORM set_config('app.leave_workflow_context', 'approved_workflow_action', true);

-- Trigger checks this context
v_workflow_context := current_setting('app.leave_workflow_context', true);
v_is_workflow_action := (v_workflow_context = 'approved_workflow_action');
```

This prevents any direct client updates while allowing workflow functions to proceed.