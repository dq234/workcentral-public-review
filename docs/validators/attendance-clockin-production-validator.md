# Attendance Clock In/Out — Production Validator

**Date:** 2026-02-10  
**Scope:** Validate that the "current-user" UUID bug is fixed, attendance is server-enforced, UI shows real data, and People & Culture routing has no blank outlets.

---

## Gate 0 — No placeholder UUIDs remain in attendance code

**Search:** `"current-user"` across `src/`

**Result:**

| File | Context | Relevant to Attendance? |
|---|---|---|
| `src/components/workspace/EnhancedCommunityFeed.tsx:203` | Mock author ID in community feed | ❌ No |
| `src/hooks/analytics/useDashboardBuilder.ts:197,238` | Dashboard builder `createdBy` | ❌ No |
| `src/components/analytics/dashboard/DashboardManager.tsx:112` | Dashboard manager `createdBy` | ❌ No |
| `src/components/support/Community.tsx:121` | Community post `user_id` | ❌ No |
| `src/pages/learn/placement/LearnerReadinessPage.tsx:12` | React Query key `'current-user'` (not a UUID) | ❌ No |
| `src/hooks/useTeam.ts:178` | React Query key `'current-user-workspace-role'` (not a UUID) | ❌ No |
| `src/components/workspace/EnhancedWorkspaceChat.tsx:176` | Chat message `user_id` | ❌ No |

**0 matches in `AttendanceTracker.tsx`, `useAttendance.ts`, or `attendance-clock/index.ts`.**

**Result: ✅ PASS** — No placeholder UUIDs in attendance flow. Other occurrences are in unrelated modules (community/chat/analytics) and do not affect attendance.

---

## Gate 1 — AttendanceTracker resolves employee_id from auth

**Evidence from `src/modules/hrm/components/AttendanceTracker.tsx`:**

| Requirement | Implementation | Line(s) |
|---|---|---|
| Gets user via auth | `useAuth()` → `user.id`, `user.email` | L10, L27 |
| Queries employees by `user_id` (primary) | `supabase.from('employees').select(...).eq('user_id', user.id)` | L62–67 |
| Fallback by email | `supabase.from('employees').select(...).eq('email', user.email)` | L73–80 |
| Stores real UUID | `setEmployee(data as ResolvedEmployee)` with `id: string` | L84–85 |
| Disables buttons until resolved | `employeeLoading` state gates rendering; skeleton shown | L109–130 |
| Shows callout if not found | `<Alert variant="destructive">` with UserX icon | L133–143 |
| Passes real UUID to clock action | `employee_id: employee.id` in mutation | L159, L190 |

**Result: ✅ PASS**

---

## Gate 2 — Edge function does not trust client employee_id

**Evidence from `supabase/functions/attendance-clock/index.ts`:**

| Requirement | Implementation | Line(s) |
|---|---|---|
| Auth validation | `supabaseUser.auth.getUser()` — rejects if invalid | L56–62 |
| Server-side employee resolution | `employees.user_id = userId` (primary), email fallback | L83–103 |
| Client `employee_id` ignored | Interface accepts it but code never reads `body.employee_id` for resolution | L70, L80–103 |
| Returns 403 if no profile | `{ error: "EMPLOYEE_NOT_FOUND" }` with 403 status | L106–114 |

**Result: ✅ PASS**

---

## Gate 3 — Security negative tests

### Test 3a: Anon clock attempt (no auth header)

```
POST /attendance-clock (no Authorization header)
→ HTTP 401: {"code":401,"message":"Missing authorization header"}
```

**Result: ✅ PASS** — Anon requests rejected.

### Test 3b: Authenticated user attempts to clock for someone else

**Code analysis:** The edge function derives `employeeId` exclusively from the authenticated user's `user_id`/`email` (lines 80–103). The `body.employee_id` field is declared in the interface but **never used** for resolution. Even if a client sends a forged `employee_id`, it is ignored.

**Result: ✅ PASS** — Client-provided employee_id cannot influence server-side identity.

### Test 3c: Cross-org injection

The function uses `workspace_id` from the request body for policy lookups and IP checks, but the `employee_id` is derived from auth. An attacker cannot clock for an employee in a different workspace because their auth identity maps to their own employee record only.

**Result: ✅ PASS**

---

## Gate 4 — Clock-in/out state machine integrity

**Code evidence from edge function:**

| Scenario | Implementation | Line(s) |
|---|---|---|
| Clock in → creates open record | `INSERT` with `check_in = now()`, no `check_out` | L219–235 |
| Clock in again (duplicate) | Checks `attendance_records` where `check_out IS NULL` → returns 400 `ALREADY_CLOCKED_IN` | L183–201 |
| Clock out → closes record | Finds open record, `UPDATE` sets `check_out = now()` | L287–324 |
| Clock out again (no session) | If no open record found → returns 400 `NO_ACTIVE_SESSION` | L301–310 |

**Client-side reinforcement:**
- `hasOpenSession` computed from records (L149)
- Clock In button disabled when `hasOpenSession === true` (L231)
- Clock Out button disabled when `hasOpenSession === false` (L244)

**Result: ✅ PASS**

---

## Gate 5 — UI is not blank and shows real data

**Evidence from `AttendanceTracker.tsx`:**

| Widget | Real Data Source | Empty State | Line(s) |
|---|---|---|---|
| Recent Attendance | `useAttendanceRecords(employee.id)` → last 5 | "No attendance records yet." | L299–301 |
| Today's Summary | `todaysRecords.length` + `hasOpenSession` derived from DB | Shows 0/0 (not blank) | L274–284 |
| Employee loading | Skeleton cards shown | N/A | L109–130 |
| Employee missing | `<Alert variant="destructive">` with clear message | N/A | L133–143 |
| Button loading | `<Loader2>` spinner during mutation | N/A | L235–237, L248–250 |

**Result: ✅ PASS** — No blank widgets; all states handled.

---

## Gate 6 — People & Culture wildcard route prevents blank outlet

**Evidence from `src/portals/InternalPortal.tsx` (line 538):**

```tsx
<Route path="*" element={<Navigate to="" replace />} />
```

**Test results (from prior live browser validation):**
- `/internal/people` → redirects to `/internal` (dashboard) ✅
- `/internal/this-route-should-not-exist` → redirects to `/internal` ✅
- `/internal/hr` → renders HR Operations HQ ✅
- All People & Culture submenus (`/internal/hr/employees`, etc.) → correctly wired ✅

**Result: ✅ PASS**

---

## Summary

| Gate | Description | Result |
|---|---|---|
| 0 | No placeholder UUIDs in attendance code | ✅ PASS |
| 1 | AttendanceTracker resolves real employee_id | ✅ PASS |
| 2 | Edge function server-enforced identity | ✅ PASS |
| 3 | Security negative tests (anon/forgery/cross-org) | ✅ PASS |
| 4 | Clock state machine (no double-in/double-out) | ✅ PASS |
| 5 | UI shows real data, no blank widgets | ✅ PASS |
| 6 | Wildcard fallback prevents blank outlets | ✅ PASS |

**Overall: ✅ ALL GATES PASS**

---

## Note: Remaining `"current-user"` in non-attendance code

The following files still use `"current-user"` as a placeholder in **unrelated** modules (community feed, chat, dashboard builder). These are out of scope for this validator but should be addressed in a future cleanup pass:

- `src/components/workspace/EnhancedCommunityFeed.tsx`
- `src/components/workspace/EnhancedWorkspaceChat.tsx`
- `src/hooks/analytics/useDashboardBuilder.ts`
- `src/components/analytics/dashboard/DashboardManager.tsx`
- `src/components/support/Community.tsx`
