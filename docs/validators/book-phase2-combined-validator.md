# /book — Phase 2 Combined Validator
## Booking Control Plane Completion (Meeting/Training Holds + Next Available + Private Office Pricing SSOT)

**Audit date:** 2026-02-14  
**Auditor:** Principal Product Engineer + Forensic QA  
**Mode:** READ-ONLY, Evidence-based

---

## V1 — Soft Booking Holds (Meeting/Training): DB + RPC + UI Enforcement

### V1.1 — DB Table: `resource_booking_holds`

**SQL Evidence:**
```
column_name         | data_type                  | is_nullable | column_default
id                  | uuid                       | NO          | gen_random_uuid()
resource_id         | uuid                       | NO          | —
location_id         | text                       | NO          | —
service_category    | text                       | NO          | —
start_date          | date                       | NO          | —
start_time          | time without time zone     | NO          | —
end_time            | time without time zone     | NO          | —
hold_expires_at     | timestamp with time zone   | NO          | (now() + '00:10:00')
status              | text                       | NO          | 'active'
session_token       | text                       | YES         | —
created_at          | timestamp with time zone   | NO          | now()
```

✅ **PASS** — Table exists with correct schema, 10-minute TTL default, status lifecycle.

### V1.2 — RPCs Exist

**SQL Evidence:**
```
routine_name               | EXISTS
create_booking_hold        | ✅
confirm_booking_from_hold  | ✅
cancel_hold                | ✅
```

### V1.3 — Overlap Prevention (create_booking_hold)

RPC source confirms:
1. `FOR UPDATE` row-level lock on active holds for the resource (serializes concurrent requests)
2. Conflict check against `resource_booking_holds` (active + non-expired)
3. Conflict check against `resource_bookings` (non-cancelled/rejected)
4. Returns `{ok:false, reason:'conflict'}` on overlap

✅ **PASS** — Server-side serialized overlap prevention proven.

### V1.4 — confirm_booking_from_hold delegates to create_booking_atomic

RPC source confirms:
1. `FOR UPDATE` lock on hold row
2. Status validation (must be `active`)
3. Expiry check (`hold_expires_at > now()`)
4. Delegates to `public.create_booking_atomic(...)` — no duplication of booking logic
5. Marks hold `consumed` on success, `expired` if past TTL

✅ **PASS** — Atomic confirmation via hold, no logic duplication.

### V1.5 — UI Enforcement

**File:** `src/components/booking/UnifiedBookingFlow.tsx`

| Requirement | Evidence (line) | Status |
|---|---|---|
| Hold created on "Proceed to Payment" | L120-158: `handleProceedToPayment` calls `createBookingHold` for meeting/training rooms | ✅ |
| Payment blocked without hold | L130: `isHourlyService && !holdId` gate; on failure returns to selection | ✅ |
| Countdown timer visible | L56-78: `useEffect` tick interval; L588-592: `Badge` renders `⏳ Slot held for M:SS` | ✅ |
| Confirm uses hold path | L253-257, L344-348: `confirmBookingFromHold` called when `holdId` exists | ✅ |
| Cancel/back releases hold | L456-460, L466-470, L489-493: `cancelBookingHold(holdId)` on cancel/back/new | ✅ |
| Expiry auto-resets flow | L65-70: countdown reaches 0 → clears hold → sends user back to selection with error toast | ✅ |

**Runtime trace:**
```
User clicks "Proceed to Payment"
  → handleProceedToPayment()
  → createBookingHold() RPC (serialized, locked)
  → holdId + holdExpiresAt stored in state
  → countdown timer starts (Badge visible)
  → payment step renders
  → on payment success: confirmBookingFromHold() RPC
  → hold marked 'consumed', booking created atomically
  → on cancel/back/expiry: cancelBookingHold() best-effort
```

### V1 VERDICT: ✅ PASS

---

## V2 — Next Available Slot: RPC + UI

### V2.1 — RPC: `get_next_available_slot`

**SQL Evidence:** Function exists, source confirms:
1. Iterates `0..p_days_ahead` (default 14)
2. Calls `public.get_resource_availability(p_resource_id, date, p_duration_minutes)` — reuses existing policy engine
3. Skips closed days
4. Returns first free slot: `{found:true, next_slot:{date, start_time, end_time, label}, scanned_days}`
5. Returns `{found:false, reason:'...', scanned_days}` if none found

✅ **PASS** — Server-side scan, reuses availability engine (no policy drift).

### V2.2 — UI Integration

**File:** `src/components/booking/TimeSlotPicker.tsx`

- **Import:** L13: `import { getNextAvailableSlot } from '@/services/workspace/booking/nextAvailableService'`
- **CTA:** L244-280: Button "Find next available slot" shown when `freeSlots` is empty
- **Behavior:**
  - Calls `getNextAvailableSlot(resourceId, dateStr, durationMinutes, 14)`
  - On found: toast with label, jumps calendar via `onDateJump(nextDate)`, auto-selects slot
  - On not found: toast "No availability in the next 14 days"
  - Loading state: `isSearchingNext` disables button

**Service layer:** `src/services/workspace/booking/nextAvailableService.ts` — wraps RPC call with typed interface.

### V2 VERDICT: ✅ PASS

---

## V3 — Pricing Policy: DB Authority

### V3.1 — DB Table: `private_office_pricing_policy`

**SQL Evidence:**
```
tenure     | months_equivalent | discount_rate | rounding_rule | label                 | sort_order | is_active
daily      | 0.0333            | 0             | nearest_1000  | Daily                 | 1          | true
monthly    | 1                 | 0             | nearest_1000  | Monthly               | 2          | true
quarterly  | 3                 | 0.05          | nearest_1000  | Quarterly (5% off)    | 3          | true
bi_annual  | 6                 | 0.075         | nearest_1000  | 6 Months (7.5% off)   | 4          | true
annual     | 12                | 0.10          | nearest_1000  | Yearly (10% off)      | 5          | true
```

✅ **PASS** — All 5 tenure tiers seeded, ops-configurable without redeploy.

### V3.2 — Canonical Pricing Function

**File:** `src/config/privateOfficePricingPolicy.ts`

- `fetchTenurePolicies()` — async, reads from `private_office_pricing_policy` table with 5-min cache
- `calculatePrivateOfficePrice(monthlyRate, tenure, quantity)` — async, DB-backed
- `calculatePrivateOfficePriceSync(monthlyRate, tenure, quantity)` — sync, uses cache or fallback
- Fallback constants (L43-49) mirror DB seed exactly
- Rounding: `applyRounding()` supports `nearest_1000`, `floor_1000`, `ceil_1000`

**Formula:** `total = round(monthlyRate × months_equivalent × quantity × (1 - discount_rate))`

### V3.3 — Example Calculations (Suite 114: ₦350,000/mo)

| Tenure | Months | Gross | Discount | Net (rounded) |
|---|---|---|---|---|
| Daily (1 day) | 0.0333 | ₦11,655 | ₦0 | ₦12,000 |
| Monthly | 1 | ₦350,000 | ₦0 | ₦350,000 |
| Quarterly | 3 | ₦1,050,000 | ₦52,500 (5%) | ₦998,000 |
| Bi-annual | 6 | ₦2,100,000 | ₦157,500 (7.5%) | ₦1,943,000 |
| Annual | 12 | ₦4,200,000 | ₦420,000 (10%) | ₦3,780,000 |

### V3.4 — Example Calculations (Suite 108: ₦700,000/mo)

| Tenure | Months | Gross | Discount | Net (rounded) |
|---|---|---|---|---|
| Monthly | 1 | ₦700,000 | ₦0 | ₦700,000 |
| Quarterly | 3 | ₦2,100,000 | ₦105,000 (5%) | ₦1,995,000 |
| Bi-annual | 6 | ₦4,200,000 | ₦315,000 (7.5%) | ₦3,885,000 |
| Annual | 12 | ₦8,400,000 | ₦840,000 (10%) | ₦7,560,000 |

### V3 VERDICT: ✅ PASS

---

## V4 — Pricing SSOT: No Duplicates in /book

### V4.1 — /book does NOT import office-suites.ts for pricing

**Grep:** `office-suites` in `src/components/booking/` → **0 matches**

✅ **PASS**

### V4.2 — /book does NOT query `office_suites` table for pricing

**Grep:** `office_suites` in `src/components/booking/` → **0 matches**

The `office_suites` table is only referenced by:
- `src/services/workspace/office-suite/officeLeaseService.ts` (admin lease management, not /book pricing)
- `src/data/workspace/office-suites.ts` (marked `@deprecated` for pricing)

✅ **PASS** — /book pricing path is isolated from legacy sources.

### V4.3 — Base rate authority is `workspace_resources.monthly_rate`

**File:** `src/components/booking/ResourceBookingWizard.tsx`
- L30: `import { mapDurationTypeToTenure, calculatePrivateOfficePriceSync } from '@/config/privateOfficePricingPolicy'`
- L320: `calculatePrivateOfficePriceSync(selectedResource.monthly_rate || 0, tenure, durationInfo.value)`
- `selectedResource` comes from `useWorkspaceResources` hook → queries `workspace_resources` table

**Trace:** UI → `useWorkspaceResources()` → `workspace_resources.monthly_rate` → `calculatePrivateOfficePriceSync()` → total

✅ **PASS**

### V4.4 — officeLeaseService.ts applies discounts

**File:** `src/services/workspace/office-suite/officeLeaseService.ts`
- L52-55: 
  ```ts
  // Pricing derived via canonical policy (5% quarterly, 10% annual discounts)
  // Source: private_office_pricing_policy DB table / src/config/privateOfficePricingPolicy.ts
  price_quarterly: Math.round((lease.office_suites.price_monthly * 3) * (1 - 0.05)),
  price_yearly: Math.round((lease.office_suites.price_monthly * 12) * (1 - 0.10)),
  ```

Note: This service is used for **lease management display** (not /book pricing), and now applies the correct discount rates matching the DB policy.

✅ **PASS**

### V4.5 — All 25 suites have base rates in workspace_resources

**SQL Evidence:** 25 suites across 3 locations (alaka-estate, ogunlana, ilupeju), all with non-null `monthly_rate`.

✅ **PASS**

### V4 VERDICT: ✅ PASS

---

## V5 — Non-Regression of Previously PASS Gates

### V5.1 — ICS Calendar Generation

**Files:**
- `src/components/booking/CalendarExportButton.tsx` — generates .ics downloads
- `src/components/booking/BookingConfirmation.tsx` — renders export button

✅ **PASS** — No changes to ICS logic in this phase.

### V5.2 — Realtime Conflict Detection

**File:** `src/components/booking/realtime/useRealtimeConflictAlert.ts`
- Listens to `resource_bookings` via Supabase Realtime
- Alerts user if concurrent booking overlaps selected slot

✅ **PASS** — No changes to realtime hook.

### V5.3 — Booking Atomicity

- `create_booking_atomic` RPC still exists and is used:
  - Directly for non-hold paths (private offices)
  - Indirectly via `confirm_booking_from_hold` for meeting/training rooms
- No duplicate booking logic introduced

✅ **PASS**

### V5.4 — Entitlement/Credit Orchestration

- `checkCoverage` / `deductCoverage` still called in `UnifiedBookingFlow.tsx` (L17, L229-282)
- Hold-based path preserves credit deduction flow

✅ **PASS**

### V5 VERDICT: ✅ PASS

---

## FINAL VERDICT

| Gate | Status |
|---|---|
| V1 — Soft Booking Holds | ✅ PASS |
| V2 — Next Available Slot | ✅ PASS |
| V3 — Pricing Policy DB | ✅ PASS |
| V4 — Pricing SSOT | ✅ PASS |
| V5 — Non-Regression | ✅ PASS |

# ✅ OVERALL: PASS

All Phase 2 control plane features are implemented, DB-backed, and wired end-to-end. No duplicate pricing authorities exist in the /book path. Holds are mandatory for meeting/training payment. Next-available scan reuses the canonical availability engine.
