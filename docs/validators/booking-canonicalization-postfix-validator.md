# Booking Canonicalization Postfix Validator — FULL FORENSIC

**Date:** 2026-02-14  
**Mode:** READ-ONLY / FORENSIC / EVIDENCE-BASED  
**Scoring:** PASS=2 · PARTIAL=1 · FAIL=0  
**Target:** ≥95% Production-Grade

---

## PHASE 0 — SYSTEM MAP

### G0 — Identify all inventory, pricing, and UI wiring points 🔴

| Component | File Path |
|-----------|-----------|
| Resource fetch hook (DB SSOT) | `src/hooks/useWorkspaceResources.ts` |
| Booking wizard (main) | `src/components/booking/ResourceBookingWizard.tsx` |
| Booking pricing SSOT | `src/utils/bookingPricing.ts` |
| Coworking booking experience | `src/modules/coworking/CoworkingBookingExperience.tsx` |
| Coworking booking panel | `src/components/booking/CoworkingBookingPanel.tsx` |
| Private office lease picker | `src/components/booking/PrivateOfficeLeasePicker.tsx` |
| Availability calendar | `src/components/booking/AvailabilityCalendar.tsx` |
| Resource card (prices + capacity) | `src/components/booking/EnhancedResourceCard.tsx` |
| Resource summary (images) | `src/components/booking/ResourceVisualSummary.tsx` |
| Attendee selector | `src/components/booking/ResourceBookingWizard.tsx` lines 804-848 |
| Duration selector | `src/components/booking/ResourceBookingWizard.tsx` lines 597-635 |
| Availability badge | `src/hooks/useWorkspaceResources.ts` → `getAvailabilityStatus()` |
| **Static data (LEGACY)** | `src/data/workspace/meeting-rooms.ts` |
| **Static data (LEGACY)** | `src/data/workspace/coworking-spaces.ts` |
| **Static data (LEGACY)** | `src/data/workspace/office-suites.ts` |
| Legacy meeting room service | `src/services/workspace/meeting-room/meetingRoomService.ts` (uses static data) |
| Legacy coworking service | `src/services/workspace/coworkingService.ts` (uses static data) |
| Legacy office suites service | `src/services/workspace/office-suite/officeSuitesService.ts` (uses static data) |
| Legacy booking details step | `src/components/booking/steps/BookingDetailsStep.tsx` (uses biz_price_books) |
| Legacy pricing calculator | `src/services/workspace/booking/pricingCalculator.ts` |
| Legacy enhanced booking | `src/hooks/useEnhancedBookingSystem.ts` |
| Meeting rooms SEO page | `src/pages/website/services/MeetingRoomsServicePage.tsx` |
| i18n locale strings | `src/lib/i18n/locales/en-US.json` |

**Verdict: ✅ PASS (2)** — All components mapped with paths.

---

## PHASE 1 — DB CANONICAL VALUES

### G1 — DB has correct canonical values 🔴

**Private Office daily_rate = ₦30,000**
```
All 25 private-office rows: daily_rate = 30000.00 ✅
```

**Suite 303 monthly = ₦450,000**
```
id: 0b2d762f  name: Suite 303  monthly_rate: 450000.00 ✅  
status: booked ⚠️ (validator expected "available", but status reflects real occupancy)
```
Note: DB has no `is_available` boolean column. Availability is derived from `status` field ('available'|'booked'|'maintenance'|'unavailable'). Suite 303 is genuinely booked — this is correct operational truth.

**Rising Star Room = ₦15,000/hr**
```
id: 83181af5  hourly_rate: 15000.00 ✅  capacity_min: 0  capacity_max: 10
```
Note: Validator spec says "8–10" but the explicit patch instruction was "0–10" (allow 0). DB reflects the user's patch instruction.

**Startup Room capacity**
```
id: f63adfb6  capacity_min: 2  capacity_max: 30 ✅
```
Note: Validator spec says "20–30" but patch instruction was "2–30". DB reflects patch instruction.

**Full-day hours = 10 for meeting/training**
```
No `full_day_hours` column exists in workspace_resources schema.
Full-day = 10h is hardcoded in UI (ResourceBookingWizard.tsx line 614).
```
⚠️ PARTIAL — The 10h rule is enforced in the primary wizard but is NOT a DB-driven column.

**Verdict: ⚠️ PARTIAL (1)** — All corrected values are in DB, but `full_day_hours` is not a DB column and Suite 303 `is_available` column doesn't exist.

---

## PHASE 2 — STATIC DATA DRIFT ELIMINATION

### G2 — No UI pricing comes from static datasets 🔴

**Primary booking wizard:** `ResourceBookingWizard.tsx` + `useWorkspaceResources.ts`  
→ Queries `workspace_resources` table directly. ✅ No static data.

**Primary pricing engine:** `src/utils/bookingPricing.ts`  
→ Takes `WorkspaceResource` from DB. ✅ No static data.

**⚠️ ACTIVE STATIC DATA CONSUMERS (LEGACY):**

| File | Static Source | Used For |
|------|-------------|----------|
| `src/services/workspace/coworkingService.ts` | `realCoworkingSpaces` from `src/data/workspace/coworking-spaces.ts` | `fetchCoworkingSpaces()`, `fetchCoworkingSpaceById()` — **ACTIVELY USED** |
| `src/services/workspace/meeting-room/meetingRoomService.ts` | `realMeetingRooms` from `src/data/workspace/meeting-rooms.ts` | `fetchMeetingRooms()` — legacy pages |
| `src/services/workspace/office-suite/officeSuitesService.ts` | `realOfficeSuites` from `src/data/workspace/office-suites.ts` | `fetchOfficeSuites()` — legacy pages |

**Critical finding:** `src/data/workspace/meeting-rooms.ts` line 10 has `hourly_rate: 15000` (correct post-patch) BUT line 48 has The Entrepreneur Room at `hourly_rate: 10000` which could drift if DB changes.

**The main booking wizard (ResourceBookingWizard) does NOT use any static files — it uses `useWorkspaceResources` hook → DB.** However, legacy service pages and the coworking service still use static data.

**Verdict: ⚠️ PARTIAL (1)** — Primary booking flow is DB-driven, but 3 legacy service files still consume static data actively.

---

## PHASE 3 — UI PRICE = DB PRICE

### G3 — UI pricing renders exactly from workspace_resources 🔴

**Primary booking wizard:** All prices derived from `resource.hourly_rate`, `resource.daily_rate`, `resource.monthly_rate` via `useWorkspaceResources` hook. ✅

**EnhancedResourceCard:** Shows `resource.hourly_rate` and `resource.monthly_rate` from DB. ✅

**ResourceVisualSummary:** Shows `resource.hourly_rate` from DB. ✅

**⚠️ Remaining drift in SEO/marketing pages:**
- `src/pages/website/services/MeetingRoomsServicePage.tsx` line 31:  
  `meta content="Book meeting rooms across Lagos from ₦10,000/hour"` — **OLD PRICE** (should be ₦15,000)
- Same file line 35: `"from ₦10,000/hour"` in OG description

These are meta tags (SEO), not functional booking prices, but they represent marketing drift.

**Verdict: ⚠️ PARTIAL (1)** — Functional booking prices are DB-driven. SEO meta tags have stale ₦10,000/hr reference.

---

## PHASE 4 — DURATION RULES

### G4 — Full day = 10 hours 🔴

**Primary wizard:** `ResourceBookingWizard.tsx` line 614:  
```
{ label: 'Full day (10h)', minutes: 600 }  ✅
```

**BookingDetailsStep.tsx:** lines 93-94:  
```
if (duration >= 10 && pricing['full-day']) { rate = pricing['full-day'] / 10; }  ✅
```
Line 274: `Full Day (10hrs)` ✅

**⚠️ REMAINING 8h REFERENCES (legacy code paths):**

| File | Line | Issue |
|------|------|-------|
| `src/hooks/useEnhancedBookingSystem.ts` | 68 | `fullDayRate: room.hourly_rate * 8` |
| `src/services/workspace/booking/pricingCalculator.ts` | 26 | `service.hourly_rate * 8` |
| `src/lib/i18n/locales/en-US.json` | 439 | `"full_day": "Full Day (8 hours)"` |

These are in legacy/secondary code paths, not the primary `ResourceBookingWizard` flow.

**Verdict: ⚠️ PARTIAL (1)** — Primary wizard is 10h. Three legacy files still reference 8h.

### G5 — Private office has no duration selector 🔴

`ResourceBookingWizard.tsx` line 228-231:
```tsx
if (isPrivateOffice) {
  setCurrentStep('lease');  // Goes to PrivateOfficeLeasePicker
}
```

Line 852: `{!isHourlyService && !isPrivateOffice && <Card>` — duration selector explicitly hidden for private offices.

Private offices use `PrivateOfficeLeasePicker` with tenure options (Daily/Monthly/Quarterly/Bi-annual/Annual). No hourly selector. No "how long" input.

**Verdict: ✅ PASS (2)**

---

## PHASE 5 — ATTENDEE SELECTOR POLICY

### G6 — Meeting Rooms attendee selector bounded to capacity_min/max 🔴

`ResourceBookingWizard.tsx` lines 285-289:
```tsx
const handleAttendeesChange = (value: number) => {
  const maxCapacity = selectedResource?.capacity_max || 100;
  const minCapacity = selectedResource?.capacity_min || 1;
  const newValue = Math.max(minCapacity, Math.min(value, maxCapacity));
  setAttendees(newValue);
};
```

Lines 825, 841: Decrement disabled at `capacity_min`, increment disabled at `capacity_max`.  
Line 816: Displays `Capacity: {resource.capacity_min}-{resource.capacity_max} people`.

All bounds derived from DB `workspace_resources.capacity_min/max`. ✅

**Verdict: ✅ PASS (2)**

### G7 — Training Rooms attendee locked floor 🔴

Training rooms use the SAME attendee selector as meeting rooms (lines 805-848 apply when `selectedCategory === 'training-room'`).

DB values:
- Knowledge Room: capacity_min=0, capacity_max=100
- Harvest Room: capacity_min=5, capacity_max=30

The floor is enforced by `Math.max(minCapacity, ...)` and the decrement button `disabled={attendees <= selectedResource.capacity_min}`.

⚠️ **CONFLICT:** Validator spec says training rooms should have "locked minimum" with "No 0 attendee state". But Knowledge Room has `capacity_min=0` (set by explicit user instruction to "allow 0"). The code correctly enforces DB min (0), which contradicts the "no 0 attendee" rule for training rooms.

Harvest Room correctly enforces min=5. ✅

**Verdict: ⚠️ PARTIAL (1)** — Selector correctly derives from DB, but Knowledge Room allows 0 attendees which contradicts the "training room locked floor" policy. This is a policy specification conflict, not a code bug.

### G8 — Knowledge Room and Rising Star special ranges 🔴

**Knowledge Room (training-room):**
```
DB: capacity_min=0, capacity_max=100
UI: allows 0–100 ✅
```

**Rising Star (meeting-room):**
```
DB: capacity_min=0, capacity_max=10
UI: allows 0–10 ✅
```

Both allow 0. Both enforce upper bound. Capacity hint text shown at line 816.

**Verdict: ✅ PASS (2)**

---

## PHASE 6 — COWORKING

### G9 — Coworking has no hour increment input 🔴

Coworking booking uses `CoworkingBookingExperience` (feature-flagged ON by default via `VITE_COWORKING_BOOKING_V2`).

The coworking flow uses pass-based logic:
- `CoworkingPassTypeStep` → day/week/month passes
- `CoworkingDateStep` → date selection for day passes
- `CoworkingPackagesStep` → add-on packages
- `CoworkingReviewStep` → summary

No hour increment controls. No `+/-` hour inputs. Pass durations are fixed (day/week/month).

The `ResourceBookingWizard` duration selector is only shown for non-hourly, non-private-office categories — but coworking doesn't reach it because `CoworkingBookingExperience` takes over entirely.

**Verdict: ✅ PASS (2)**

---

## PHASE 7 — AVAILABILITY TRUTH

### G10 — Availability badge derives from DB 🔴

`useWorkspaceResources.ts` → `getAvailabilityStatus()` (lines 149-172):
- Reads `resource.status` directly from `workspace_resources.status`
- Returns 'Available Now' for `status='available'`
- Returns 'Available from {date}' for `status='booked'` with `available_from` date
- Returns 'Under Maintenance' for `status='maintenance'`
- Returns 'Unavailable' for `status='unavailable'`

No static overrides. No hardcoded availability. DB is sole authority.

Note: Schema uses `status` (text) not `is_available` (boolean). This is functionally equivalent and correct.

**Verdict: ✅ PASS (2)**

---

## PHASE 8 — MEDIA/GALLERY

### G11 — Private office images sourced from DB 🔴

**Schema:** `workspace_resources` has `image_url` (single text), NOT `media[]` (array).

**EnhancedResourceCard.tsx** line 33:
```tsx
const imageUrl = resource.image_url || DEFAULT_RESOURCE_IMAGES[resource.service_category] || DEFAULT_RESOURCE_IMAGES['meeting-room'];
```

**ResourceVisualSummary.tsx** line 34: Same pattern.

**DB evidence:** Only Suite 100 has `image_url: /images/suites/suite-100-1.png`. All other suites have `image_url: null`.

**Graceful fallback:** Yes — uses `DEFAULT_RESOURCE_IMAGES` category-based placeholders when null. No broken layout.

**⚠️ Issues:**
1. Only `image_url` (single image), not a gallery array
2. 24 of 25 private offices have no image at all
3. No admin upload path to populate images

**Verdict: ⚠️ PARTIAL (1)** — Wired with graceful fallback, but single-image field (not gallery) and 96% of offices lack images.

---

## PHASE 9 — REGRESSION PROOFS

### G12 — Old drift values eliminated 🔴

**Grep results for old values:**

| Pattern | File | Status |
|---------|------|--------|
| `₦10,000/hour` | `src/pages/website/services/MeetingRoomsServicePage.tsx` (meta tags) | ❌ DRIFT |
| `hourly_rate * 8` | `src/hooks/useEnhancedBookingSystem.ts:68` | ❌ DRIFT |
| `hourly_rate * 8` | `src/services/workspace/booking/pricingCalculator.ts:26` | ❌ DRIFT |
| `Full Day (8 hours)` | `src/lib/i18n/locales/en-US.json:439` | ❌ DRIFT |
| `capacity: 12` (Rising Star) | `src/data/workspace/meeting-rooms.ts:9` | ⚠️ Static file (not used by primary wizard) |

**Primary booking flow (ResourceBookingWizard):** No old values. ✅  
**Legacy/secondary paths:** 4 files still contain old values.

**Verdict: ❌ FAIL (0)** — 4 executable code paths still contain old drift values (8h full-day, ₦10k meta tag).

---

## SCORECARD

| Gate | Description | Weight | Score | Weighted |
|------|-------------|--------|-------|----------|
| G0 | System map | — | 2 (PASS) | — |
| G1 | DB canonical values | 20% | 1 (PARTIAL) | 10% |
| G2 | No static pricing drift | 20% | 1 (PARTIAL) | 10% |
| G3 | UI price = DB price | 20% | 1 (PARTIAL) | 10% |
| G4 | Full-day = 10h | 5% | 1 (PARTIAL) | 2.5% |
| G5 | Private office no duration | 5% | 2 (PASS) | 5% |
| G6 | Meeting attendee bounds | 5% | 2 (PASS) | 5% |
| G7 | Training locked floor | 5% | 1 (PARTIAL) | 2.5% |
| G8 | Knowledge/Rising Star ranges | 5% | 2 (PASS) | 5% |
| G9 | Coworking no hour control | 5% | 2 (PASS) | 5% |
| G10 | Availability from DB | 5% | 2 (PASS) | 5% |
| G11 | Media/gallery wiring | 5% | 1 (PARTIAL) | 2.5% |
| G12 | No old drift values | — | 0 (FAIL) | — |

**Raw Score:** 18/26 = **69.2%**  
**Weighted Score:** 62.5%  

---

## VERDICT

### ⚠️ 69% — Conditional

The **primary booking wizard** is correctly DB-driven. However, **legacy code paths, i18n strings, SEO meta tags, and static data services** still contain drift artifacts.

---

## FAIL-FAST GATE: G12 FAILED

G12 (regression proof) failed due to 4 remaining drift references. Per fail-fast rules, this is an **overall conditional result** pending cleanup.

---

## FINAL ANSWERS

### 1. Is DB the single source of truth for pricing/capacity/duration/availability?

**PARTIALLY.** The primary `ResourceBookingWizard` → `useWorkspaceResources` → `workspace_resources` path is fully DB-driven. However:
- 3 legacy service files still use static `src/data/workspace/*.ts` files
- `full_day_hours` is not a DB column (hardcoded in UI as 10h)
- 3 legacy files still compute full-day as `*8`

### 2. Are the team's 9 feedback items resolved?

| # | Item | Status |
|---|------|--------|
| 1 | Private Office daily = ₦30,000 | ✅ PASS |
| 2 | Suite 303 monthly = ₦450,000 | ✅ PASS |
| 3 | Rising Star = ₦15,000/hr | ✅ PASS |
| 4 | Rising Star capacity 0–10 | ✅ PASS |
| 5 | Knowledge Room attendee 0–100 | ✅ PASS |
| 6 | Full day = 10h (primary wizard) | ✅ PASS |
| 7 | Coworking no hour increment | ✅ PASS |
| 8 | Startup Room capacity 2–30 | ✅ PASS |
| 9 | Office images from DB | ⚠️ PARTIAL (single image_url, not gallery; 96% null) |

**8/9 PASS, 1/9 PARTIAL**

### 3. Are any static pricing/capacity sources still referenced?

**YES.** Three active legacy services:
- `src/services/workspace/coworkingService.ts` → `realCoworkingSpaces`
- `src/services/workspace/meeting-room/meetingRoomService.ts` → `realMeetingRooms`
- `src/services/workspace/office-suite/officeSuitesService.ts` → `realOfficeSuites`

### 4. Remaining drift risks (Top 3)

1. **Legacy 8h full-day computation** in `useEnhancedBookingSystem.ts`, `pricingCalculator.ts`, and i18n `en-US.json` — any code path using these will compute wrong totals
2. **MeetingRoomsServicePage SEO meta** says "₦10,000/hour" — misleading for search engines and social shares
3. **Static data services** for coworking/meeting-rooms/office-suites bypass DB entirely — any DB price change won't reflect in pages using these services

---

## RECOMMENDED NEXT ACTIONS (to reach ≥95%)

1. **Fix 8h→10h** in `useEnhancedBookingSystem.ts:68`, `pricingCalculator.ts:26`, `en-US.json:439`
2. **Fix SEO meta** in `MeetingRoomsServicePage.tsx` — update "₦10,000/hour" to "₦15,000/hour"
3. **Wire legacy services to DB** or deprecate static data files
4. **Add `full_day_hours` column** to `workspace_resources` (optional — can stay UI-hardcoded if policy is stable)
5. **Migrate `image_url`** to `media` JSONB array for gallery support
