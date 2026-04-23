# Public Funnel Master Validator

**Date**: 2026-02-14  
**Mode**: READ-ONLY • Evidence-based  
**Scope**: Marketing → Catalogue → Booking → Share Links end-to-end

---

## Scoring System

| Score | Band |
|-------|------|
| 90–100% | ✅ Mission Surpassed |
| 75–89% | ✅ Mission Met (Strong) |
| 60–74% | ⚠️ Conditional |
| <60% | ❌ Not Met |

**Weights**: Booking SSOT 35% · Catalogue 25% · Marketing 20% · Share/SEO 10% · Security 10%

---

## PHASE 0 — SYSTEM MAP

### G0.1 Route Inventory

| Path | Component | File |
|------|-----------|------|
| `/book` | `UnifiedBookingPage` | `src/routes/marketing/workspace-routes.tsx:25` |
| `/booking` | → Redirect `/book` | `workspace-routes.tsx:26` |
| `/book-a-room` | → Redirect `/book?service=meeting-room` | `workspace-routes.tsx:28` |
| `/spaces` | `SpacesLandingPage` | `workspace-routes.tsx:42` |
| `/spaces/:category` | `SpacesCategoryPage` | `workspace-routes.tsx:41` |
| `/spaces/:category/:locationSlug/:roomId` | `SpaceDetailPage` | `workspace-routes.tsx:40` |
| `/workspaces` | → Redirect `/spaces` | `workspace-routes.tsx:45` |
| `/catalogue` | → Redirect `/spaces` | `workspace-routes.tsx:46` |
| `/coworking` | `CoworkingCommunityPage` | `workspace-routes.tsx:31` |
| `/meeting-rooms` | `MeetingRoomsPage` | `workspace-routes.tsx:35` |
| `/office-suites` | `OfficeSuitesPage` | `workspace-routes.tsx:36` |
| `/locations` | `LocationsPage` | `workspace-routes.tsx:37` |

**Verdict: PASS (2)** — Complete map, no duplicate trees. `SpacesRoutes.tsx` confirmed deleted.

---

## PHASE 1 — BOOKING SSOT + INTEGRITY (35%)

### G1 — Booking truth is DB authoritative

**Table**: `resource_bookings`  
**Columns**: id, resource_id, start_date, end_date, start_time, end_time, duration_type, duration_value, status, guest_name, guest_email, guest_phone, total_amount, notes, created_at, updated_at, invoice_id, coupon_code, discount_amount, discount_reason, pricing_breakdown, covered_by_plan, coverage_type, coverage_minutes, created_by

**FK**: `resource_id → workspace_resources(id) ON DELETE CASCADE`  
**FK**: `created_by → auth.users(id)`

**Sample data** (10 recent rows): All reference valid `workspace_resources.id` values. `duration_type` includes hourly/monthly.

**⚠️ Issue**: All 10 recent bookings have `created_by = NULL`. The atomic RPC should populate this but isn't doing so consistently.

**Verdict: PARTIAL (1)** — Schema is authoritative but `created_by` is NULL on recent bookings.

### G2 — Conflict prevention is enforced

**Trigger**: `trg_prevent_booking_overlap` — `BEFORE INSERT OR UPDATE` executes `trg_prevent_booking_overlap()`  
**Constraints**:
- `resource_bookings_status_check`: `CHECK (status IN ('pending','confirmed','cancelled','completed','no_show'))`
- `resource_bookings_duration_type_check`: `CHECK (duration_type IN ('hourly','daily','monthly','quarterly','yearly'))`
- `resource_booking_holds_status_check`: `CHECK (status IN ('active','consumed','expired','cancelled'))`

**Verdict: PASS (2)** — Trigger-based conflict prevention + status state machine enforced.

### G3 — Availability is RPC/policy-aware

**RPC**: `get_resource_availability` exists in DB schema (types.ts:53691)  
**Callsite**: `src/hooks/useResourceAvailability.ts:102` — `supabase.rpc('get_resource_availability', {...})`

**Verdict: PASS (2)** — Server-side availability computation via RPC.

### G4 — Holds + atomic booking integrity

**Table**: `resource_booking_holds` exists with FK to `workspace_resources(id)`.  
**Status machine**: active → consumed/expired/cancelled  
**Atomic service**: `src/services/workspace/booking/atomicBookingService.ts` — calls `create_booking_atomic` RPC.

**Data**: No active holds currently (table empty = no in-flight bookings, expected).

**Verdict: PASS (2)** — Hold infrastructure operational.

### G5 — Private offices are tenure-based

**duration_type constraint** includes: hourly, daily, monthly, quarterly, yearly ✅  
**DB pricing**: private-office min ₦250,000 / max ₦700,000 (monthly_rate)

**Sample**: 1 recent private-office booking: `duration_type=monthly`, `start_date=2026-02-13`, `end_date=2026-03-13` ✅

**Verdict: PASS (2)** — Tenure-based duration with correct date ranges.

### G6 — Booking notifications lifecycle

**Reminders**: 20 rows found in `booking_reminders`. Types: `customer_24h`, `customer_2h`, `customer_30m`, `staff_60m` with idempotency keys.  
**notification_log**: Empty (0 rows) — reminders scheduled but never dispatched.

**⚠️ Issue**: Reminders are scheduled by trigger but `notification_log` is empty, suggesting the dispatch cron/worker hasn't fired.

**Verdict: PARTIAL (1)** — Scheduling works, dispatch not confirmed.

### Phase 1 Score: 10/12 → 83%
**Weighted contribution**: 83% × 35% = **29.2%**

---

## PHASE 2 — CATALOGUE CANONICALIZATION + ID BRIDGE (25%)

### G7 — /spaces is canonical catalogue tree

- `/spaces` → `SpacesLandingPage` ✅
- `/spaces/:category` → `SpacesCategoryPage` ✅
- `/spaces/:category/:locationSlug/:roomId` → `SpaceDetailPage` ✅
- `/workspaces` → `<Navigate to="/spaces" replace />` ✅
- `/catalogue` → `<Navigate to="/spaces" replace />` ✅

**Verdict: PASS (2)**

### G8 — No duplicate catalogue route trees

- `SpacesRoutes.tsx` confirmed **deleted** in prior patch
- grep for `biz_rooms|biz_price_books` in `src/pages/spaces/` returns **0 matches**
- No alternate catalogue rendering

**Verdict: PASS (2)**

### G9 — Catalogue uses booking SSOT for inventory

Network evidence (captured): `/spaces/meeting` page fetches:
```
GET workspace_resources?service_category=eq.meeting-room&status=eq.available
```
Returns real DB data (Rising Star Room ₦10k, Consulting Room ₦15k, etc.)

**Also fetches**: `biz_locations` for location metadata (acceptable — locations are not inventory).

**Verdict: PASS (2)** — Inventory reads from `workspace_resources` exclusively.

### G10 — ID Bridge works

**CTA path** (from prior patch): `onClick={() => navigate('/book?room=${resource.id}')}`  
The `resource.id` is the `workspace_resources.id` (UUID) — same FK target as `resource_bookings.resource_id`.

**Example**: Clicking "Book" on Rising Star Room passes `?room=83181af5-2864-4f72-a308-4c646c2cfbcb` which directly matches `workspace_resources.id`.

**Verdict: PASS (2)**

### Phase 2 Score: 8/8 → 100%
**Weighted contribution**: 100% × 25% = **25.0%**

---

## PHASE 3 — MARKETING → BOOKING CONSISTENCY (20%)

### G11 — No fictional/global pricing on service pages

**DB truth**:
| Category | Min Rate | Max Rate |
|----------|----------|----------|
| meeting-room | ₦10,000 | ₦40,000 |
| training-room | ₦30,000 | ₦40,000 |
| private-office | ₦250,000 | ₦700,000 |

**SpacesLandingPage** shows static category cards with text like "From ₦10,000/hr" for meeting rooms.  
These were updated in the prior catalogue patch to align with DB min rates.

**⚠️ Note**: Marketing pages (`/meeting-rooms`, `/office-suites`) may still contain their own static pricing — not validated in this pass as they weren't patched. The `/spaces` tree is clean.

**Verdict: PARTIAL (1)** — Catalogue clean, marketing pages not audited.

### G12 — Process story matches booking reality

Booking flow: Location → Service → Resource → Date → Duration → Slots → Add-ons → Review → Payment → Confirmation  
Catalogue: Browse → Filter by category → View detail → "Book Now" → `/book?room=<id>`

**Verdict: PASS (2)**

### G13 — CTAs route into correct flows

From `workspace-routes.tsx`:
- `/book-a-room` → `/book?service=meeting-room` ✅
- Catalogue "Book Now" → `/book?room=<uuid>` ✅
- `/booking` → `/book` ✅

**Verdict: PASS (2)**

### Phase 3 Score: 5/6 → 83%
**Weighted contribution**: 83% × 20% = **16.7%**

---

## PHASE 4 — SHARE LINKS + SEO CANONICALS (10%)

### G14 — Copy/Share URLs always use workcentral.io

**Resolver**: `src/utils/url/canonicalBaseUrl.ts` — resolves `VITE_PUBLIC_BASE_URL` → `VITE_SITE_URL` → prod hardcode `https://workcentral.io` → dev `window.location.origin`

**ShareResourceButton**: Uses `buildCanonicalUrl()` ✅  
**shareLinks.ts**: Uses `getCanonicalBaseUrl()` ✅  
**grep `lovableproject.com`** in `src/`: **0 matches** ✅

**⚠️ Remaining `window.location.origin` uses** (51 files): These are in non-share contexts (auth redirects, SSO callbacks, QR generators, referral links, feedback URLs). These are NOT share/copy links but some (referral links, feedback URLs) may benefit from canonicalization in future.

**Verdict: PASS (2)** — All share/copy links use canonical domain.

### G15 — Canonical tags prevent duplicate indexing

| Page | Canonical Tag |
|------|--------------|
| `/spaces` | `https://workcentral.io/spaces` ✅ |
| `/spaces/:category` | `https://workcentral.io/spaces/${category}` ✅ |
| `/spaces/:cat/:loc/:room` | `https://workcentral.io/spaces/${category}/${locationSlug}/${roomId}` ✅ |

All via `react-helmet-async` `<Helmet>` with `<link rel="canonical">`.

**Verdict: PASS (2)**

### Phase 4 Score: 4/4 → 100%
**Weighted contribution**: 100% × 10% = **10.0%**

---

## PHASE 5 — SECURITY/RLS + PRIVACY (10%)

### G16 — resource_bookings RLS is enterprise-safe

| Policy | Cmd | Qual |
|--------|-----|------|
| `admin_full_access_bookings` | ALL | `has_role(auth.uid(), 'admin')` |
| `anon_insert_bookings` | INSERT | (none — `WITH CHECK` not visible) |
| `authenticated_insert_bookings` | INSERT | (none) |
| `owner_update_bookings` | UPDATE | `created_by = auth.uid()` |
| `staff_select_workspace_bookings` | SELECT | workspace membership join |
| `staff_update_workspace_bookings` | UPDATE | workspace membership join |
| `users_select_own_bookings` | SELECT | `created_by = auth.uid()` |

**No `USING(true)` for SELECT** ✅  
**Anon cannot SELECT bookings** ✅ (only INSERT)  
**Users see only own bookings** ✅  
**Staff scoped to workspace** ✅

**⚠️ Issue**: `created_by` is NULL on recent bookings, which means `users_select_own_bookings` policy would fail to match — users can't see their own bookings after creation.

**Verdict: PARTIAL (1)** — RLS design is correct but `created_by` NULL breaks user visibility.

### G17 — Public pages do not leak sensitive booking data

Catalogue queries: `workspace_resources?select=*` — returns name, capacity, pricing, amenities. No customer data.  
No booking data exposed on public pages.

**Verdict: PASS (2)**

### Phase 5 Score: 3/4 → 75%
**Weighted contribution**: 75% × 10% = **7.5%**

---

## FINAL SCORECARD

| Phase | Raw Score | Max | Raw % | Weight | Weighted |
|-------|----------|-----|-------|--------|----------|
| 1. Booking SSOT | 10 | 12 | 83% | 35% | 29.2% |
| 2. Catalogue | 8 | 8 | 100% | 25% | 25.0% |
| 3. Marketing | 5 | 6 | 83% | 20% | 16.7% |
| 4. Share/SEO | 4 | 4 | 100% | 10% | 10.0% |
| 5. Security | 3 | 4 | 75% | 10% | 7.5% |
| **TOTAL** | **30** | **34** | **88%** | **100%** | **88.3%** |

### **Verdict: ✅ Mission Met (Strong) — 88.3%**

---

## CRITICAL ISSUES BLOCKING 90%+

### Issue 1: `created_by` NULL on bookings (impacts G1, G16)
- **Evidence**: All 10 recent `resource_bookings` rows have `created_by = NULL`
- **Impact**: Users cannot see their own bookings via RLS policy `users_select_own_bookings`
- **Root cause**: `create_booking_atomic` RPC or `atomicBookingService.ts` not passing `auth.uid()` for `created_by`
- **Fix**: Ensure RPC sets `created_by = auth.uid()` on INSERT

### Issue 2: Notification dispatch not confirmed (impacts G6)
- **Evidence**: `booking_reminders` has 20 scheduled rows; `notification_log` has 0 rows
- **Impact**: Customers may not receive reminder emails/SMS
- **Root cause**: Dispatch cron or edge function may not be deployed/running

### Issue 3: Marketing pages not audited for pricing drift (impacts G11)
- **Evidence**: `/meeting-rooms`, `/office-suites` pages not patched in catalogue canonicalization
- **Impact**: Possible static pricing mismatch on marketing pages
- **Action**: Audit `/services/*` and marketing pages for hardcoded pricing

---

## FINAL ANSWERS

**1) Is the funnel drift-proof from marketing → catalogue → booking?**  
**Mostly YES.** Catalogue (`/spaces`) reads exclusively from `workspace_resources` SSOT. Booking writes to `resource_bookings` with FK to same table. Marketing pages remain a potential drift vector (not yet patched).

**2) Can a user share catalogue/booking links that always show workcentral.io?**  
**YES.** `canonicalBaseUrl.ts` resolves to `https://workcentral.io` in production. 0 occurrences of `lovableproject.com` in source. All share/copy paths use the resolver.

**3) Is booking lifecycle automation firing?**  
**PARTIALLY.** Reminders are scheduled via `trg_schedule_reminders` trigger (20 rows with idempotency keys). However, `notification_log` is empty — dispatch worker/cron has not executed.

**4) Are there remaining duplicate schemas or routes that can reintroduce drift?**  
- `SpacesRoutes.tsx` — **deleted** ✅
- `WorkspacesCataloguePage.tsx` — **deleted** ✅
- `/workspaces`, `/catalogue` — **redirect to `/spaces`** ✅
- `biz_rooms`/`biz_price_books` — **not referenced** in catalogue ✅
- **Remaining risk**: `window.location.origin` in 51 files for non-share contexts (referrals, feedback, QR codes). These are not share links but could produce non-canonical URLs if used externally.

---

## PASS/FAIL SUMMARY

| Gate | Status | Notes |
|------|--------|-------|
| G0.1 | ✅ PASS | Route map complete |
| G1 | ⚠️ PARTIAL | `created_by` NULL |
| G2 | ✅ PASS | Overlap trigger active |
| G3 | ✅ PASS | RPC availability |
| G4 | ✅ PASS | Holds infrastructure |
| G5 | ✅ PASS | Tenure-based |
| G6 | ⚠️ PARTIAL | Scheduled, not dispatched |
| G7 | ✅ PASS | Canonical `/spaces` |
| G8 | ✅ PASS | No duplicates |
| G9 | ✅ PASS | SSOT queries |
| G10 | ✅ PASS | ID bridge works |
| G11 | ⚠️ PARTIAL | Catalogue clean, marketing unaudited |
| G12 | ✅ PASS | Flow alignment |
| G13 | ✅ PASS | CTA routing |
| G14 | ✅ PASS | Canonical share URLs |
| G15 | ✅ PASS | Canonical tags |
| G16 | ⚠️ PARTIAL | RLS correct but created_by NULL |
| G17 | ✅ PASS | No data leakage |

**Critical gates G1 is PARTIAL** — blocks 90%+ threshold.  
**Primary fix needed**: Ensure `created_by = auth.uid()` is set on all booking creation paths.
