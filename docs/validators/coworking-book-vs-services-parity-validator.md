# Coworking /book vs /services Parity Validator

**Module**: Coworking Booking Experience  
**Date**: 2026-02-14  
**Scope**: Ensure `/services/coworking` and `/book?service=coworking` render the same booking module

---

## G1 — One coworking module used in both routes

**PASS** ✅

Evidence:
- `/services/coworking` → `src/pages/website/services/coworking/CoworkingAccessPage.tsx` imports `CoworkingBookingExperience` with `mode="marketing"`
- `/book?service=coworking` → `src/components/booking/UnifiedBookingFlow.tsx` renders `CoworkingBookingExperience` with `mode="booking"`
- Both import from `src/modules/coworking/CoworkingBookingExperience.tsx`
- The module delegates all booking logic to `CoworkingBookingPanel` (`src/components/booking/CoworkingBookingPanel.tsx`)

## G2 — UX parity

**PASS** ✅

Evidence:
- Both routes render `CoworkingBookingPanel` (wizard: location → pass → date → packages → review)
- No old "Select Resource / Duration hourly" coworking UI remains in the `/book` render path for coworking
- The only difference: marketing mode adds hero section + features card; booking mode is wizard-only

## G3 — Pricing truth identical

**PASS** ✅

Evidence:
- Both routes use `useCoworkingLocations`, `useCoworkingPassTypes`, `useCoworkingPackages`, `useLocationPricing` from `src/hooks/coworking/useCoworkingPricing.ts`
- `calculatePriceBreakdown` is the single SSOT price calculator
- No hardcoded coworking prices exist in `/book` files

Grep verification:
```
grep -r "hardcoded\|₦.*cowork" src/components/booking/UnifiedBookingFlow.tsx → no matches
```

## G4 — Single provisioning pipeline

**PASS** ✅

Evidence:
- Both routes store selection in `sessionStorage` key `coworking_selection` and navigate to `/services/coworking/checkout`
- Checkout page (`CoworkingCheckoutPage.tsx`) calls `cw-init-payment` edge function
- Edge function calls `create_coworking_reservation_atomic` RPC for inventory enforcement
- Single pipeline, no alternate write paths

## G5 — Non-regression

**PASS** ✅

Evidence:
- Meeting room, training room, and private office flows remain in `UnifiedBookingFlow.tsx` → `ResourceBookingWizard`
- Coworking branch is isolated by `isCoworkingRequest` flag check
- No changes to `ResourceBookingWizard`, `EnhancedBookingWizard`, or office booking components

---

## Verdict: ✅ PASS (G1–G5 all PASS)

All coworking booking UI now flows through a single module (`CoworkingBookingExperience`) with mode-based rendering. No duplicate logic, no pricing drift, single checkout pipeline.
