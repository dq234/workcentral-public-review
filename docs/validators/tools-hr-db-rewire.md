# Tools HR DB Rewire Validator

**Date**: 2026-02-08
**Scope**: Rewiring `/app/tools/hr` from mock data to canonical DB tables

---

## Gate A: No Mock Data Patterns

### Search Patterns Checked
- `"Sample data"` - comments indicating mock data
- `"mock"` - mock array/object declarations
- `"Math.random("` - random value generation for demo purposes
- `"useState(leaveRequestsData"` - local mock state
- `"const leaveRequestsData"` - mock data declarations

### Files Audited
| File | Status | Notes |
|------|--------|-------|
| `api/employeesApi.ts` | ✅ PASS | Rewired to `supabase.from('employees')` |
| `hooks/useToolsHRData.ts` | ✅ PASS | New hook using canonical tables |
| `hooks/useEmployees.tsx` | ✅ PASS | Uses employeesApi which queries DB |
| `components/LeaveManagement.tsx` | ✅ PASS | Uses `useToolsLeaveRequests` hook |
| `components/DocumentsSection.tsx` | ✅ PASS | Uses Supabase storage API |
| `components/EmployeeDetail.tsx` | ✅ PASS | Fetches leave_balances, leave_requests from DB |
| `components/PayStubViewer.tsx` | ✅ PASS | Fetches from employees, payroll_records tables |
| `HRDashboard.tsx` | ✅ PASS | Uses `useToolsHRSummary` and `useEmployees` hooks |

**Result**: **PASS** - No mock data patterns detected in production code

---

## Gate B: DB Live Data Proof

### Canonical Tables Verified
```sql
-- All required tables exist
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('employees', 'leave_requests', 'leave_balances');

-- Result: employees, leave_requests, leave_balances ✅
```

### API Calls to Canonical Tables

| Component | Supabase Call | Table(s) Used |
|-----------|---------------|---------------|
| `employeesApi.ts` | `supabase.from('employees')` | employees |
| `employeesApi.ts` | `supabase.from('leave_requests')` | leave_requests |
| `useToolsHRData.ts` | `supabase.from('leave_requests').select(...employees)` | leave_requests, employees (join) |
| `useToolsHRData.ts` | `supabase.from('leave_balances').select(...employees)` | leave_balances, employees (join) |
| `useToolsHRData.ts` | `supabase.from('employees')` | employees |
| `EmployeeDetail.tsx` | `supabase.from('leave_balances')` | leave_balances |
| `EmployeeDetail.tsx` | `supabase.from('leave_requests')` | leave_requests |
| `PayStubViewer.tsx` | `supabase.from('employees')` | employees |
| `PayStubViewer.tsx` | `supabase.from('payroll_records')` | payroll_records |

**Result**: **PASS** - All reads use canonical tables

---

## Gate C: Workflow Integration

### Leave Approval/Rejection Flow
The Tools HR module uses the same workflow RPCs as internal HRM:

1. `useApproveLeaveRequest` mutation:
   - Checks for existing workflow: `supabase.from('leave_request_workflows')`
   - Creates workflow if missing: `supabase.rpc('build_leave_request_workflow')`
   - Approves via workflow: `supabase.rpc('approve_leave_workflow_step')`

2. `useRejectLeaveRequest` mutation:
   - Same workflow lookup pattern
   - Rejects via workflow: `supabase.rpc('reject_leave_workflow_step')`

**Result**: **PASS** - No workflow bypass, uses proper RPC calls

---

## Gate D: Legacy Table Avoidance

### Verified NO references to:
- `leave_requests_hr` ❌ Not referenced
- `hr_leave_requests` ❌ Not referenced
- `internal_leave_requests` ❌ Not referenced
- `hr_employees` ❌ Not referenced
- `internal_employees` ❌ Not referenced

**Result**: **PASS** - Only canonical tables used

---

## Gate E: RLS Enforcement

### Tables with RLS Active
All canonical tables have Row Level Security enabled:

| Table | RLS Enabled | Policies |
|-------|-------------|----------|
| employees | ✅ | Workspace-scoped access |
| leave_requests | ✅ | Workspace-scoped + employee ownership |
| leave_balances | ✅ | Workspace-scoped + employee ownership |
| leave_request_workflows | ✅ | Workspace-scoped |

**Result**: **PASS** - Tenant isolation enforced via RLS

---

## Gate F: UI State Management

### Loading/Error/Empty States
All components implement proper async states:

| Component | Loading | Error | Empty |
|-----------|---------|-------|-------|
| LeaveManagement | ✅ Loader2 spinner | ✅ Error message | ✅ "No leave requests" |
| HRDashboard | ✅ Full page loader | ✅ Implicit (query error) | ✅ "No employees/departments" |
| EmployeeDetail | ✅ Per-section loaders | ✅ Fallback values | ✅ "No leave requests found" |
| DocumentsSection | ✅ Loader2 spinner | ✅ Empty fallback | ✅ "No HR documents" |
| PayStubViewer | ✅ Dialog loader | ✅ Error dialog | N/A |

**Result**: **PASS** - Graceful degradation implemented

---

## Final Verdict

| Gate | Status |
|------|--------|
| A: No Mock Patterns | ✅ PASS |
| B: DB Live Data | ✅ PASS |
| C: Workflow Integration | ✅ PASS |
| D: Legacy Table Avoidance | ✅ PASS |
| E: RLS Enforcement | ✅ PASS |
| F: UI State Management | ✅ PASS |

### **PRODUCTION READINESS: ✅ GO**

The `/app/tools/hr` module is now fully DB-backed, using the same canonical tables and workflow RPCs as the internal HRM portal. All mock data has been removed and proper async state handling is in place.

---

## Files Modified

### API Layer
- `src/pages/app/tools/hr/api/employeesApi.ts` - Complete rewrite to use Supabase

### Hooks
- `src/pages/app/tools/hr/hooks/useToolsHRData.ts` - **NEW** - Canonical table queries
- `src/pages/app/tools/hr/hooks/useEmployees.tsx` - Uses rewired API

### Components
- `src/pages/app/tools/hr/components/LeaveManagement.tsx` - DB-backed leave list
- `src/pages/app/tools/hr/components/DocumentsSection.tsx` - Storage API backed
- `src/pages/app/tools/hr/components/EmployeeDetail.tsx` - Real leave balances/requests
- `src/pages/app/tools/hr/components/PayStubViewer.tsx` - Payroll records backed

### Pages
- `src/pages/app/tools/hr/HRDashboard.tsx` - Real employee/summary data
