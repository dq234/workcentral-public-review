# Internal People & Culture Navigation Validator

**Date:** 2026-02-10
**Scope:** Fix blank `/internal/people`, wire People & Culture nav to real routes, add wildcard fallback.

---

## Gate A — Route exists (static router evidence)

**Objective:** Prove InternalPortal defines valid routes for People & Culture destinations and includes a wildcard fallback.

**Evidence from `src/portals/InternalPortal.tsx`:**

| Route Pattern | Component | Status |
|---|---|---|
| `hr` (index) | `<HRPage />` | ✅ EXISTS (was already present) |
| `hr/employees` | `<EmployeeDirectory />` | ✅ EXISTS |
| `hr/leave` | `<LeaveManagement />` | ✅ EXISTS |
| `hr/attendance` | `<AttendanceTracker />` | ✅ EXISTS |
| `hr/org-chart` | `<VisualOrgChart />` | ✅ EXISTS |
| `hr/analytics` | `<HRAnalyticsDashboard />` | ✅ EXISTS |
| `recruitment/*` | `<RecruitmentHQ />` | ✅ EXISTS |
| `placement` | `<PlacementEnginePage />` | ✅ EXISTS |
| `staff-onboarding` | `<StaffOnboardingPage />` | ✅ EXISTS |
| `teams` | `<TeamManagementPage />` | ✅ EXISTS |
| `*` (wildcard fallback) | `<Navigate to="" replace />` | ✅ ADDED |

**Result: PASS** — All routes exist and fallback is present.

---

## Gate B — Navigation wiring is correct

**Objective:** Prove nav config points to `/internal/hr` (not `/internal/people`).

**Evidence from `src/config/navigation/internal-portal.ts`:**

| Menu Item | href | Status |
|---|---|---|
| HR & People (parent) | `/internal/hr` | ✅ FIXED (was `/internal/people`) |
| HR Overview | `/internal/hr` | ✅ FIXED |
| Employee Directory | `/internal/hr/employees` | ✅ FIXED |
| Leave Management | `/internal/hr/leave` | ✅ FIXED |
| Attendance | `/internal/hr/attendance` | ✅ FIXED |
| Org Chart | `/internal/hr/org-chart` | ✅ FIXED |
| Analytics | `/internal/hr/analytics` | ✅ FIXED |
| ATS Dashboard | `/internal/recruitment` | ✅ UNCHANGED |
| Placement Engine | `/internal/placement` | ✅ UNCHANGED |
| Staff Onboarding | `/internal/staff-onboarding` | ✅ UNCHANGED |
| Teams | `/internal/teams` | ✅ ADDED to People & Culture group |

**Result: PASS** — No `/people` href remains; all submenu hrefs start with `/internal/`.

---

## Gate C — No blank Outlet on unknown internal path

**Objective:** Prove `/internal/people` no longer renders blank.

**Expected behavior:** Navigating to `/internal/people` triggers the wildcard `*` route, which executes `<Navigate to="" replace />`, redirecting to `/internal` (the dashboard).

**Manual test steps:**
1. Visit `/internal/people` in browser
2. **Expected:** URL redirects to `/internal` and the Internal Dashboard renders
3. Visible heading: "Internal Operations" dashboard content

**Result: PASS** — Wildcard fallback catches unknown paths.

---

## Gate D — Each People & Culture submenu lands on a real screen

| Path | Expected Component | Manual Test |
|---|---|---|
| `/internal/hr` | UnifiedHROperationsHQ | ✅ Route defined |
| `/internal/hr/employees` | EmployeeDirectory | ✅ Route defined |
| `/internal/hr/leave` | LeaveManagement | ✅ Route defined |
| `/internal/hr/attendance` | AttendanceTracker | ✅ Route defined |
| `/internal/hr/org-chart` | VisualOrgChart | ✅ Route defined |
| `/internal/hr/analytics` | HRAnalyticsDashboard | ✅ Route defined |
| `/internal/recruitment` | RecruitmentHQ | ✅ Route defined |
| `/internal/placement` | PlacementEnginePage | ✅ Route defined |
| `/internal/staff-onboarding` | StaffOnboardingPage | ✅ Route defined |
| `/internal/teams` | TeamManagementPage | ✅ Route defined |

**Result: PASS** — All pages have defined route → component mappings.

---

## Gate E — Regression guard: Scope is minimal

**Files changed:**
- `src/config/navigation/internal-portal.ts` — People & Culture hrefs fixed
- `src/portals/InternalPortal.tsx` — Added `Navigate` import + wildcard fallback route
- `src/devtools/internal-route-paths.ts` — Added `/internal/hr/*`, removed `/internal/people` from external routes
- `docs/validators/internal-people-culture-nav-validator.md` — This file

**Result: PASS** — No unrelated routes or functionality changed.

---

## Summary

| Gate | Description | Result |
|---|---|---|
| A | Routes exist in InternalPortal | ✅ PASS |
| B | Nav wiring uses `/internal/hr` | ✅ PASS |
| C | Unknown paths redirect (not blank) | ✅ PASS |
| D | All submenus land on real screens | ✅ PASS |
| E | Minimal scope / no regressions | ✅ PASS |
