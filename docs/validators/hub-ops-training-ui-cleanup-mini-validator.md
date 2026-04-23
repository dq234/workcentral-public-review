# Hub Ops Training/UI Cleanup — Mini Validator

**Date:** 2026-02-16
**Scope:** 3 remediation actions from hub-ops-reception-visitors-investigation.md

---

## Discovery Findings

| Item | Table / Component | File Path |
|------|-------------------|-----------|
| Internet providers | `hub_internet_providers` (hub_id, workspace_id, provider_name) | `src/hooks/internal/useHubOpsSessions.ts` |
| Provider UI | `InternetControlPanel` | `src/components/internal/hub-operations/InternetControlPanel.tsx` |
| Legacy DailyLogForm | `DailyLogForm` component | `src/components/internal/hub-operations/DailyLogForm.tsx` |
| DailyLogForm render site | Insights page, "daily-summary" tab | `src/pages/internal/operations/HubOperationsInsightsPage.tsx:291-337` |
| Workspace gate | `HubOperationsShell` wraps all hub-ops routes | `src/components/internal/hub-operations/HubOperationsShell.tsx` |
| Workspace source | `useWorkspace().activeWorkspace` | `src/hooks/useWorkspace.ts` |

---

## Gate Results

### G0 — No SSOT Regression ✅ PASS

No writes added to `hub_ops_sessions`, `hub_ops_events`, or `hub_power_events`.

**Evidence:**
- Migration only touches `hub_internet_providers` (INSERT seed data)
- UI changes are display-only (hide form, add gate)
- `rg 'INSERT.*hub_ops_sessions|INSERT.*hub_ops_events|INSERT.*hub_power_events' src/` — no new matches

### G1 — Providers Seeded ✅ PASS

All 8 standard providers seeded for every active hub via idempotent migration.

**Evidence:**
```sql
SELECT hub_id, provider_name, is_active
FROM hub_internet_providers
WHERE hub_id = '550e8400-e29b-41d4-a716-446655440003'
ORDER BY provider_name;
-- Returns: AIRTEL 4G, AIRTEL 5G, FOB, IKONNECT, MTN 5G, MTN FIBRE, SPECTRANET, STARLINK
-- All is_active = true
```

**Unique constraint:** `idx_hub_internet_providers_hub_name_unique ON (hub_id, lower(provider_name))`
- Re-running migration produces no duplicates (ON CONFLICT DO NOTHING)

### G2 — Legacy DailyLogForm Hidden From Staff ✅ PASS

**Changes:**
- `HubOperationsInsightsPage.tsx`: "Daily Summary" tab and its content wrapped in `{isAdmin && (...)}` conditional
- Non-admin staff cannot see the tab at all
- Admin-only view is marked as "Legacy" with destructive alert banner
- Form always renders with `readOnly={true}` even for admins

**Evidence:**
- File: `src/pages/internal/operations/HubOperationsInsightsPage.tsx`
- Line: `{isAdmin && (<TabsTrigger value="daily-summary"...`
- `isAdmin` derived from `useStaffEntitlements()` — DB-backed roles only

### G3 — Workspace Gate Enforced ✅ PASS

**Changes:**
- `HubOperationsShell.tsx`: Added `WorkspaceAssignmentGate` component
- `HubOperationsShellInner` checks `activeWorkspace?.id` before rendering any hub ops content
- If missing: shows clear remediation screen with "Request Assignment" email CTA
- Fail-closed: no hub ops pages accessible without workspace assignment

**Evidence:**
- File: `src/components/internal/hub-operations/HubOperationsShell.tsx`
- Gate check: `if (!activeWorkspace?.id) return <WorkspaceAssignmentGate />`
- All hub-ops routes flow through `HubOperationsShell` (confirmed in `InternalPortal.tsx:152-240`)

---

## Final Verdict

| Gate | Status |
|------|--------|
| G0 No SSOT Regression | ✅ PASS |
| G1 Providers Seeded | ✅ PASS |
| G2 Legacy Form Hidden | ✅ PASS |
| G3 Workspace Gate | ✅ PASS |

**Overall: ✅ GO — All 4 gates PASS**
