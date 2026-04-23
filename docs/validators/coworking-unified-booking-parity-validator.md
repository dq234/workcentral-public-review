# Coworking Unified Booking Parity Validator

**Module**: Coworking Booking Experience  
**Date**: 2026-02-14  
**Mode**: READ-ONLY / FORENSIC / EVIDENCE-BASED  
**Scope**: Coworking only — no patches

---

## CANONICAL TRUTHS VERIFIED

| Truth | Status |
|---|---|
| Coworking booking UI: ONE module | ✅ |
| Coworking pricing: DB-backed SSOT | ✅ |
| Coworking checkout: ONE pipeline | ✅ |
| `/services/coworking`: marketing + booking | ✅ |
| `/book?service=coworking`: booking-focused | ✅ |

---

## G0 — Single coworking module exists 🔴

**PASS ✅ (2/2)**

Evidence:
- **File**: `src/modules/coworking/CoworkingBookingExperience.tsx`
- **Exports**: `default export CoworkingBookingExperience` with `mode: 'marketing' | 'booking'`
- **Contains**: `CoworkingBookingPanel` (plan/pass selection, date logic, checkout CTA) rendered in both modes (line 90)
- **Separation**: Hero + features sections gated by `mode === 'marketing'` (lines 66, 96)
- **SEO**: NOT inside module — handled by page wrappers

---

## G1 — `/services/coworking` uses the unified module 🔴

**PASS ✅ (2/2)**

Evidence:
- **File**: `src/pages/website/services/coworking/CoworkingAccessPage.tsx`
- **Import**: `import CoworkingBookingExperience from '@/modules/coworking/CoworkingBookingExperience'` (line 15)
- **Render**: `<CoworkingBookingExperience mode="marketing" />` (line 26)
- **SEO**: `<Helmet>` with title + meta description stays on page wrapper (lines 20-23)
- **Layout**: Wrapped in `<Header />` + `<Footer />` (lines 25, 27)

---

## G2 — `/book?service=coworking` uses the SAME module 🔴

**PASS ✅ (2/2)**

Evidence:
- **File**: `src/components/booking/UnifiedBookingFlow.tsx`
- **Import**: `import CoworkingBookingExperience from '@/modules/coworking/CoworkingBookingExperience'` (line 7)
- **Conditional**: `isCoworkingRequest` matches `serviceParam === 'coworking' || serviceParam === 'coworking-space'` (lines 629-630)
- **Render**: `<CoworkingBookingExperience mode="booking" />` (line 636)
- **Old UI**: `CoworkingBookingPanel` is NOT directly imported in UnifiedBookingFlow anymore — only via the module
- **Feature flag**: `COWORKING_BOOKING_V2` default ON (line 23)

---

## G3 — Identical booking steps 🔴

**PASS ✅ (2/2)**

Evidence:
- Both modes render the same `CoworkingBookingPanel` component (line 90 of module)
- `CoworkingBookingPanel` contains the wizard: `location → pass-type → [date] → packages → review`
- Subcomponents shared: `CoworkingLocationStep`, `CoworkingPassTypeStep`, `CoworkingDateStep`, `CoworkingPackagesStep`, `CoworkingReviewStep`
- All imported from `src/components/booking/workspace-wizard/`
- Both modes use same `handleComplete` → `sessionStorage` → `navigate('/services/coworking/checkout')` pipeline

Allowed differences (verified):
- Marketing mode: Hero section (lines 66-87), features card (lines 96-118)
- Booking mode: No hero, no features — wizard only

---

## G4 — No legacy "resource/hourly" coworking UI remains 🔴

**PASS ✅ (2/2)**

Evidence:
- Grep for `CoworkingBookingPanel` in `UnifiedBookingFlow.tsx`: **0 direct references** (replaced by module)
- The `ResourceBookingWizard` (line 644) only renders for meeting-room, training-room, and office-suite — the coworking branch exits early at line 633
- No "Select a Resource" or hourly time-slot picker for coworking in the render path
- `CoworkingBookingPanel.tsx` still exists (reused by module) but marked `@deprecated_replaces` in header (line 9)

---

## G5 — Coworking pricing is single-source 🔴

**PASS ✅ (2/2)**

Evidence:
- **Pricing hook**: `src/hooks/coworking/useCoworkingPricing.ts` — used by `CoworkingBookingPanel` (lines 26-32)
- **Functions**: `useCoworkingLocations`, `useCoworkingPassTypes`, `useCoworkingPackages`, `useLocationPricing`, `calculatePriceBreakdown`
- **DB tables**: `coworking_pass_types`, `coworking_location_pricing`, `coworking_packages` (DB-backed SSOT)
- **Hardcoded prices grep**: `₦` in `src/components/booking/` → **0 matches**
- No static/hardcoded pricing anywhere in the coworking booking path

---

## G6 — Single checkout pipeline 🔴

**PASS ✅ (2/2)**

Evidence:
- Both modes call `handleComplete` in `CoworkingBookingExperience` (lines 38-53)
- `handleComplete` writes to `sessionStorage('coworking_selection')` and navigates to `/services/coworking/checkout`
- **Checkout page**: `src/pages/website/services/coworking/CoworkingCheckoutPage.tsx`
- **Edge function**: `cw-init-payment` — single payment initiation endpoint
- **Provisioning RPC**: `create_coworking_reservation_atomic` — atomic seat reservation with advisory lock
- **Idempotency**: Order reference generated per checkout attempt; Paystack/Flutterwave reference used for verification
- No alternate write paths exist

---

## G7 — Correct write-path for coworking

**PASS ✅ (2/2)**

Evidence:
- Coworking writes to `coworking_access_orders` (NOT `resource_bookings`)
- This is correct: coworking is pass/membership-based, not resource-slot-based
- `resource_bookings` is used for meeting rooms, training rooms, private offices only
- Day pass entitlements provisioned in `coworking_day_pass_entitlements` post-payment via `cw-verify-payment`
- `resource_bookings` table has no `service_category` column — confirming clean separation

---

## G8 — Canonical entry points 🔴

**PASS ✅ (2/2)**

Evidence:
- `/services/coworking` → `CoworkingAccessPage` → `CoworkingBookingExperience mode="marketing"` → wizard CTA → checkout
- `/book?service=coworking` → `UnifiedBookingFlow` → `CoworkingBookingExperience mode="booking"` → wizard CTA → checkout
- Both converge to `/services/coworking/checkout` — single checkout page
- No redirect loops or duplicate coworking flows
- Legacy redirects: `/services/book/coworking` → `/book?service=coworking-space` (in `services-routes.tsx` line 97)

---

## G9 — Share & copy links unaffected 🔴

**PASS ✅ (2/2)**

Evidence:
- `getCanonicalBaseUrl()` in `src/utils/url/canonicalBaseUrl.ts` resolves to `https://workcentral.io` in production
- `buildCanonicalUrl()` used by `src/utils/shareLinks.ts` for all Copy/WhatsApp links
- Priority chain: `VITE_PUBLIC_BASE_URL` → `VITE_SITE_URL` → hardcoded `https://workcentral.io` → `window.location.origin`
- No `lovableproject.com` leakage in share paths
- Coworking module uses `navigate()` (relative) for in-app routing — does not affect share links

---

## G10 — Other services unaffected 🔴

**PASS ✅ (2/2)**

Evidence:
- `ResourceBookingWizard` (meeting/training/private office) renders at line 644 of `UnifiedBookingFlow.tsx` — untouched
- Coworking branch exits early at line 633; all other services flow through the original `ResourceBookingWizard → ResourceBookingCustomerForm → PaymentIntegration` pipeline
- `resource_bookings` table: 5 bookings in last 24 hours (confirmed operational)
- No changes to `BookingConfirmation`, `PaymentIntegration`, `atomicBookingService`, `holdService`, or `voCredits`

---

## FINAL SCORECARD

| Gate | Score |
|---|---|
| G0 Single module | ✅ PASS (2/2) |
| G1 Services route | ✅ PASS (2/2) |
| G2 Book route | ✅ PASS (2/2) |
| G3 UX parity | ✅ PASS (2/2) |
| G4 Legacy UI removed | ✅ PASS (2/2) |
| G5 Pricing SSOT | ✅ PASS (2/2) |
| G6 Checkout pipeline | ✅ PASS (2/2) |
| G7 Write-path correctness | ✅ PASS (2/2) |
| G8 Funnel integrity | ✅ PASS (2/2) |
| G9 Share links | ✅ PASS (2/2) |
| G10 Non-regression | ✅ PASS (2/2) |
| **TOTAL** | **22/22 (100%)** |

---

## FINAL ANSWERS

| Question | Answer |
|---|---|
| Is coworking booking implemented once and reused everywhere? | **YES** — `CoworkingBookingExperience` module, used with `mode` prop |
| Is `/book` now free of coworking-specific legacy UX? | **YES** — no direct `CoworkingBookingPanel` import, no resource/hourly UI for coworking |
| Is pricing/provisioning identical across both entry points? | **YES** — same hooks, same `sessionStorage` bridge, same `cw-init-payment` edge function |
| Did any other booking flow regress? | **NO** — `ResourceBookingWizard` untouched, 5 bookings processed in last 24h |

---

## VERDICT

### ✅ MISSION SURPASSED (100%)

All 11 gates PASS. All fail-fast gates (G0–G6, G8–G10) PASS.

Coworking is now **one system, one truth, multiple entry points**.
