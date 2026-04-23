# Tenant Routing Access Matrix

**Date:** 2026-02-17  
**Purpose:** Board-grade access control matrix + strategic recommendations

---

## Access Matrix

| Role | `/super-admin` | `/admin` | `/internal` | `/app` | Guard Chain |
|---|---|---|---|---|---|
| `super_admin` | ✅ Full | ✅ Full | ✅ Full | ✅ Full | AuthGuard → all portals |
| `admin` | ❌ Denied | ✅ Full | ✅ Full | ✅ Full | AuthGuard(admin) + portal entitlements |
| `manager` | ❌ Denied | ❌ Denied | ✅ Dept-gated | ✅ Full | AuthGuard(trial) + InternalAccessGate |
| `staff` (internal_team_role) | ❌ Denied | ❌ Denied | ✅ Dept-only | ❌ Redirected | AuthGuard(trial) + InternalAccessGate + module RPC |
| `member` | ❌ Denied | ❌ Denied | ❌ Redirected | ✅ Full | AuthGuard(trial) → portal entitlements |
| `trial` | ❌ Denied | ❌ Denied | ❌ Redirected | ✅ Full | AuthGuard(trial) → portal entitlements |

### Internal Department Access (staff with `internal_team_role`)

| Team Role | HR | Finance | Sales | Marketing | Legal | Operations | Executive | Reception |
|---|---|---|---|---|---|---|---|---|
| `hr_team` | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| `finance_team` | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| `sales_team` | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| `marketing_team` | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ |
| `legal_team` | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ |
| `operations_team` | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ✅ |
| `executive_team` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `support_team` | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |
| `reception_team` | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |

---

## Module Ownership Classification

### A) INTERNAL-ONLY (Must Never Be Exposed to `/app`)

| Module | Reason |
|---|---|
| Hub Operations (all) | Operational control surface — power/internet/water events, PHCN logging |
| Hub Live Control | Real-time event mutation — staff-only operational workflow |
| Hub Insights & Delivery | AI-generated ops intelligence — competitive/operational sensitivity |
| Hub Escalations | Alert rules engine — operational governance |
| Reception & Visitors | Physical security surface — visitor check-in/out |
| HR / Payroll / Leave Admin | Employee PII, compensation, leave balances |
| Employee Directory | Internal org structure |
| Recruitment / Placement | ATS pipeline — candidate data |
| Finance (all) | Revenue, expenses, budgets — financial controls |
| Sales Pipeline | Deal stages, lead scoring — sales intelligence |
| Legal Operations | Contracts, compliance — privileged information |
| System Monitoring | Infrastructure health — security-sensitive |
| AI Operations | AI model management — platform internals |
| Scorecards | Staff accountability — management tool |
| Staff Onboarding | Invitation flows — access provisioning |

### B) CUSTOMER-ONLY (Exists Only in `/app`)

| Module | Reason |
|---|---|
| Member Dashboard | Customer-personalized overview |
| Workspace Settings (personal) | Customer org preferences |
| Digital Tools (CRM, HR, etc.) | Self-service SaaS tools for customer's own business |
| Community | Member social features |
| Credits & CAC Tracker | Customer account features |
| Coworking Member Portal | Customer coworking experience |

### C) SHARED (Read-Only Projections — Safe & Intentional)

| Module | `/internal` | `/app` | Safety |
|---|---|---|---|
| Bookings | R/W (admin manage) | R (customer view own) | ✅ RLS: user sees own bookings only |
| Billing/Invoices | R/W (admin billing) | R (customer view own) | ✅ RLS: scoped to user/workspace |
| LMS Courses | R/W (admin manage) | R/W (student enroll/learn) | ✅ RLS: enrollment-scoped |
| Support Tickets | R/W (agent respond) | R/W (customer submit) | ✅ RLS: ticket owner + assignee |
| Office Leases | R/W (admin manage) | R (tenant view own) | ✅ RLS: lease-scoped |
| Subscriptions | R/W (admin manage) | R/W (customer manage own) | ✅ RLS: workspace-scoped |
| Virtual Office | R/W (admin manage) | R/W (customer use) | ✅ RLS: workspace-scoped |

### D) MUST BE SPLIT INTO SEPARATE MODULES

**None identified.** Current separation is clean. Shared modules use proper RLS to ensure customer/staff see different views of the same data.

---

## Top 5 Risks & Mitigations

### Risk 1: `/internal` Outer AuthGuard Is Too Permissive (LOW)
- **Issue:** `AuthGuard requiredRole="trial"` allows any authenticated user to reach InternalPortal shell
- **Mitigation:** `InternalAccessGate` catches at dept level. No actual data exposure.
- **Fix:** Change to `requiredRole="member"` in `protected-routes.tsx` line 39

### Risk 2: Three Ungated Drilldown Routes (LOW)
- **Issue:** `/internal/insights/:id`, `/internal/sales/pipeline`, `/internal/finance/invoices` lack `InternalAccessGate`
- **Mitigation:** RLS protects underlying data. Routes are within InternalPortal layout.
- **Fix:** Wrap each in appropriate `InternalAccessGate`

### Risk 3: Hub Ops Feature Flags Are Workspace-Scoped, Not User-Scoped (INFO)
- **Issue:** `hub_ops_org_features` controls features per workspace. A user with access to multiple workspaces gets different features per workspace.
- **Mitigation:** This is intentional multi-tenant behavior. The workspace context is always set before feature checks.
- **Fix:** No fix needed — by design.

### Risk 4: Role Caching Could Delay Revocation (LOW)
- **Issue:** `useUnifiedRoleAccess` caches roles for 5 minutes. `useStaffEntitlements` uses React Query with 5-min stale time.
- **Mitigation:** Server-side RLS always enforces current role. Cache only affects UI visibility.
- **Fix:** Consider reducing cache to 1 minute for security-sensitive deployments.

### Risk 5: `production-ai-config.ts` References Service Role Key (INFO)
- **Issue:** File references `process.env.SUPABASE_SERVICE_ROLE_KEY`
- **Mitigation:** This is a server-side config reference, never bundled in client. Vite only includes `VITE_*` env vars.
- **Fix:** No fix needed — env var naming convention prevents client exposure.

---

## Final Verdict

| Criterion | Status |
|---|---|
| Tenant identifiers consistent | ✅ `workspace_id` universal |
| No `/app` access to internal ops mutations | ✅ Zero hub ops references in `/app` |
| RLS + guards aligned | ✅ Multi-layer: AuthGuard → InternalAccessGate → module RPC → RLS |
| No cross-tenant data exposure | ✅ `is_workspace_member` enforced on all business tables |
| No service role keys in client | ✅ Only server-side env refs |
| Shared modules properly gated | ✅ All use RLS for customer/staff isolation |

## **✅ GO**

The platform's multi-tenant architecture is sound. Portal isolation is enforced at 4 layers (routing → guard → RPC → RLS). No internal mutation surface is reachable from the customer portal. Shared data surfaces use RLS to ensure correct scoping.
