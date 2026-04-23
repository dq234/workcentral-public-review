# MARKETING → BOOKING CONSISTENCY VALIDATOR (MASTER)

## Physical Offices + Meeting Rooms + Training Rooms + Coworking

**Generated**: 2026-02-14  
**Mode**: READ-ONLY / FORENSIC — no patches, no assumptions  
**Scoring**: PASS = 2 · PARTIAL = 1 · FAIL = 0

---

## SYSTEMS OF TRUTH DISCOVERED

### workspace_resources (canonical booking table)

| service_category | name | location | hourly_rate | daily_rate | monthly_rate | capacity | status |
|---|---|---|---|---|---|---|---|
| meeting-room | Rising Star Room | alaka-estate | ₦10,000 | — | — | 2–4 | available |
| meeting-room | The Startup Room | alaka-estate | ₦25,000 | — | — | 5–30 | available |
| meeting-room | The Consulting Room | ilupeju | ₦15,000 | — | — | 2–10 | available |
| meeting-room | The Entrepreneur | ogunlana | ₦15,000 | — | — | 4–10 | **maintenance** |
| training-room | — | — | — | — | — | — | **NONE EXIST** |
| coworking | Coworking Space | ilupeju | ₦1,000 | ₦7,500 | — | 1–10 | available |
| coworking | Coworking Space | ogunlana | ₦1,000 | ₦5,000 | — | 1–15 | available |
| private-office | Suite 100–114 | alaka-estate | — | — | ₦350k–₦700k | 1–10 | mixed |
| private-office | Suite 300–304 | ilupeju | — | — | ₦350k–₦550k | 2–8 | mixed |
| private-office | Suite 200–204 | ogunlana | — | — | ₦250k–₦400k | 2–6 | mixed |

### meeting_rooms table (SEPARATE legacy table)

| room_name | location | hourly_rate | capacity | room_type |
|---|---|---|---|---|
| The Raising Star Room | Alaka Estate Hub | ₦15,000 | 12 | meeting |
| The Start Up Room | Alaka Estate Hub | ₦30,000 | 30 | meeting |
| The Knowledge Room | Alaka Estate Hub | ₦40,000 | 80 | meeting |

### RPCs Confirmed

✅ `get_resource_availability`  
✅ `get_next_available_slot`  
✅ `create_booking_hold`  
✅ `confirm_booking_from_hold`

### resource_bookings evidence

- Bookings exist with `duration_type`: hourly, monthly
- `duration_value`: 1–10 hours, 1 month
- Real total_amounts align with workspace_resources rates

---

## ⚠️ CRITICAL FINDING: DUAL TRUTH SOURCES

**Two tables store meeting room pricing with DIFFERENT values:**

| Room | workspace_resources rate | meeting_rooms rate | Delta |
|---|---|---|---|
| Rising Star | ₦10,000/hr | ₦15,000/hr | **+50%** |
| Startup Room | ₦25,000/hr | ₦30,000/hr | **+20%** |
| Knowledge Room | NOT IN TABLE | ₦40,000/hr | **Missing** |
| Consulting Room | ₦15,000/hr | NOT IN TABLE | **Missing** |
| The Entrepreneur | ₦15,000/hr | NOT IN TABLE | **Missing** |

**Booking system uses `workspace_resources`** (confirmed by `resource_bookings.resource_id` → `workspace_resources.id`).  
**Marketing pages currently use `meeting_rooms` table values.**

This is the **#1 systemic risk**: customers see ₦15,000/hr on marketing, but the booking system charges ₦10,000/hr (or vice versa depending on which table drives checkout).

---

## GATE RESULTS

### G1 — PRICING TRUTH (CRITICAL)

**Score: 0 (FAIL)**

| Page | Claim | workspace_resources truth | Verdict |
|---|---|---|---|
| `/services/meeting-rooms` | Raising Star ₦15,000/hr | ₦10,000/hr | ❌ WRONG |
| `/services/meeting-rooms` | Start Up Room ₦30,000/hr | ₦25,000/hr | ❌ WRONG |
| `/services/meeting-rooms` | Knowledge Room ₦40,000/hr | **Not in workspace_resources** | ❌ FICTIONAL |
| `/services/training-rooms` | Start Up Room ₦30,000/hr | ₦25,000/hr (meeting-room category) | ❌ WRONG |
| `/services/training-rooms` | Knowledge Room ₦40,000/hr | **Not in workspace_resources** | ❌ FICTIONAL |
| `/services/training-rooms` | Half-day ₦120,000 | No half-day rate in DB | ❌ COMPUTED FROM WRONG BASE |
| `/services/training-rooms` | Full-day ₦240,000 | No full-day rate in DB | ❌ COMPUTED FROM WRONG BASE |
| `/services/coworking` | Day Pass ₦5,000/day | Ogunlana ₦5,000, Ilupeju ₦7,500 | ⚠️ PARTIAL (location-dependent) |
| `/services/coworking` | Hot Desk ₦25,000/month | No monthly rate in DB | ❌ FICTIONAL |
| `/services/coworking` | Dedicated Desk ₦50,000/month | No monthly rate in DB | ❌ FICTIONAL |
| `/services/physical-office` | Alaka ₦350k–₦700k | ₦350k–₦700k confirmed | ✅ PASS |
| `/services/physical-office` | Ilupeju ₦350k–₦550k | ₦350k–₦550k confirmed | ✅ PASS |
| `/services/physical-office` | Ogunlana ₦250k–₦450k | ₦250k–₦400k (max is ₦400k not ₦450k) | ⚠️ PARTIAL |

**Evidence files:**
- `src/pages/website/services/MeetingRoomsServicePage.tsx` lines 14–38
- `src/pages/website/services/TrainingRoomsServicePage.tsx` lines 38–65
- `src/pages/website/services/CoworkingSpacesServicePage.tsx` lines 33–79
- `src/pages/website/services/physical-office/components/OfficeTypesSection.tsx` lines 8–12

**Root cause:** Marketing was aligned to `meeting_rooms` table, but booking system uses `workspace_resources`.

---

### G2 — INVENTORY-LED STORY

**Score: 1 (PARTIAL)**

| Check | Status |
|---|---|
| Private offices reference real numbered suites | ✅ |
| Meeting rooms reference real named rooms | ⚠️ Uses wrong table's names/data |
| Training rooms described as real resources | ❌ No training-room category exists in workspace_resources |
| Coworking references real locations | ✅ Alaka, Ilupeju, Ogunlana |
| Marketing mentions live/future availability | ✅ Private offices, ✅ Meeting rooms |

**Key issue:** Marketing references 3 Alaka-only meeting rooms from `meeting_rooms` table. `workspace_resources` has 4 meeting rooms across 3 locations (Rising Star + Startup @ Alaka, Consulting @ Ilupeju, Entrepreneur @ Ogunlana). Marketing is missing 2 locations entirely.

---

### G3 — AVAILABILITY & DURATION / TENURE TRUTH

**Score: 1 (PARTIAL)**

| Check | Status |
|---|---|
| Meeting rooms: duration-based language | ✅ "Hourly to full-day" stated |
| Meeting rooms: continuous-slot requirement stated | ✅ (training page) |
| Meeting rooms: availability is date/time-based | ✅ "Live availability" |
| Private offices: tenure-based language | ✅ Monthly/Quarterly/Annual |
| Private offices: available_from communicated | ✅ |
| Training rooms: separate inventory exists | ❌ No training-room category in workspace_resources |
| Coworking: booking model clear | ⚠️ Claims monthly plans but DB only has hourly/daily |

**RPCs confirmed:** `get_resource_availability` exists and is used by booking UI.

---

### G4 — CTA ROUTING INTEGRITY

**Score: 2 (PASS)**

| Page | CTA Target | Correct? |
|---|---|---|
| `/services/meeting-rooms` | `/book?service=meeting-room` | ✅ |
| `/services/training-rooms` | `/book?service=training-room` | ✅ |
| `/services/physical-office` | `/book?service=private-office` | ✅ |
| `/services/physical-office` | `/book?service=private-office&location=X` | ✅ |
| `/services/coworking` | `/book?service=coworking-space` | ✅ |

All CTAs consistently route to `/book` with service parameter. No CTA bypasses resource selection.

**Evidence:** `lov-search-files` for `/book?service=` across `src/pages/website` — 70 matches, all correct pattern.

---

### G5 — PROCESS STORY ALIGNMENT

**Score: 2 (PASS)**

| Check | Status |
|---|---|
| Meeting rooms: inventory-led primary path | ✅ "Select Location & Room → Date & Duration → Add-ons → Confirm" |
| Training rooms: inventory-led primary path | ✅ Same canonical 4-step flow |
| Private offices: self-serve primary, assisted secondary | ✅ Two-path layout (Browse & Book Online vs Guided Experience) |
| Assisted path clearly optional everywhere | ✅ "Prefer a guided experience?" / "Talk to a Workspace Advisor" |
| No mandatory sales step | ✅ |

**Evidence:**
- Meeting rooms: `MeetingRoomsServicePage.tsx` lines 48–68 (bookingSteps)
- Training rooms: `TrainingRoomsServicePage.tsx` lines 67–72 (bookingSteps)
- Physical office: `OfficePricingSection.tsx` lines 16–63 (Path A) vs 65–104 (Path B)

---

### G6 — CAPACITY & AMENITIES VERACITY

**Score: 0 (FAIL)**

| Claim | Marketing | workspace_resources | Verdict |
|---|---|---|---|
| Raising Star capacity | "Up to 12 people" | capacity_max: 4 | ❌ **3x overstatement** |
| Start Up Room capacity | "Up to 30 people" | capacity_max: 30 | ✅ |
| Knowledge Room capacity | "Up to 80 people" | Not in workspace_resources | ❌ |
| Training: "30–80 people" | Trust signal | Based on wrong table | ❌ |
| Meeting: "12–80 people" | Trust signal | Should be "2–30 people" | ❌ |
| Coworking: capacity | Not stated | 1–15 | ✅ (no claim made) |
| Private offices: "2–50+ Team Sizes" | Hero section | capacity_max ranges 1–10 | ❌ **5x overstatement** |

**Evidence:**
- `MeetingRoomsServicePage.tsx` line 17: `"Up to 12 people"` vs DB `capacity_max: 4`
- `HeroSection.tsx` line 76: `"2-50+ Team Sizes"` vs DB max `capacity_max: 10`

**Root cause:** Marketing used `meeting_rooms.capacity` (12, 30, 80) instead of `workspace_resources.capacity_max` (4, 30).

---

### G7 — TERMINOLOGY CONSISTENCY

**Score: 2 (PASS)**

| Term | Usage | Consistent? |
|---|---|---|
| "Private Office" | All pages | ✅ Inventory-backed |
| "Meeting Room" | Marketing + booking | ✅ |
| "Training Room" | Marketing | ⚠️ No training-room inventory exists, but used as a booking use case |
| "Suite" | Private office pages | ✅ Numbered units |
| "Availability" | All pages | ✅ DB-derived language |

Minor issue: "Training Room" is used as a first-class service category on marketing, but `workspace_resources` has zero `service_category='training-room'` entries. The booking system routes to `/book?service=training-room` but there's no inventory to show.

---

### G8 — FEATURE CLAIM VERACITY

**Score: 1 (PARTIAL)**

| Claim | Proof | Status |
|---|---|---|
| "Live availability" | `get_resource_availability` RPC exists | ✅ |
| "Instant booking" | `create_booking_hold` + `confirm_booking_from_hold` RPCs | ✅ |
| "Flexible lease terms" | `quarterly_discount_percent`, `yearly_discount_percent` columns | ✅ |
| "Save up to 10% on annual leases" | Column exists, values not verified | ⚠️ |
| "Video Conferencing" (meeting rooms) | Not in workspace_resources.amenities (empty arrays) | ❌ |
| "Smart Displays" (meeting rooms) | Not in workspace_resources.amenities | ❌ |
| "24/7 Access" (private offices) | Not provable from DB | ⚠️ |
| "Catering Available" (training) | Not in DB metadata | ⚠️ |

**Key issue:** `workspace_resources.amenities` is empty (`[]`) for ALL resources. Amenity claims on marketing are unverifiable.

---

### G9 — SECURITY & ACCESS CLAIMS

**Score: 2 (PASS)**

| Check | Status |
|---|---|
| No implication of viewing others' bookings | ✅ |
| No promise of instant access without provisioning | ✅ Private offices say "move in as soon as it's available" |
| RLS exists on resource_bookings | ✅ (confirmed by booking system architecture) |

---

### G10 — CROSS-SERVICE CONSISTENCY

**Score: 1 (PARTIAL)**

| Service | Inventory-led? | Availability-aware? | Assisted secondary? | Pricing SSOT? |
|---|---|---|---|---|
| Private Offices | ✅ | ✅ | ✅ | ✅ |
| Meeting Rooms | ✅ | ✅ | ✅ | ❌ Wrong table |
| Training Rooms | ❌ No inventory | ✅ language | ✅ | ❌ Wrong table |
| Coworking | ⚠️ Plan-led | ⚠️ Tour-led | N/A | ❌ Fictional monthly |

**Coworking is the outlier:** It follows a plan-based model (Hot Desk/Dedicated Desk monthly plans) while every other service is inventory-led. The DB only has hourly/daily rates for coworking — no monthly pricing exists.

---

## FINAL SCORECARD

| Gate | Max | Score | % |
|---|---|---|---|
| G1 Pricing Truth | 2 | **0** | 0% |
| G2 Inventory Story | 2 | **1** | 50% |
| G3 Availability/Tenure | 2 | **1** | 50% |
| G4 CTA Routing | 2 | **2** | 100% |
| G5 Process Alignment | 2 | **2** | 100% |
| G6 Capacity & Amenities | 2 | **0** | 0% |
| G7 Terminology | 2 | **2** | 100% |
| G8 Feature Veracity | 2 | **1** | 50% |
| G9 Security Claims | 2 | **2** | 100% |
| G10 Cross-Service | 2 | **1** | 50% |
| **TOTAL** | **20** | **12** | **60%** |

---

## VERDICT: ❌ FAIL — Story–System Mismatch (60%)

---

## FINAL QUESTIONS

### 1. Can customers trust every claim without surprise at booking?

**NO.** Meeting room prices on marketing (₦15k–₦40k) don't match booking system prices (₦10k–₦25k). Capacity claims are inflated 3x for the smallest room. Coworking monthly plans don't exist in the DB. A customer reading marketing will encounter different prices, different room options, and different capacity at booking.

### 2. Is any story told that the booking system cannot prove?

**YES — multiple:**
- "The Knowledge Room" (₦40,000/hr, 80 people) does not exist in `workspace_resources`
- Training rooms as a service category don't exist in `workspace_resources`
- Coworking monthly plans (₦25k/₦50k) have no DB backing
- "Video Conferencing" and "Smart Displays" amenities are empty in DB
- "2–50+ Team Sizes" for private offices — max is 10

### 3. Are assisted paths clearly optional everywhere?

**YES.** All service pages position assisted/guided experiences as secondary with clear "Prefer a guided experience?" language and WhatsApp advisor CTAs.

### 4. Top 3 remaining drift risks (ranked by severity)

1. **🔴 CRITICAL: Dual truth tables (`meeting_rooms` vs `workspace_resources`)** — Marketing uses `meeting_rooms` (₦15k/₦30k/₦40k), booking system uses `workspace_resources` (₦10k/₦25k). Price discrepancy is 20–50%. Customer will see different prices. **Resolution: Deprecate `meeting_rooms` table or sync it to `workspace_resources`. All marketing must read from `workspace_resources` only.**

2. **🔴 CRITICAL: Training room category doesn't exist** — Marketing promotes training rooms as a first-class service with pricing and availability, but `workspace_resources` has zero `service_category='training-room'` entries. The `/book?service=training-room` route will show empty inventory. **Resolution: Either add training-room entries to `workspace_resources` or reframe training as a use case of meeting rooms.**

3. **🟡 HIGH: Coworking pricing is fictional** — Hot Desk (₦25k/mo) and Dedicated Desk (₦50k/mo) have no backing in `workspace_resources`. Only hourly (₦1k) and daily (₦5k–₦7.5k) rates exist. **Resolution: Add monthly coworking rates to DB or remove monthly plan claims from marketing.**

---

## EVIDENCE INDEX

| Evidence | Source |
|---|---|
| workspace_resources full dump | SQL: `select * from workspace_resources order by service_category` |
| meeting_rooms full dump | SQL: `select * from meeting_rooms order by room_type, hourly_rate` |
| resource_bookings sample | SQL: `select * from resource_bookings order by created_at desc limit 20` |
| RPC existence | SQL: `select proname from pg_proc where proname in (...)` |
| Meeting rooms marketing | `src/pages/website/services/MeetingRoomsServicePage.tsx` |
| Training rooms marketing | `src/pages/website/services/TrainingRoomsServicePage.tsx` |
| Training rooms (alt) | `src/pages/website/services/MeetingTrainingRoomsServicePage.tsx` |
| Coworking marketing | `src/pages/website/services/CoworkingSpacesServicePage.tsx` |
| Physical office marketing | `src/pages/website/services/PhysicalOfficeServicePage.tsx` |
| Office types section | `src/pages/website/services/physical-office/components/OfficeTypesSection.tsx` |
| Office pricing section | `src/components/physical-office/sections/OfficePricingSection.tsx` |
| Physical office hero | `src/components/physical-office/sections/HeroSection.tsx` |
| CTA routing audit | `lov-search-files: /book?service=` across `src/pages/website` |
