# WC Service Visibility Validator V2

**Codename:** `WC_SERVICE_VISIBILITY_VALIDATOR_V2`

## Purpose

Fail-closed CI validator proving service visibility consistency across the entire Workcentral platform.

## Gates

| Gate | Description |
|------|-------------|
| G0 | Canonical SERVICE_REGISTRY exists with `getActiveServices()` |
| G1 | Registry keys, labels, portalRoutes, adminRoutes are unique |
| G2 | Customer portal uses registry/resolver, not hardcoded arrays |
| G3 | No duplicate customer-visible service rendering |
| G4 | Every live service has entitlement compatibility |
| G5 | Booking/payment → entitlement → finance propagation chain exists |
| G6 | Customer portal distinguishes active/loading/error/locked states |
| G7 | Internal/admin/ops surfaces use entitlement-driven logic |
| G8 | Finance surfaces consume canonical invoice adapter |
| G9 | All three layouts (App, Admin, Internal) mount realtime sync |
| G10 | No two active services share the same portalRoute |
| G11 | `business-tools` appears once at top-level; child tools don't duplicate |
| G12 | UAT coverage docs exist |
| **G13** | **Tool permissions and service visibility use the same entitlement source** |

## G13 — Tool Permissions Entitlement Source Unified

### Rule

`useToolPermissions()` MUST consume `useEffectiveEntitlements()` as its primary source of truth. This ensures that tool access decisions and customer-facing service state resolve from the same entitlement model (`v_unified_service_entitlements`).

### Pass Conditions

- `useToolPermissions` imports and calls `useEffectiveEntitlements()`
- `useToolPermissions` uses `toolEntitlementMap` to resolve tool → service mapping
- `toolEntitlementMap.ts` exists and exports `TOOL_ENTITLEMENT_MAP`
- If `useSubscription()` is still present, it is clearly marked as a **legacy fallback** that does **not** override entitlement truth
- Return shape includes all normalized states: `active`, `pending`, `locked`, `inactive`

### Fail Conditions

- `useToolPermissions` imports only `useSubscription()` without `useEffectiveEntitlements()`
- No `toolEntitlementMap.ts` exists
- Subscription fallback overrides explicit entitlement locked/inactive state
- Missing normalized status values in return type

### Architecture

```
v_unified_service_entitlements (DB view)
    ↓
useEffectiveEntitlements() (hook)
    ↓
useToolPermissions(toolId) ← resolveEntitlementKey(toolId) from toolEntitlementMap
    ↓
ToolAccessControl (guard component)
    ↓
Tool UI (children)

Legacy fallback:
useSubscription() → only if entitlement spine has no records + clearly non-overriding
```

## Source Files Inspected

- `src/lib/services/serviceRegistry.ts` — SSOT
- `src/lib/services/toolEntitlementMap.ts` — tool → service mapping
- `src/lib/entitlements/useEffectiveEntitlements.ts` — entitlement hook
- `src/pages/app/tools/hooks/useToolPermissions.ts` — tool permissions (unified)
- `src/pages/app/tools/components/ToolAccessControl.tsx` — tool guard
- `src/pages/app/tools/ToolsLayout.tsx` — tools landing
- `src/components/entitlements/EntitlementsPanel.tsx` — customer entitlements
- `src/services/canonicalInvoiceAdapter.ts` — billing SSOT
- `src/hooks/useCrossPortalSync.ts` — realtime sync hook
- `src/components/providers/CrossPortalSyncProvider.tsx` — sync provider
- `src/components/layout/AppLayout.tsx` — client layout
- `src/components/layout/AdminLayout.tsx` — admin layout
- `src/components/layout/InternalLayout.tsx` — internal layout

## Running

```bash
node scripts/ci/service-visibility-validator.mjs
```

## Report Output

Written to `artifacts/service_visibility_report.json`.
