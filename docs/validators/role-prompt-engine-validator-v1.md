# WC_ROLE_PROMPT_ENGINE_VALIDATOR_V1

**Date:** 2026-02-28
**Verdict:** ✅ GO

---

## Gate Results

| Gate | Description | Status | Evidence |
|------|-------------|--------|----------|
| G0.1 | Role Prompt Matrix SSOT exists | ✅ PASS | `src/content/rolePromptMatrix.ts` — exports `rolePromptMatrix`, 9 roles, 8 modules, 10 states |
| G0.2 | Resolver brain exists | ✅ PASS | `src/lib/ux/rolePromptResolver.ts` — 5-step fallback, impersonation + maintenance overrides |
| G0.3 | Global Banner exists | ✅ PASS | `src/components/ux/SystemStatusBanner.tsx` — calls resolver with `module: "system"` |
| G1.1 | Banner mounted across layouts | ✅ PASS | AppSidebarLayout, CustomerAppLayout, InternalLayout, UnifiedLayout |
| G1.2 | Resolver used in 7 target modules | ✅ PASS | See module evidence below |
| G2.1 | Monetization awareness | ✅ PASS | locked/limit_reached → upgrade CTA to `/app/subscription` |
| G2.2 | Governance injection | ✅ PASS | super_admin/client_admin → `adminImpact.liveOrgDataWarning` |
| G2.3 | Impersonation disclosed | ✅ PASS | state=impersonation → disclosure banner with IMPERSONATION badge |
| G3.1 | CI gate script exists | ✅ PASS | `scripts/ci/role-prompt-engine-gate.mjs` — fail-closed, `process.exit(1)` |
| G3.2 | CI workflow wired | ✅ PASS | `.github/workflows/ci-cd.yml` — `Role Prompt Engine Gate` step, no `continue-on-error` |

---

## Module Integration Evidence

### Dashboard (MemberDashboard.tsx)
```tsx
const dashboardPrompt = useRolePrompt({
  module: 'dashboard',
  state: hasActivity ? 'live' : 'empty',
  crossSell: !hasActivity,
});
```

### Bookings (BookingsPage.tsx)
```tsx
const prompt = useRolePrompt({
  module: 'bookings',
  state: type === 'upcoming' ? 'empty' : 'live',
  crossSell: type === 'upcoming',
});
```

### Billing (CompanySubscriptionGuard.tsx)
```tsx
const prompt = useRolePrompt({
  module: 'billing', state, context: { feature: serviceType, plan }
});
// locked/limit_reached → upgrade CTA
```

### Reports (AdminAnalytics.tsx)
```tsx
const reportsPrompt = useRolePrompt({
  module: 'reports', state: analytics ? 'live' : 'empty'
});
```

### Admin Users (UserManagement.tsx)
```tsx
const adminUsersPrompt = useRolePrompt({ module: 'admin_users', state: 'live' });
```

### Tickets (MyTickets.tsx)
```tsx
const prompt = useRolePrompt({ module: 'tickets', state: 'empty', crossSell: true });
```

### AI Widgets (AIInsightsDashboard.tsx)
```tsx
const aiPrompt = useRolePrompt({ module: 'ai_widgets', state: 'live' });
// Renders AI-POWERED badge
```

---

## CI Gate Evidence

**Script:** `scripts/ci/role-prompt-engine-gate.mjs`

Checks enforced:
- Required files exist (matrix, resolver, banner)
- Matrix contains all 7 required roles, 8 modules, 10 states
- Resolver contains maintenance/impersonation/fallback behavior
- Banner calls resolver
- Banner mounted in ≥2 layout shells
- `BookingsPage.tsx` uses resolver (hard gate)
- 6 heuristic targets verified (dashboard, billing, reports, admin users, tickets, AI widgets)

**Workflow:** `.github/workflows/ci-cd.yml`
```yaml
- name: Role Prompt Engine Gate (SSOT matrix, resolver, banner mounts)
  run: node scripts/ci/role-prompt-engine-gate.mjs
```
No `continue-on-error`. Fail-closed.

---

## Resolver Fallback Ladder

1. `(role, module, state)` — exact match
2. `(role, module, 'live')` — module default
3. `(role, 'system', state)` — role system
4. `('client_user', 'system', state)` — global system
5. Generic safe fallback from Prompt Spine

### Priority Overrides
- **Impersonation** (highest): Always shows disclosure regardless of module
- **Maintenance**: System prompt overrides all modules

### Cross-sell Injection
`maybeInjectCrossSell()` on `success`/`empty` states only. Skips `error`/`maintenance`/`warning`.
