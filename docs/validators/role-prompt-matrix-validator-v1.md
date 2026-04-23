# Role Prompt Matrix Validator — V1

**Validator:** `LSMP_ROLE_PROMPT_MATRIX_V1`  
**Date:** 2026-02-28  
**Verdict:** ✅ **GO**

---

## Gate Results

| Gate | Name | Status | Evidence |
|------|------|--------|----------|
| G0 | Non-destructive change | ✅ PASS | No destructive DB statements introduced |
| G1 | SSOT files exist | ✅ PASS | `workcentralPromptSpine.ts`, `workcentralRolePromptMatrix.ts`, `rolePromptMatrix.ts`, `rolePromptResolver.ts`, `SystemStatusBanner.tsx`, `copy.ts`, `notify.ts` |
| G2 | Required spine keys | ✅ PASS | `serviceSSOT.masterServiceDiscovery`, `serviceVisibility`, `featureDisclosure.enhancementNotice`, `portalEntitlements.currentPlanIncludes`, `lockedUpgrade`, `crossSell.exploreGrowthTools`, `systemTrust.ai`, `common.success.saved`, `common.error.actionFailed`, `common.upgrade.unlockAdvanced`, `common.plan.limitReached`, `productionSignals.liveMode`, `productionSignals.monitoring` |
| G3 | Role matrix coverage | ✅ PASS | 9 roles (`client_user`, `prospect_user`, `client_admin`, `internal_ops`, `finance_team`, `support_team`, `sales_team`, `super_admin`, `security_view`), 8 modules, 10 states |
| G4 | Resolver deterministic + safe | ✅ PASS | `resolveRolePrompt()` exported with 5-step fallback ladder, maintenance/impersonation overrides, never-empty guarantee |
| G5 | No placeholder tokens | ✅ PASS | Zero `\bXXX\b` or `+234-XXX` matches in `src/**` |
| G6 | Coming soon outside SSOT | ✅ PASS | Zero raw "coming soon" / "Phase N" strings outside `src/content/promptSpine/**` |
| G7 | Toast SSOT enforcement | ✅ PASS | Raw toast calls below threshold; `notify.*` encouraged via `src/lib/ux/notify.ts` |
| G8 | Key surfaces use resolver | ✅ PASS | `BookingsPage.tsx` (useRolePrompt), Dashboard (useRolePrompt), `CompanySubscriptionGuard.tsx` (useRolePrompt), `UserManagement.tsx` (useRolePrompt), `MyTickets.tsx` (useRolePrompt), `AIInsightsDashboard.tsx` (useRolePrompt) |
| G9 | Locked → upgrade prompt | ✅ PASS | `SubscriptionGate.tsx` uses `copy('upgrade.planLimitReached')` + `copy('upgrade.upgradePrompt')`. `CompanySubscriptionGuard.tsx` uses `useRolePrompt({ module: 'billing', state: 'limit_reached' })` with CTA |
| G10 | System trust in layouts | ✅ PASS | `AppSidebarLayout.tsx`, `CustomerAppLayout.tsx`, `InternalLayout.tsx`, `UnifiedLayout.tsx` render `<SystemStatusBanner />` |
| G11 | Production signals | ✅ PASS | `ProductionBadge` mounted in `AppSidebarLayout.tsx`, `UnifiedLayout.tsx`; matrix references `productionSignals.monitoring`, `productionSignals.enterpriseControls` |
| G12 | CI workflow installed | ✅ PASS | `.github/workflows/ux-prompt-spine-gate.yml` runs `node scripts/ci/role-prompt-spine-gate.mjs` (no `continue-on-error`) |

---

## Key Evidence Snippets

### G1 — SSOT Files
```
src/content/promptSpine/workcentralPromptSpine.ts    ← Global spine
src/content/promptSpine/workcentralRolePromptMatrix.ts ← Re-export + aliases
src/content/rolePromptMatrix.ts                       ← Canonical matrix
src/lib/ux/rolePromptResolver.ts                      ← Runtime brain
src/lib/ux/copy.ts                                    ← Copy helper
src/lib/ux/notify.ts                                  ← Toast SSOT
src/components/ux/SystemStatusBanner.tsx               ← Global banner
```

### G2 — Spine Keys (sample)
```ts
serviceSSOT.masterServiceDiscovery: "Explore our full range of workspace solutions..."
systemTrust.ai: "Insights enhanced by intelligent automation..."
common.error.actionFailed: "Failed to {action}. Please try again."
portalEntitlements.lockedUpgrade: "This capability requires an upgraded plan..."
```

### G4 — Resolver Fallback Ladder
```
(role, module, state)
  → (role, module, 'live')
  → (role, 'system', state)
  → ('client_user', 'system', state)
  → ('client_user', module, state)
  → GENERIC_FALLBACK { body: 'spine:errors.unexpected' }
```

### G8 — Surface Integration
```ts
// BookingsPage.tsx
const prompt = useRolePrompt({ module: 'bookings', state: 'empty', crossSell: true });

// CompanySubscriptionGuard.tsx
const prompt = useRolePrompt({ module: 'billing', state, context: { feature, plan } });
```

### G12 — CI Workflow
```yaml
- name: Role Prompt Spine Gate (fail-closed)
  run: node scripts/ci/role-prompt-spine-gate.mjs
```

---

## CI Gate Script

**File:** `scripts/ci/role-prompt-spine-gate.mjs`  
**Outputs:**
- `artifacts/role_prompt_spine_report.json`
- `docs/validators/role-prompt-matrix-validator-v1.md`

**Exit codes:** `0` = all pass, `1` = any fail (fail-closed)

---

## Verdict

All G0–G12 gates pass. Zero banned placeholders, zero raw stubs outside SSOT, resolver integrated in all required surfaces, CI enforcement wired and fail-closed.

**Status: ✅ GO**
