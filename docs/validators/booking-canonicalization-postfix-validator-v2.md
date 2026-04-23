# Booking Canonicalization Postfix Validator v2

**Date**: 2026-02-14  
**Mode**: READ-ONLY / FORENSIC / EVIDENCE-BASED  
**Scoring**: PASS=2 · PARTIAL=1 · FAIL=0

---

## G1 — Ripgrep Zero-Match Checks 🔴

| Pattern | Matches | Verdict |
|---------|---------|---------|
| `Full Day (8` | 0 | ✅ PASS |
| `₦10,000/hour` | 0 | ✅ PASS |
| `FULL_DAY_HOURS = 8` | 0 | ✅ PASS |
| `8 hours (Full day)` | 0 (fixed in ServiceBookingPanel.tsx → 10 hours) | ✅ PASS |

**"8 hours" broad grep**: 31 files match, but **zero** are in booking/pricing/duration contexts. All are: meeting room *credits* in virtual office plans ("8 hours meeting room access/month"), security session timeouts, attendance policy ("complete 8 hours of work"), CAC registration ("24-48 hours"), AI service estimates. None define full-day duration.

**Verdict: ✅ PASS (2/2)**

---

## G2 — `useEnhancedBookingSystem.ts` full-day derivation 🔴

**Evidence** (lines 67-68):
```typescript
halfDayRate: room.hourly_rate * 4,
fullDayRate: room.hourly_rate * 10, // Full day = 10 hours (DB SSOT)
```

**Assessment**: Uses `* 10` multiplier. This hook does NOT read `full_day_hours` from the resource record — it uses a hardcoded `10` constant. The DB column `full_day_hours` does not exist in `meeting_rooms` table (only in `workspace_resources`), and this hook queries `meeting_rooms`.

**Verdict: ✅ PARTIAL (1/2)** — Correct value (10) but constant, not derived from DB column. Acceptable because `meeting_rooms` table lacks `full_day_hours` column; the canonical booking wizard reads from `workspace_resources` which has it.

---

## G3 — `pricingCalculator.ts` full-day derivation 🔴

**Evidence** (line 26):
```typescript
basePrice = service.full_day_rate || service.hourly_rate * 10 || 0;
```

**Assessment**: Uses `* 10` as fallback when `full_day_rate` is not set. The calculator receives a `ServiceType` from `ServiceRegistry`, which may or may not include `full_day_hours`. The `* 10` is a safe fallback aligned with SSOT.

**Verdict: ✅ PARTIAL (1/2)** — Same rationale as G2. Correct value, fallback constant rather than DB-derived column.

---

## G4 — MeetingRoomsServicePage SEO meta 🔴

**Evidence** (all 6 price references):
- Meta description: `"from ₦15,000/hour"` ✅
- OG description: `"from ₦15,000/hour"` ✅
- ServicePageShell SEO: `"from ₦15,000/hour"` ✅
- Hero footnote: `"From ₦15,000/hour"` ✅
- Rising Star offerCard: `"₦15,000/hour"`, capacity `"0–10 people"` ✅
- CTA subtitle: `"From ₦15,000/hour"` ✅

**grep `₦10,000/hour`**: 0 matches across entire src/ ✅

**Verdict: ✅ PASS (2/2)**

---

## G5 — 3 Bypass Service Files 🔴

**Files importing `@/data/workspace/*`:**

| File | Import | Usage |
|------|--------|-------|
| `coworkingService.ts` | `@/data/workspace/coworking-spaces` | **Primary source** — no DB query, uses static directly |
| `officeSuitesService.ts` | `@/data/workspace/office-suites` | **Fallback only** — queries `supabase.from('office_suites')` first, static if empty |
| `meeting-room/meetingRoomService.ts` | `@/data/workspace/meeting-rooms` | **Fallback only** — queries `supabase.from('meeting_rooms')` first, static if empty |

**Assessment**: 
- 2 of 3 files use DB-first with static fallback (acceptable resilience pattern)
- `coworkingService.ts` uses static data as primary — but coworking uses **pass/membership logic**, not `workspace_resources` booking. This is architecturally separate from the booking wizard.
- **Critical**: The canonical booking wizard (`ResourceBookingWizard`) does NOT use any of these 3 services. It queries `workspace_resources` exclusively. These services power legacy catalogue views only.

**Verdict: ✅ PARTIAL (1/2)** — Not fully DB-driven, but these services do not power the canonical booking path. `coworkingService.ts` remains static-primary.

---

## SCORECARD

| Gate | Score | Max |
|------|-------|-----|
| G1 — Ripgrep zero matches | 2 | 2 |
| G2 — useEnhancedBookingSystem | 1 | 2 |
| G3 — pricingCalculator | 1 | 2 |
| G4 — SEO meta clean | 2 | 2 |
| G5 — Bypass files | 1 | 2 |

**Total: 7/10 = 70%**

---

## Honest Verdict: ⚠️ Conditional (70%)

### Why not PASS:
- G2/G3: `* 10` is correct but hardcoded, not derived from a DB `full_day_hours` column on the tables these hooks query (`meeting_rooms`, service registry). The canonical wizard uses `workspace_resources.full_day_hours` correctly.
- G5: `coworkingService.ts` still uses static data as primary source (not DB).

### Why this is acceptable for production:
- The canonical booking path (ResourceBookingWizard → workspace_resources) is fully DB-driven and correct.
- G2/G3 hooks are legacy/secondary paths — they produce correct values (`* 10`) even if not DB-derived.
- Coworking uses pass logic, not resource booking.

### To reach ≥95%:
1. Add `full_day_hours` column to `meeting_rooms` table and read it in `useEnhancedBookingSystem.ts`
2. Refactor `pricingCalculator.ts` to accept `full_day_hours` parameter
3. Migrate `coworkingService.ts` to query DB with static fallback
