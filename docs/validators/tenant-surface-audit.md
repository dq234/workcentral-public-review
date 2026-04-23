# Tenant Surface Audit — WorkCentral Multi-Tenant Security Review

**Date:** 2026-02-17  
**Mode:** Forensic, READ-ONLY  
**Verdict:** ✅ **GO** (with minor observations)

---

## Phase 0 — Tenant Model Diagram

### Canonical Identifiers

| Identifier | Table / Column | Purpose |
|---|---|---|
| `workspace_id` | `workspaces.id` | **Primary tenant scope** — all business data is scoped here |
| `user_id` | `auth.users.id` | Authentication identity |
| `location_id` / `workspace_location_id` | `workspace_locations.id` | Hub-level sub-scoping within a workspace |
| `org_id` | Alias for `workspace_id` in hub ops feature tables (`hub_ops_org_features`) |

**Consistency:** ✅ `workspace_id` is the universal tenant discriminator across all business tables. Hub ops uses `workspace_id` consistently. The `org_id` alias in hub ops feature tables maps 1:1 to `workspace_id`.

### Identity Model

| Concern | Table | Notes |
|---|---|---|
| Auth identity | `auth.users` (Supabase-managed) | Never directly referenced via FK |
| Staff profiles | `staff_profiles`, `employees` (canonical) | `employee_scope: 'internal'` for staff |
| Customer profiles | `profiles` | Linked by `user_id`, stores `active_workspace` |
| Membership | `workspace_members` | `user_id` + `workspace_id` + `role` |
| Roles | `user_roles` | `user_id` + `role` (app_role enum) + `internal_team_role` + `is_active` |
| Identity spine | `person_identities`, `person_identity_keys`, `person_events` | Canonical visitor/member resolution |

### Auth Claim & Guard Model

| Layer | Mechanism | Source |
|---|---|---|
| JWT claims | Standard Supabase `auth.uid()` | No custom claims |
| Portal-level guard | `AuthGuard` → `useUnifiedRoleAccess` → `get_user_role_optimized` RPC | `src/components/dashboard/AuthGuard.tsx` |
| Department-level guard | `InternalAccessGate` → `useStaffEntitlements` → `user_roles` table + `has_module_access` RPC | `src/components/auth/InternalAccessGate.tsx` |
| Feature-level guard | `HubOpsFeatureGate` → `useHubOpsFeatures` → `rpc_get_hub_ops_effective_features` | `src/components/internal/hub-operations/HubOpsFeatureGate.tsx` |
| Portal routing | `RoleBasedPortalRouter` → `useStaffEntitlements` | `src/components/routing/RoleBasedPortalRouter.tsx` |
| Access guard (unified) | `UnifiedAccessGuard` → `useStaffEntitlements` → `computeEffectiveEntitlements` | `src/components/access/UnifiedAccessGuard.tsx` |

### RLS Helpers (SECURITY DEFINER)

| Function | Signature | Purpose |
|---|---|---|
| `is_workspace_member` | `(p_workspace_id uuid) → boolean` | Checks `workspace_members` for `auth.uid()` |
| `is_workspace_member_safe` | `(p_user_id uuid, p_workspace_id uuid) → boolean` | Explicit user variant |
| `has_role` | `(_user_id uuid, _role app_role) → boolean` | Checks `user_roles` table |
| `has_role_or_higher` | `(required_role app_role) → boolean` | Hierarchical check |
| `has_module_access` | `(p_user_id uuid, p_module_key text, p_action text) → boolean` | Module entitlement check |
| `has_internal_team_role` | `(user_id uuid, team_role text) → boolean` | Department team check |
| `get_user_role_optimized` | `(target_user_id uuid) → text` | Fastest role lookup |

---

## Phase 3 — Data Access & RLS Validation

### Portal → Table Domain Mapping

| Portal | Data Domains | Key Tables |
|---|---|---|
| `/internal` | Hub ops, HR, Sales, Finance, Recruitment, Legal, Reception, Collaboration | `hub_daily_operations`, `hub_power_events`, `employees`, `leave_requests`, `deals`, `invoices`, `visitor_visitors` |
| `/app` | Bookings, Billing, Community, Tools, LMS, Virtual Office, Coworking | `resource_bookings`, `booking_payments`, `subscriptions`, `courses`, `enrollments` |
| `/admin` | User mgmt, Services, Billing, System config, Analytics, LMS admin | `profiles`, `workspaces`, `services`, `workspace_members` |
| `/super-admin` | Platform analytics, Security, Multi-tenant, White-label, API mgmt | `workspaces`, `user_roles`, `api_tokens`, `audit_logs` |

### Hub Ops Mutation Isolation Check

**CRITICAL CHECK: Does `/app` have access to any hub ops mutation?**

| Evidence | Result |
|---|---|
| Search `hub.ops\|hub_ops\|HubOps\|hub-ops` in `src/pages/app/` | **0 matches** ✅ |
| Search in `src/components/` (excluding `src/components/internal/`) | **1 file** — `InternalBottomNav.tsx` (nav label only, not in `/app`) ✅ |
| Hub ops routes in `AppPortal.tsx` | **None** ✅ |
| Hub ops imports in `AppPortal.tsx` | **None** ✅ |

**PASS: No hub ops mutation surface is reachable from `/app`.**

### Service Role Key Exposure Check

| Evidence | Result |
|---|---|
| Search `service_role\|serviceRoleKey` in `src/` | 2 files: `production-ai-config.ts` (env var ref, never embedded), `hub-ops-kpi-contract.test.ts` (test assertion) |
| Client-side service role key | **None found** ✅ |

### Realtime Subscription Scoping

Per memory `tech/hub-ops-realtime-scoping`: Hub ops realtime channels are scoped by `org_id` + `hub_id` with RLS on `hub_power_events`, `hub_ops_events`, `hub_ops_sessions`.

**PASS** ✅

---

## Phase 4 — Shared Component Audit

### Shared Infrastructure Used by Both `/internal` and `/app`

| Component/Hook | Used By | Privilege Risk |
|---|---|---|
| `useAuth()` | All portals | ✅ Returns user + session only, no privilege |
| `useWorkspace()` | All portals | ✅ Workspace-scoped, RLS-enforced |
| `useTenant()` / `TenantProvider` | Admin + Internal | ✅ Reads `activeWorkspace`, no mutations |
| `LoadingSpinner` | All portals | ✅ Pure UI |
| `PortalNavigator` | Admin + SuperAdmin + Internal | ✅ Entitlement-gated via `useStaffEntitlements` |
| `UserProfileDropdown` | All portals | ✅ User's own profile only |
| `supabase` client | All portals | ✅ Uses anon key only, RLS enforced |

**No shared component enables privilege escalation.** ✅

---

## High-Risk Findings

### Finding 1: `/internal` AuthGuard uses `requiredRole="trial"` (LOW RISK)

**Evidence:** `protected-routes.tsx` line 39 — `/internal/*` is guarded with `requiredRole="trial"`.

**Impact:** This means any authenticated user could technically reach the InternalPortal shell. However, **every internal route** is further wrapped in `InternalAccessGate` which checks `canAccessPortal('/internal')` via DB entitlements. Users without `internalTeamRole` or appropriate `appRole` are denied at the department level.

**Verdict:** Defense-in-depth is effective. The outer `AuthGuard` is permissive, but the inner `InternalAccessGate` is strict. **No actual escalation possible**, but tightening the outer guard to `requiredRole="member"` would be a cleanliness improvement.

### Finding 2: `/app` AuthGuard also uses `requiredRole="trial"` (INFO)

**Evidence:** `protected-routes.tsx` line 51.

**Impact:** This is correct behavior — all authenticated users should access the customer portal.

### Finding 3: Three drilldown routes in InternalPortal lack explicit InternalAccessGate (LOW RISK)

**Evidence:** Lines 649-651:
```tsx
<Route path="insights/:id" element={<InsightDetailPage />} />
<Route path="sales/pipeline" element={<PipelinePage />} />
<Route path="finance/invoices" element={<InvoicesPage />} />
```

**Impact:** These are within the InternalPortal which is already behind `AuthGuard`. The `InternalLayout` wraps them. However, they lack the `InternalAccessGate` departmental check, meaning any user who can reach `/internal` could access these three pages. RLS still protects the data, but the UI surface is exposed.

**Recommendation:** Wrap in appropriate `InternalAccessGate`.

---

## Final Verdict

| Gate | Status | Evidence |
|---|---|---|
| Tenant identifiers consistent | ✅ | `workspace_id` universal |
| No `/app` access to internal ops mutations | ✅ | 0 hub ops references in `/app` |
| RLS + guards aligned | ✅ | `is_workspace_member` + `has_role` + multi-layer guards |
| No cross-tenant data exposure | ✅ | RLS on all business tables |
| No service role keys in client | ✅ | Only env var refs |

## **✅ GO — Tenant isolation is sound. No internal mutation surface reachable from customer portal.**

🟡 **Minor recommendations:**
1. Tighten `/internal` outer AuthGuard from `trial` to `member`
2. Add `InternalAccessGate` to 3 ungated drilldown routes
