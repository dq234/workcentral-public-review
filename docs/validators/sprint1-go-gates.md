# Sprint 1 (P0) GO Gate Validation Report

**Date:** 2026-02-09  
**Auditor:** Lovable (Security Engineer + RLS Architect + Release Manager)  
**Scope:** P0-1 through P0-D — CONDITIONAL GO → GO

---

## Gate 1: Email-Domain Bypass Removed

### Evidence

**Repo search:** `endsWith.*workcentral` across all production paths (`src/`), excluding `node_modules` and `dist`:

```
Result: 0 matches
```

**Repo search:** `isWorkCentralStaff` across all production paths:

```
Result: 0 matches
```

**Scan scope includes:** `src/layouts/`, `src/components/`, `src/hooks/`, `src/pages/`, `src/modules/`, `src/lib/`, `src/utils/`

**File changed:** `src/layouts/InternalLayout.tsx`
- **Before:** Lines 34-39 contained `email.endsWith('@workcentral.io') || email.endsWith('@workcentral.ng')` granting `['super_admin', 'admin', 'manager']`
- **After:** Role derivation exclusively via `useStaffEntitlements()` → `user_roles` DB table. No email-domain logic exists.

**CI guardrail:** `scripts/ci/no-email-domain-access-guardrail.mjs` now scans `src/layouts` and `src/utils` (added to `TARGET_PATHS`).

### Verdict: ✅ PASS

---

## Gate 2: localStorage Role Check Removed

### Evidence

**Repo search:** `localStorage.getItem.*role` across `src/`:

```
Found 1 file: src/utils/performance/criticalResourcePreloader.ts
Only match is a COMMENT explaining the removal:
  Line 283: "// SECURITY FIX (P0-2): Removed localStorage.getItem('user-role') usage."
```

No executable `localStorage.getItem('user-role')` call exists anywhere in `src/`.

**File changed:** `src/utils/performance/criticalResourcePreloader.ts`
- **Before:** `getUserRole()` method at line 336 returned `localStorage.getItem('user-role')`. Used in `enableUserContextAwarePreloading()` at line 296 to conditionally preload admin resources.
- **After:** `getUserRole()` method deleted entirely. `enableUserContextAwarePreloading()` uses only `window.location.pathname` URL checks (non-security, performance-only).

**Impact proof:** The preloader never influenced portal *access* (no redirects, no guards), but it did influence *resource loading priority* based on a spoofable value. This vector is now eliminated.

### Verdict: ✅ PASS

---

## Gate 3: RLS Department Isolation Restored

### Evidence — Policy Audit

**Query:** `SELECT tablename, policyname, cmd, qual FROM pg_policies WHERE tablename IN ('deals', 'crm_contacts', 'support_tickets')`

#### deals (4 policies — all dept-isolated)

| Policy Name | Command | Isolation |
|-------------|---------|-----------|
| `deals_dept_isolated_select` | SELECT | workspace_members ∧ `has_internal_department_access(auth.uid(), 'sales')` |
| `deals_dept_isolated_insert` | INSERT | workspace_members ∧ `has_internal_department_access(auth.uid(), 'sales')` |
| `deals_dept_isolated_update` | UPDATE | workspace_members ∧ `has_internal_department_access(auth.uid(), 'sales')` |
| `deals_dept_isolated_delete` | DELETE | workspace_members ∧ `has_internal_department_access(auth.uid(), 'sales')` |

**Dropped policies (confirmed absent):**
- ~~"Users can manage workspace deals"~~ (ALL — workspace-only)
- ~~"Users can view workspace deals"~~ (SELECT — workspace-only)
- ~~"Users can view deals in their workspace"~~ (SELECT — workspace-only)
- ~~"Users can create deals in their workspace"~~ (INSERT — user_id only)
- ~~"Users can update deals in their workspace"~~ (UPDATE — workspace-only)
- ~~"Users can delete deals in their workspace"~~ (DELETE — workspace-only)

#### crm_contacts (4 policies — all dept-isolated)

| Policy Name | Command | Isolation |
|-------------|---------|-----------|
| `crm_contacts_dept_isolated_select` | SELECT | workspace_members ∧ `has_internal_department_access(auth.uid(), 'sales')` |
| `crm_contacts_dept_isolated_insert` | INSERT | workspace_members ∧ `has_internal_department_access(auth.uid(), 'sales')` |
| `crm_contacts_dept_isolated_update` | UPDATE | workspace_members ∧ `has_internal_department_access(auth.uid(), 'sales')` |
| `crm_contacts_dept_isolated_delete` | DELETE | workspace_members ∧ `has_internal_department_access(auth.uid(), 'sales')` |

**Dropped policies (confirmed absent):**
- ~~"Workspace members can access CRM contacts"~~ (ALL — workspace-only)

#### support_tickets (4 policies — all dept-isolated)

| Policy Name | Command | Isolation |
|-------------|---------|-----------|
| `support_tickets_dept_isolated_select` | SELECT | workspace_members ∧ `has_internal_department_access(auth.uid(), 'operations')` |
| `support_tickets_dept_isolated_insert` | INSERT | workspace_members ∧ `has_internal_department_access(auth.uid(), 'operations')` |
| `support_tickets_dept_isolated_update` | UPDATE | workspace_members ∧ `has_internal_department_access(auth.uid(), 'operations')` |
| `support_tickets_dept_isolated_delete` | DELETE | workspace_members ∧ `has_internal_department_access(auth.uid(), 'operations')` |

**Dropped policies (confirmed absent):**
- ~~"Users can view tickets in their workspace"~~ (SELECT — workspace-only)
- ~~"Users can create tickets in their workspace"~~ (INSERT — workspace-only)

### Runtime Test Plan

To validate with real JWTs (manual verification step):

| User Role | Table | Expected Result |
|-----------|-------|-----------------|
| HR user (no sales/ops dept access) | `SELECT * FROM deals` | 0 rows (RLS blocks) |
| HR user | `SELECT * FROM crm_contacts` | 0 rows (RLS blocks) |
| HR user | `SELECT * FROM support_tickets` | 0 rows (RLS blocks) |
| Sales user (`has_internal_department_access = 'sales'`) | `SELECT * FROM deals` | Returns rows (within workspace) |
| Sales user | `SELECT * FROM crm_contacts` | Returns rows (within workspace) |
| Ops user (`has_internal_department_access = 'operations'`) | `SELECT * FROM support_tickets` | Returns rows (within workspace) |
| Super-admin / Executive | All tables | Returns rows (within tenant scope) |

### Verdict: ✅ PASS

---

## Gate 4: Single Active Role DB Invariant

### Evidence

**Index exists:**

```sql
SELECT indexname, indexdef FROM pg_indexes 
WHERE tablename = 'user_roles' AND indexname = 'idx_user_roles_single_active_per_user';

-- Result:
-- indexname: idx_user_roles_single_active_per_user
-- indexdef: CREATE UNIQUE INDEX idx_user_roles_single_active_per_user 
--           ON public.user_roles USING btree (user_id) WHERE (is_active = true)
```

**Duplicate check:**

```sql
SELECT user_id, COUNT(*) FROM user_roles WHERE is_active = true GROUP BY user_id HAVING COUNT(*) > 1;

-- Result: 0 rows (no duplicates exist)
```

**Cleanup evidence:** User `f67541ad-a03d-44be-8382-16e151478ccb` previously had 2 active roles (`admin` granted 2025-08-10, `super_admin` granted 2025-08-24). The older `admin` row (id `89ebd1aa`) was deactivated. Only `super_admin` remains active.

**Constraint enforcement:** Any future `INSERT INTO user_roles (user_id, role, is_active) VALUES (existing_user_id, 'any_role', true)` will fail with a unique constraint violation.

### Verdict: ✅ PASS

---

## Gate 5: CI Guardrail Scope Extended

### Evidence

**File:** `scripts/ci/no-email-domain-access-guardrail.mjs`

**TARGET_PATHS now includes:**
```javascript
const TARGET_PATHS = [
  'src/components',
  'src/hooks',
  'src/pages',
  'src/modules',
  'src/lib',
  'src/layouts',   // ← ADDED (catches InternalLayout-type bypasses)
  'src/utils',     // ← ADDED (catches criticalResourcePreloader-type issues)
];
```

**Banned patterns scanned:**
- `internalDomains = [`
- `endsWith('workcentral.`
- `isWorkCentralStaff(`
- `isWorkCentralStaff =`
- `const isWorkCentralStaff:`
- `email.endsWith(…workcentral`
- `userEmail.endsWith(…workcentral`

Any reintroduction of email-domain access logic in `src/layouts/` or `src/utils/` will now fail CI.

### Verdict: ✅ PASS

---

## Summary

| Gate | Description | Verdict |
|------|-------------|---------|
| G1 | Email-domain bypass removed | ✅ PASS |
| G2 | localStorage role check removed | ✅ PASS |
| G3 | RLS department isolation restored | ✅ PASS |
| G4 | Single active role DB invariant | ✅ PASS |
| G5 | CI guardrail scope extended | ✅ PASS |

## Overall Verdict: **GO** 🚀

All 5 P0 security gates pass with evidence. The platform has moved from CONDITIONAL GO to GO for the Sprint 1 security scope.

### Remaining items (not in Sprint 1 scope)
- 202 pre-existing linter warnings (Security Definer Views, RLS-enabled-no-policy tables) — recommend Sprint 2
- Runtime JWT-based RLS test (manual step — test plan provided above in Gate 3)
- 8 `SECURITY DEFINER` functions missing fixed `search_path` — recommend Sprint 2
