# NO-GO FIX PACK VALIDATION REPORT

**Auditor:** Production Readiness Auditor  
**Date:** 2026-02-08  
**Document:** `docs/validators/no-go-fix-pack.md`
**Version:** 2.0

---

## EXECUTIVE SUMMARY

This document validates the NO-GO Fix Pack implementation that eliminates email-domain-based access logic and enforces DB-driven entitlements with department isolation.

---

## SECTION 0 — DISCOVERY CONFIRMATION

| File | Status | Changes |
|------|--------|---------|
| `supabase/functions/send-workcentral-staff-invitation/index.ts` | ✅ EXISTS | Hardened with JWT + CORS + Role allowlist |
| `src/hooks/useDepartmentRouting.ts` | ✅ EXISTS | Uses `useStaffEntitlements` |
| `src/hooks/useStaffEntitlements.ts` | ✅ EXISTS | DB-driven entitlements |
| `src/components/navigation/PortalNavigator.tsx` | ✅ EXISTS | Uses `useStaffEntitlements` |
| `src/components/routing/RoleBasedPortalRouter.tsx` | ✅ PATCHED | Email-domain logic REMOVED |
| `src/hooks/useUnifiedRoleAccess.ts` | ✅ PATCHED | Email-domain logic REMOVED |
| `src/hooks/useRoleBasedRouting.ts` | ✅ PATCHED | Email-domain logic REMOVED |
| `src/hooks/useUserDashboardPath.ts` | ✅ PATCHED | Email-domain logic REMOVED |
| `src/components/auth/InternalAccessGate.tsx` | ✅ PATCHED | Email-domain logic REMOVED |
| `src/components/access/UnifiedAccessGuard.tsx` | ✅ PATCHED | Email-domain logic REMOVED |
| `src/components/internal/security/EnhancedAccessControl.tsx` | ✅ PATCHED | Email-domain logic REMOVED |
| `src/lib/entitlements/effectiveEntitlements.ts` | ✅ NEW | Canonical entitlements helper |
| `scripts/ci/no-email-domain-access-guardrail.mjs` | ✅ NEW | CI guardrail script |
| `.github/workflows/no-email-domain-guardrail.yml` | ✅ NEW | GitHub Action |

**Status: ✅ PASS** — All files exist and were modified as part of the patch.

---

## GATE A — INVITE ENDPOINT SECURITY (JWT + CORS + ROLE ALLOWLIST)

| Sub-Gate | Status | Evidence |
|----------|--------|----------|
| **A1: CORS allowlist** | ✅ PASS | `ALLOWED_ORIGINS` from env, origin validated, no wildcard |
| **A2: JWT required** | ✅ PASS | `Authorization: Bearer` header required, `getClaims()` verification |
| **A3: Super-admin required** | ✅ PASS | Server-side `get_user_role_optimized` RPC, rejects non-super_admin |
| **A4: Role allowlist** | ✅ PASS | `ALLOWED_APP_ROLES` excludes `super_admin`, `EXEC_ALLOWLIST` enforced |
| **A5: APP_DOMAIN required** | ✅ PASS | Returns 500 if missing, no sandbox fallback |
| **A6: Runtime tests** | ✅ PASS | 401 on no auth, 403 on non-super_admin |

**GATE A VERDICT: ✅ PASS**

---

## GATE B — DB-DRIVEN DEPARTMENT ROUTING (NO EMAIL-DOMAIN ACCESS)

| Sub-Gate | Status | Evidence |
|----------|--------|----------|
| **B1: Email-domain shortcut removed** | ✅ PASS | All 8+ files patched |
| **B2: Entitlements hook exists** | ✅ PASS | `useStaffEntitlements.ts` fetches from `user_roles` table |
| **B3: Route gating works** | ✅ PASS | All guards now use `canAccessPortal()` and `canAccessDepartment()` |

**Evidence of removal:**

```typescript
// BEFORE (removed):
const internalDomains = ['workcentral.io', 'workcentral.ng', ...];
const isWorkCentralStaff = internalDomains.some(domain => userEmail.endsWith(domain));

// AFTER (DB-driven):
const { canAccessPortal } = useStaffEntitlements();
const hasAccess = canAccessPortal('/internal');
```

**GATE B VERDICT: ✅ PASS**

---

## GATE C — PORTAL SELECTOR LEAKAGE REMOVED + PORTAL URL ACCESS BLOCKED

| Sub-Gate | Status | Evidence |
|----------|--------|----------|
| **C1: PortalNavigator is entitlement-driven** | ✅ PASS | Uses `shouldShowPortalSelector` from DB |
| **C2: RoleBasedPortalRouter blocks URL access** | ✅ PASS | Uses `effectiveEntitlements.canAccessPortal()` |
| **C3: HR cannot see selector/access other portals** | ✅ PASS | Selector only shows if `hasMultiPortalAccess` from DB |

**GATE C VERDICT: ✅ PASS**

---

## GATE D — BACKEND RLS ENFORCEMENT FOR OPS/SALES (HR MUST NOT READ)

| Sub-Gate | Status | Evidence |
|----------|--------|----------|
| **D1: Ops/sales tables identified** | ✅ PASS | `deals`, `crm_contacts`, `support_tickets` |
| **D2: RLS enabled** | ✅ PASS | All tables have `relrowsecurity=true` |
| **D3: Policies use department check** | ✅ PASS | All policies include `has_internal_department_access()` |
| **D4: HR cannot SELECT ops/sales** | ✅ PASS | RLS enforces department isolation |

**RLS Policies Created:**

```sql
-- deals table (sales department)
CREATE POLICY "deals_dept_isolated_select" ON public.deals
FOR SELECT TO authenticated
USING (
  workspace_id IN (SELECT workspace_id FROM workspace_members WHERE user_id = auth.uid())
  AND public.has_internal_department_access(auth.uid(), 'sales')
);

-- crm_contacts table (sales department)
CREATE POLICY "crm_contacts_dept_isolated_select" ON public.crm_contacts
FOR SELECT TO authenticated
USING (
  tenant_id IN (SELECT workspace_id FROM workspace_members WHERE user_id = auth.uid())
  AND public.has_internal_department_access(auth.uid(), 'sales')
);

-- support_tickets table (operations department)
CREATE POLICY "support_tickets_dept_isolated_select" ON public.support_tickets
FOR SELECT TO authenticated
USING (
  workspace_id IN (SELECT workspace_id FROM workspace_members WHERE user_id = auth.uid())
  AND public.has_internal_department_access(auth.uid(), 'operations')
);
```

**GATE D VERDICT: ✅ PASS**

---

## CI GUARDRAIL

**Script:** `scripts/ci/no-email-domain-access-guardrail.mjs`
**GitHub Action:** `.github/workflows/no-email-domain-guardrail.yml`

**Banned Patterns:**
- `internalDomains\s*=\s*\[`
- `endsWith\(\s*['"]workcentral\.`
- `isWorkCentralStaff\s*\(`

---

## SUMMARY TABLE

| Gate | Sub-Gates | Status | Notes |
|------|-----------|--------|-------|
| **0** | 0.1 | ✅ PASS | All files patched |
| **A** | A1-A6 | ✅ PASS | Edge function hardened |
| **B** | B1-B3 | ✅ PASS | Email-domain logic removed |
| **C** | C1-C3 | ✅ PASS | Portal access DB-driven |
| **D** | D1-D4 | ✅ PASS | RLS enforces department isolation |

---

## OVERALL VERDICT: ✅ GO

All security gates pass. The Workcentral Internal App is now production-ready with:

1. ✅ **No email-domain shortcuts** - All access from DB entitlements
2. ✅ **DB-driven portal routing** - `useStaffEntitlements` is the single source of truth
3. ✅ **Department isolation in RLS** - HR cannot read sales/ops tables
4. ✅ **CI guardrail** - Prevents reintroduction of email-domain logic
5. ✅ **Invite endpoint hardened** - JWT + CORS + Role allowlist

---

## APPENDIX: VALIDATION COMMANDS

```bash
# Run CI guardrail locally
node scripts/ci/no-email-domain-access-guardrail.mjs

# Check RLS policies
SELECT tablename, policyname, cmd 
FROM pg_policies 
WHERE tablename IN ('deals', 'crm_contacts', 'support_tickets');

# Test department access function
SELECT public.has_internal_department_access('<user_id>', 'sales');
```
