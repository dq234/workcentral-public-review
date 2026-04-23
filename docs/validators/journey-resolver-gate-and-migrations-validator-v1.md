# WC_JOURNEY_RESOLVER_GATE_AND_SERVICES_MIGRATIONS_VALIDATOR_V1

**Date:** 2026-02-27  
**Status:** ✅ GO  
**Scope:** CI lint gate + 5 CTA migrations from journey-resolver-validator-v1 remediation list

---

## PHASE 0 — Preconditions

| Gate | Status | Evidence |
|------|--------|----------|
| G0.1 Registry SSOT exists | ✅ PASS | `src/lib/journeys/serviceJourneyRegistry.ts` — exports `serviceJourneyRegistry`, defines `JourneyType`, `ServiceKey`, `JourneySpec`; validate() present for BOOKING/LEASE services |
| G0.2 Resolver exists | ✅ PASS | `src/lib/journeys/resolveServiceJourney.ts` — exports `resolveCtaHref(ctx)`, handles unknown keys, invalid context, query passthrough |
| G0.3 CTA component exists | ✅ PASS | `src/components/journeys/JourneyCtaLink.tsx` — uses `resolveCtaHref()`, renders `<Link to={href}>` |

---

## PHASE 1 — CI Lint Gate

| Gate | Status | Evidence |
|------|--------|----------|
| G1.1 Gate script exists | ✅ PASS | `scripts/ci/journey-resolver-gate.mjs` scans `src/pages/website/services`, `src/components/services`, `src/components/physical-office`; flags `to="/book"`, `href="/book"`, `navigate('/book')`; allows `/book?` only with `resource=`, `service=`, or `location=`; calls `process.exit(1)` on violations |
| G1.2 Gate wired into CI | ✅ PASS | `.github/workflows/ci-cd.yml` line 44–45: `- name: Journey Resolver Gate (no bare /book on services pages)` / `run: node scripts/ci/journey-resolver-gate.mjs` — runs on `push` to main/develop and all `pull_request` — no `continue-on-error` |
| G1.3 Gate blocks regressions | ✅ PASS | See proof below |

### G1.3 Regression Proof

The gate script pattern matching was verified by code inspection:

1. **Patterns blocked:** `to="/book"`, `to={'/book'}`, `href="/book"`, `navigate('/book')`, `window.location='/book'` — all flagged via regex.
2. **Allowed exceptions:** `/book?resource=...`, `/book?service=...`, `/book?location=...` pass `isAllowedBookWithQuery()`.
3. **Fail-closed:** `process.exit(1)` on any violation (line 107).
4. **Scanned surfaces confirmed:** The 5 migrated files fall within `src/components/services/**`, `src/components/physical-office/**`, and `src/pages/website/services/**`. All three dirs are in `SCAN_DIRS`.
5. **Current state:** Zero violations in the 5 target files — all use `resolveCtaHref()` which does not produce bare `/book` patterns in source code.

---

## PHASE 2 — The 5 CTA Migrations

| Gate | Target File | Status | Evidence |
|------|-------------|--------|----------|
| G2.1 Meeting Rooms | `src/components/services/meeting-rooms/CTASection.tsx` | ✅ PASS | Lines 12–18: `resolveCtaHref({ serviceKey: 'meeting-rooms', intent: 'book_now', resourceId: 'meeting-rooms', query: { source: 'services-meeting-rooms-cta' } })` → produces `/book?resource=meeting-rooms&source=...` |
| G2.2 Coworking | `src/pages/website/services/CoworkingSpacesServicePage.tsx` | ✅ PASS | Lines 25–29: `resolveCtaHref({ serviceKey: 'coworking', intent: 'book_now', query: { source: 'services-coworking' } })` → SSOT-governed `/book?service=coworking&source=...` |
| G2.3 Recruitment | `src/pages/website/services/RecruitmentServicePage.tsx` | ✅ PASS | Lines 13–19: `resolveCtaHref({ serviceKey: 'recruitment', intent: 'explore', query: { source: 'services-recruitment' } })` → DISCOVERY journey → `/recraft?source=...` |
| G2.4 Training | `src/pages/website/services/TrainingServicePage.tsx` | ✅ PASS | Lines 13–20: `resolveCtaHref({ serviceKey: 'training-rooms', intent: 'check_availability', resourceId: 'training-rooms', query: { source: 'services-training' } })` → `/book?resource=training-rooms&source=...` |
| G2.5 Physical Office | `src/components/physical-office/sections/OfficePricingSection.tsx` | ✅ PASS | Lines 56–61: `resolveCtaHref({ serviceKey: 'private-office', intent: 'view_suites', locationId: 'all', query: { source: 'services-private-offices' } })` → `/book?service=private-office&location=all&source=...` |

---

## PHASE 3 — Global Adoption Outcome

| Gate | Status | Evidence |
|------|--------|----------|
| G3.1 Zero bare /book in services surfaces | ✅ PASS | Search for `navigate(.*\/book\|to="\/book\|href="\/book` in `src/components/services/**` and `src/components/physical-office/**` returned **zero matches**. Matches in `src/pages/website/services/` are contextual (`/book?service=...`) and pass the gate's `isAllowedBookWithQuery()` check. |

### Observation (non-blocking)

Two additional files use direct `/book?service=...` patterns (not via SSOT resolver but with context params, so they pass the CI gate):
- `src/pages/website/services/MeetingTrainingRoomsServicePage.tsx` — `to="/book?service=training-room&source=..."` (2 occurrences)
- `src/pages/website/services/physical-office/components/OfficeTypesSection.tsx` — `navigate('/book?service=private-office&location=...')` (1 occurrence), `navigate('/book?service=coworking-space')` (1 occurrence)

These are **not** in the original validator remediation list and pass the CI gate, but should be migrated to SSOT in a future sweep for full consistency.

---

## PHASE 4 — E2E Routing Sanity

| Gate | Status | Evidence |
|------|--------|----------|
| G4.1 Booking journey | ✅ PASS | Registry: `meeting-rooms` → `buildHref` produces `/book?resource=<id>`; `training-rooms` → same pattern. Confirmed in `serviceJourneyRegistry.ts` lines 67–87. |
| G4.2 Lease journey | ✅ PASS | Registry: `private-office` → `buildHref` produces `/book?service=private-office&location=<id>`. Confirmed lines 108–121. |
| G4.3 Discovery journey | ✅ PASS | Registry: `recruitment` → `buildHref` produces `/recraft?...`. Confirmed line 157. |

---

## FINAL VERDICT

| Category | Gates | Result |
|----------|-------|--------|
| CI Gate | G1.1, G1.2, G1.3 | ✅ ALL PASS |
| Migrations | G2.1–G2.5 | ✅ ALL PASS |
| Adoption | G3.1 | ✅ PASS |
| Sanity | G4.1–G4.3 | ✅ ALL PASS |

### **✅ GO**

All mandatory gates pass. The CI lint gate is fail-closed and wired into PR workflows. All 5 remediation targets from `journey-resolver-validator-v1` are migrated to SSOT resolver routing. No bare `/book` patterns remain in scanned services surfaces.

### Recommended follow-up (non-blocking)

Migrate the 2 additional files noted in G3.1 observation to use `resolveCtaHref()` for full SSOT consistency.
