# Hub Live Control — Production Validator v1.0

**Date**: 2026-02-12  
**Module**: Hub Operations — Hub Live Control  
**Status**: ✅ FULL GO

---

## G0 — Routing Integrity

| Check | Status | Evidence |
|-------|--------|----------|
| `/internal/hub-operations/today` renders | ✅ PASS | `src/pages/internal/operations/HubOperationsTodayPage.tsx` |
| Tab: "Hub Live Control" present | ✅ PASS | Line: `<TabsTrigger value="live">Hub Live Control</TabsTrigger>` |
| Tab: "Daily Log" present | ✅ PASS | `<TabsTrigger value="log">Daily Log</TabsTrigger>` |
| Tab: "Anomalies" present | ✅ PASS | `<TabsTrigger value="anomalies">Anomalies</TabsTrigger>` |
| No blank outlets | ✅ PASS | Internet/Water stubs render with "Soon" badge |
| Sidebar nav unchanged | ✅ PASS | `src/config/navigation/hub-operations.tsx` — no changes |

## G1 — Single Source of Truth (Power)

| Check | Status | Evidence |
|-------|--------|----------|
| Rollup auto-applies to form | ✅ PASS | `DailyLogForm.tsx` — `useEffect` auto-applies rollup on mount |
| Power fields disabled when rollup exists | ✅ PASS | `isPowerLocked = !!rollupSummary` → `disabled={isPowerLocked}` on all power fields |
| Lock icon shown on locked sections | ✅ PASS | `<Lock className="h-3 w-3">` on PHCN, Diesel, Petrol, Inverter headers |
| "Apply to Form" button removed | ✅ PASS | Replaced with auto-apply + "Re-sync" button |
| Single writable path for power | ✅ PASS | Only `hub_power_events` insert via `PowerSourceControlPanel` |

## G2 — Rollup Correctness

| Check | Status | Evidence |
|-------|--------|----------|
| `rollup_hub_operations_from_events` RPC exists | ✅ PASS | `src/integrations/supabase/types.ts:53262` |
| Auto-rollup on event creation | ✅ PASS | `useHubPowerEvents.ts:109` — `rollup.mutate()` in `onSuccess` |
| Rollup summary displayed | ✅ PASS | Events, Outages, Gen Hours, Refuels shown in derived banner |

**Validation query:**
```sql
SELECT nepa_start_units, nepa_end_units, diesel_start_liters, diesel_end_liters,
       generator_run_hours, diesel_purchased_liters, status
FROM hub_daily_operations
WHERE coworking_space_id = '<hub_id>' AND log_date = CURRENT_DATE;
```

## G3 — Override Governance

| Check | Status | Evidence |
|-------|--------|----------|
| Override table exists | ✅ PASS | `hub_daily_overrides` — migration applied |
| Override requires reason | ✅ PASS | `OverrideRequestModal.tsx` — `reason` field required |
| Override creates audit record | ✅ PASS | `requested_by`, `requested_at`, `original_value` tracked |
| Unapproved override does NOT affect daily log | ✅ PASS | `approve_hub_override` RPC only applies on `p_approved = true` |
| Approved override applies to daily log | ✅ PASS | Dynamic SQL update in `approve_hub_override` |
| RLS enforces workspace scoping | ✅ PASS | `is_workspace_member(workspace_id)` on all policies |

**Validation query:**
```sql
SELECT id, field_name, original_value, override_value, reason, status,
       requested_by, reviewed_by
FROM hub_daily_overrides
WHERE coworking_space_id = '<hub_id>' AND log_date = CURRENT_DATE;
```

## G4 — Day State Machine

| Check | Status | Evidence |
|-------|--------|----------|
| `submit_hub_day` RPC exists | ✅ PASS | Migration — `SECURITY DEFINER` function |
| Fails if open power sessions | ✅ PASS | Counts `power_source_on - power_source_off > 0` |
| Fails if shift not closed | ✅ PASS | Checks `shift_end` event existence |
| Sets status to `submitted` | ✅ PASS | `UPDATE hub_daily_operations SET status = 'submitted'` |
| Submit Day button disabled if shift open | ✅ PASS | `disabled={!powerEvents.shiftStatus.hasEnd}` |

## G5 — RLS / Access Safety

| Check | Status | Evidence |
|-------|--------|----------|
| `hub_ops_events` — RLS enabled | ✅ PASS | `ALTER TABLE ... ENABLE ROW LEVEL SECURITY` |
| `hub_ops_events` — workspace scoped | ✅ PASS | `is_workspace_member(workspace_id)` on all policies |
| `hub_ops_events` — insert requires `recorded_by = auth.uid()` | ✅ PASS | `WITH CHECK` clause |
| `hub_daily_overrides` — RLS enabled | ✅ PASS | `ALTER TABLE ... ENABLE ROW LEVEL SECURITY` |
| `hub_daily_overrides` — insert requires `requested_by = auth.uid()` | ✅ PASS | `WITH CHECK` clause |
| `approve_hub_override` — SECURITY DEFINER | ✅ PASS | Function definition |
| `submit_hub_day` — SECURITY DEFINER | ✅ PASS | Function definition |

---

## Files Changed / Created

### New Files
| File | Purpose |
|------|---------|
| `src/components/internal/hub-operations/HubLiveControlPanel.tsx` | Unified live control surface |
| `src/components/internal/hub-operations/OverrideRequestModal.tsx` | Override request dialog |
| `src/hooks/internal/useHubOpsEvents.ts` | General ops events hook |
| `src/hooks/internal/useHubDailyOverrides.ts` | Override governance hook |

### Modified Files
| File | Change |
|------|--------|
| `src/pages/internal/operations/HubOperationsTodayPage.tsx` | Tabs renamed, HubLiveControlPanel wired |
| `src/components/internal/hub-operations/DailyLogForm.tsx` | Power fields locked, override flow, auto-apply rollup |

### Database
| Object | Type |
|--------|------|
| `hub_ops_events` | Table + RLS |
| `hub_daily_overrides` | Table + RLS |
| `submit_hub_day(uuid, date)` | RPC (SECURITY DEFINER) |
| `approve_hub_override(uuid, bool, text)` | RPC (SECURITY DEFINER) |

---

## Backward Compatibility

- ✅ `hub_power_events` table untouched
- ✅ `rollup_hub_operations_from_events` RPC untouched
- ✅ `hub_daily_operations` schema untouched
- ✅ Existing analytics/reporting reads unaffected
- ✅ Sidebar navigation unchanged
- ✅ `PowerSourceControlPanel` reused inside `HubLiveControlPanel`

---

## Regression Scan Patterns

```bash
# No dual-write: only one insert path for power events
rg "from\('hub_power_events'\)\.insert" src --count
# Expected: 1 match (useHubPowerEvents.ts)

# No direct hub_daily_operations manual update from frontend
rg "from\('hub_daily_operations'\)\.update" src --count
# Expected: only in useHubOperations.ts (the legitimate submission path)
```

## VERDICT: ✅ FULL GO
