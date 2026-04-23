# Marketing → Booking Consistency Validator

**Date:** 2026-02-14  
**Mode:** READ-ONLY · Evidence-based · Zero assumptions  
**Environment:** Test (hlfjigpwjrxxjowzealr)  
**Latest Migration:** `20260214004118_a748b8c0-17c8-4ee2-a5a5-0a7ef38e8837.sql`

---

## 0) SYSTEM MAP

### Marketing Pages Audited
| Page | File Path |
|------|-----------|
| Physical Office | `src/pages/website/services/PhysicalOfficeServicePage.tsx` |
| Physical Office - Office Types | `src/pages/website/services/physical-office/components/OfficeTypesSection.tsx` |
| Physical Office - Pricing | `src/components/physical-office/sections/OfficePricingSection.tsx` |
| Physical Office - Hero | `src/components/physical-office/sections/HeroSection.tsx` |
| Meeting Rooms (standalone) | `src/pages/website/services/MeetingRoomsServicePage.tsx` |
| Meeting/Training Rooms (combined) | `src/pages/website/services/MeetingTrainingRoomsServicePage.tsx` |
| Training Rooms (standalone) | `src/pages/website/services/TrainingRoomsServicePage.tsx` |
| Meeting/Training (enhanced) | `src/pages/website/services/MeetingTrainingRoomsPage.tsx` + `src/components/services/meeting-rooms/RoomTypes.tsx` |
| Coworking | `src/pages/website/services/CoworkingSpacesServicePage.tsx` |

### Booking Truth Sources
| Source | Evidence |
|--------|----------|
| `workspace_resources` | 25 private offices, 4 meeting rooms, 2 training rooms |
| `private_office_pricing_policy` | 5 tiers: daily/monthly/quarterly/bi_annual/annual |
| `resource_bookings` | Live booking records |
| `get_resource_availability` RPC | Server-side availability engine |
| `create_booking_hold` / `confirm_booking_from_hold` RPCs | Atomic booking lifecycle |

---

## G1 — PRICING CONSISTENCY (CRITICAL)

### DB Truth
```
Private Offices: MIN ₦250,000/month — MAX ₦700,000/month (25 suites)
Meeting Rooms:   ₦10,000/hr — ₦25,000/hr (4 rooms)
Training Rooms:  ₦30,000/hr — ₦40,000/hr (2 rooms)
```

### Private Office Pages

| Claim | File | Line | Status |
|-------|------|------|--------|
| `₦250,000 – ₦700,000` range per location | `OfficeTypesSection.tsx` | locationData array | ✅ Matches DB |
| `Prices from ₦250,000/month` | `OfficePricingSection.tsx` | L61 | ✅ Matches MIN(monthly_rate) |
| Meta: `from ₦250,000/month` | `PhysicalOfficeServicePage.tsx` | L45 | ✅ Matches DB |
| No universal ₦150K/₦300K claims | — | — | ✅ Removed in Phase 3.5 |

### Meeting Room Pages

| Claim | File | Line | Status |
|-------|------|------|--------|
| `From ₦5,000/hour` (small) | `MeetingRoomsServicePage.tsx` | L18 | ❌ **FAIL** — DB min is ₦10,000/hr (Rising Star Room) |
| `From ₦12,000/hour` (conference) | `MeetingRoomsServicePage.tsx` | L25 | ⚠️ No exact match — closest DB rate is ₦15,000/hr |
| `From ₦25,000/hour` (executive) | `MeetingRoomsServicePage.tsx` | L32 | ✅ Matches The Startup Room |
| `From ₦15,000/hour` | `MeetingTrainingRoomsServicePage.tsx` | L18 | ✅ Matches Consulting Room |
| RoomTypes.tsx dynamic pricing | `meeting-rooms/RoomTypes.tsx` | L47,67 | ✅ **DB-driven** via `fetchMeetingRooms()` |

### Training Room Pages

| Claim | File | Line | Status |
|-------|------|------|--------|
| `₦15,000/hour` (Workshop) | `TrainingRoomsServicePage.tsx` | L38 | ❌ **FAIL** — DB min is ₦30,000/hr (Harvest Room) |
| `₦35,000/hour` (Training Hall) | `TrainingRoomsServicePage.tsx` | L50 | ⚠️ Close but no exact match — DB has ₦40,000 |
| `₦25,000/hour` (Executive Training) | `TrainingRoomsServicePage.tsx` | L62 | ❌ **FAIL** — No training room at this rate |
| `₦50,000` Half-Day Package | `TrainingRoomsServicePage.tsx` | L77 | ⚠️ Not verifiable against DB (no package pricing table) |
| `₦85,000` Full-Day Package | `TrainingRoomsServicePage.tsx` | L83 | ⚠️ Not verifiable |
| `₦70,000/day` Multi-Day | `TrainingRoomsServicePage.tsx` | L89 | ⚠️ Not verifiable |
| `From ₦15,000/day` | `MeetingTrainingRoomsServicePage.tsx` | L18 | ❌ **FAIL** — daily rates not in DB; hourly min is ₦30K |

### Coworking Page

| Claim | File | Status |
|-------|------|--------|
| `₦5,000/day` | `CoworkingSpacesServicePage.tsx` L55 | ⚠️ No `coworking` in `workspace_resources` — unverifiable |
| `₦35,000/month` | `CoworkingSpacesServicePage.tsx` L43 | ⚠️ Unverifiable |
| `₦75,000/month` | `CoworkingSpacesServicePage.tsx` L57 | ⚠️ Unverifiable |

### Verdict: **PARTIAL (1/2)**
- Private office pricing: ✅ SSOT-aligned
- Meeting room standalone pages: ❌ Fictional prices (₦5,000/hr doesn't exist)
- Training room standalone pages: ❌ Fictional prices (₦15,000/hr doesn't exist)
- Coworking: ⚠️ No DB truth source for coworking pricing
- Enhanced MeetingTrainingRoomsPage (RoomTypes.tsx): ✅ DB-driven

---

## G2 — INVENTORY & AVAILABILITY TRUTH

### Private Offices
- OfficeTypesSection.tsx references 3 real locations with correct suite counts (15/5/5) ✅
- `availableNow` counts displayed per location ✅
- "Waitlist Open" badge for locations with 0 available ✅
- Routes to `/book?service=private-office&location={id}` ✅

### Meeting/Training Rooms
- RoomTypes.tsx (enhanced page) fetches real rooms via `fetchMeetingRooms()` ✅
- Standalone pages (`MeetingRoomsServicePage`, `TrainingRoomsServicePage`) use **hardcoded room types** that don't match DB inventory ❌
  - DB has: Rising Star Room, Consulting Room, Entrepreneur, Startup Room (meeting); Knowledge Room, Harvest Room (training)
  - Pages show: "Workshop Room", "Training Hall", "Executive Training Suite" — **these don't exist**

### Coworking
- Locations listed: Victoria Island, Ikeja GRA, Lekki Phase 1 ❌
- Real locations: Alaka Estate, Ilupeju, Ogunlana ❌
- No coworking inventory in `workspace_resources` ⚠️

### Verdict: **PARTIAL (1/2)**
- Private offices: ✅ Inventory-aligned
- Meeting/Training (enhanced page): ✅ DB-driven
- Meeting/Training (standalone pages): ❌ Fictional rooms
- Coworking: ❌ Wrong locations

---

## G3 — CTA ROUTING INTEGRITY

| CTA | Route | Correct? |
|-----|-------|----------|
| Private Office "View Available Suites" | `/book?service=private-office&location={id}` | ✅ |
| Private Office "View Available Private Offices" | `/book?service=private-office` | ✅ |
| Coworking "Book Coworking" | `/book?service=coworking-space` | ✅ |
| Meeting Room "Browse Meeting Rooms" | `/workspace-booking/meeting-rooms` | ⚠️ Different route pattern |
| Training Room "Book Now" | `/book?type=training-room` | ⚠️ Uses `type` not `service` param |
| Training Room "Book Training Room" | `/workspace-booking/training-rooms` | ⚠️ Different route pattern |
| RoomTypes "Book This Room" | `/spaces/meeting-rooms` or `/spaces/training-rooms` | ⚠️ Third route pattern |

### Verdict: **PARTIAL (1/2)**
- Private office CTAs: ✅ Consistent
- Meeting/Training: ⚠️ Three different route patterns (`/book?type=`, `/workspace-booking/`, `/spaces/`) — confusing

---

## G4 — PROCESS STORY ALIGNMENT

### Private Offices
- Primary path: "Browse & Book Online" → inventory-first flow ✅
- Secondary path: "Prefer a Guided Experience?" → WhatsApp advisor ✅
- "How it works" removed from primary flow ✅
- Tenure options visible (Monthly → Annual) ✅

### Meeting/Training Rooms
- No conflicting "apply first" language ✅
- Process is book-first across all pages ✅

### Coworking
- CTA says "Book a Tour" but routes to `/book?service=coworking-space` ⚠️
- Implied booking flow but no inventory exists ⚠️

### Verdict: **PASS (2/2)**
- No contradictions between "apply" vs "book" narratives
- Private office two-path model is clearly delineated

---

## G5 — TERMINOLOGY CONSISTENCY

| Term | Marketing Usage | Booking System Usage | Consistent? |
|------|----------------|---------------------|-------------|
| Private Office | ✅ Used correctly | ✅ `service_category='private-office'` | ✅ |
| Suite | ✅ "numbered suites" | ✅ Suite 100-114, 200-204, 300-304 | ✅ |
| Executive Suite | ❌ Removed from physical-office page | N/A in DB | ✅ Correctly removed |
| Workshop Room | ❌ Used on standalone pages | ❌ Not in DB | ❌ |
| Training Hall | ❌ Used on standalone pages | ❌ Not in DB | ❌ |
| Meeting Room | ✅ Generic term | ✅ `service_category='meeting-room'` | ✅ |

### Verdict: **PARTIAL (1/2)**
- Private office terminology: ✅ Perfect
- Meeting/Training standalone pages use fictional room names

---

## G6 — FEATURE CLAIM VERACITY

| Claim | System Evidence | Verified? |
|-------|----------------|-----------|
| "Flexible lease terms" | `private_office_pricing_policy` with 5 tenure tiers | ✅ |
| "Live availability" | `get_resource_availability` RPC | ✅ |
| "Book online" | `create_booking_hold` + `confirm_booking_from_hold` RPCs | ✅ |
| "24/7 access" | Not verifiable via DB | ⚠️ Operational claim |
| "Save up to 10% on annual" | `discount_rate=0.10` for annual tenure | ✅ |
| "25 suites across 3 locations" | `SELECT COUNT(*) = 25` | ✅ |

### Verdict: **PASS (2/2)**
- All system-verifiable feature claims are true

---

## G7 — SECURITY & ACCESS CLAIMS

| Claim | Reality | OK? |
|-------|---------|-----|
| No cross-user visibility implied | RLS enforces workspace/user scoping | ✅ |
| "Secure your suite with instant hold" | `create_booking_hold` with `FOR UPDATE` locking | ✅ |
| No "instant access" promise | Move-in tied to `available_from` dates | ✅ |

### Verdict: **PASS (2/2)**

---

## G8 — CROSS-SERVICE CONSISTENCY

| Service | Data Source | Inventory-Led? | Pricing Model |
|---------|-----------|----------------|---------------|
| Private Office | `workspace_resources` + `private_office_pricing_policy` | ✅ Yes | ✅ DB-backed ranges |
| Meeting Rooms (enhanced page) | `fetchMeetingRooms()` → DB | ✅ Yes | ✅ DB-driven |
| Meeting Rooms (standalone) | Hardcoded array | ❌ No | ❌ Fictional |
| Training Rooms (standalone) | Hardcoded array | ❌ No | ❌ Fictional |
| Coworking | No DB backing | ❌ No | ❌ Unverifiable |

### Verdict: **PARTIAL (1/2)**
- Private offices and enhanced meeting page are inventory-led
- Standalone meeting/training pages and coworking are plan-led with fictional data

---

## FINAL SCORECARD

| Gate | Description | Score | Max |
|------|------------|-------|-----|
| G1 | Pricing Consistency | 1 | 2 |
| G2 | Inventory & Availability Truth | 1 | 2 |
| G3 | CTA Routing Integrity | 1 | 2 |
| G4 | Process Story Alignment | 2 | 2 |
| G5 | Terminology Consistency | 1 | 2 |
| G6 | Feature Claim Veracity | 2 | 2 |
| G7 | Security & Access Claims | 2 | 2 |
| G8 | Cross-Service Consistency | 1 | 2 |
| **TOTAL** | | **11** | **16** |

**Raw Score: 11/16 = 68.75%**

**Weighted Score: 68.75%**

---

## VERDICT: ⚠️ Conditional (60–74% band)

### Why not 90%?

The **private office page is fully SSOT-aligned** (would score 95%+ alone). However, the broader marketing surface has significant drift:

1. **Meeting/Training standalone pages** contain fictional room names and prices that don't exist in `workspace_resources`
2. **Coworking page** references wrong locations (Victoria Island, Ikeja, Lekki vs. real: Alaka, Ilupeju, Ogunlana)
3. **CTA routing** uses 3 different patterns for meeting/training bookings

---

## FINAL QUESTIONS

### 1. Can a customer trust every pricing and availability claim on marketing pages?
**No.** Private office claims are trustworthy. Meeting room standalone pages claim ₦5,000/hr (DB min is ₦10,000/hr). Training room pages claim ₦15,000/hr (DB min is ₦30,000/hr). Coworking locations are entirely fictional.

### 2. Is there any story told on marketing that the booking system cannot prove?
**Yes:**
- "Workshop Room" / "Training Hall" / "Executive Training Suite" — none exist in DB
- Coworking at Victoria Island / Ikeja GRA / Lekki Phase 1 — no such locations
- Training packages at ₦50K/₦85K/₦70K — no package pricing table exists

### 3. Are assisted paths clearly optional and not misleading?
**Yes.** On the private office page, the assisted leasing path is clearly secondary and labeled "Prefer a Guided Experience?" ✅

### 4. Top 3 Remaining Story–System Risks

| # | Risk | Severity | Effort |
|---|------|----------|--------|
| 1 | **Training room standalone page has 100% fictional pricing & rooms** — every price and room name is invented | 🔴 Critical | Medium — rewrite to use DB data or remove |
| 2 | **Meeting room standalone page claims ₦5,000/hr** — 50% below actual DB minimum | 🔴 Critical | Low — update hardcoded prices |
| 3 | **Coworking page lists wrong locations** — customer would show up at non-existent addresses | 🟠 High | Medium — either add coworking to `workspace_resources` or remove location claims |

---

## PATH TO 90%

To reach "Consistent & Trustworthy":
1. **Retire or rewrite** `MeetingRoomsServicePage.tsx` and `TrainingRoomsServicePage.tsx` to use DB-driven pricing (like `RoomTypes.tsx` already does)
2. **Fix coworking locations** to match real locations or remove specific addresses
3. **Unify CTA routes** to a single pattern (`/book?service=...`)
4. **Add coworking resources** to `workspace_resources` to back pricing claims
