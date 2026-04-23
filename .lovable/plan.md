

## Diagnosis: Internal Portal Crash (`/internal`)

**Root cause**: React Rules of Hooks violation in `src/layouts/InternalLayout.tsx`.

The `useEffect` (line 54) is called **after** an early return (line 35). When `entitlementsLoading` is `true`, the component returns early — skipping the `useEffect`. On the next render when loading finishes, React sees an extra hook and crashes.

This was introduced in the last diff when the loading guard was added above the `useEffect`.

```text
Line 35:  if (entitlementsLoading) return <Loading />   ← early return
Line 47:  const roles = ...                              ← variable assignment
Line 54:  useEffect(...)                                 ← HOOK AFTER EARLY RETURN = CRASH
```

## Fix

**File**: `src/layouts/InternalLayout.tsx`

Move the `useEffect` (lines 53-62) **above** the early return (before line 35). The `useEffect` doesn't depend on `roles` or any post-guard logic, so it can safely run unconditionally at the top of the component alongside the other hooks.

Resulting order:
1. `useOptimizedAuth()` — hook
2. `useNotifications()` — hook
3. `useStaffEntitlements()` — hook
4. `useEffect(...)` — hook (moved up)
5. `if (entitlementsLoading) return ...` — early return (safe, all hooks above)
6. `roles` derivation + `return <UnifiedLayout>...`

**No other files changed. No feature regression.**

