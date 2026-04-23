# WC_JOURNEY_RESOLVER_VALIDATOR_V1

**Date:** 2026-02-27  
**Scope:** All CTA routing across marketing + services pages  
**Verdict:** 🟡 CONDITIONAL_GO

---

## Gate Results

| Gate | Description | Status | Evidence |
|------|-------------|--------|----------|
| **G0.1** | Registry exists (SSOT) | ✅ PASS | `src/lib/journeys/serviceJourneyRegistry.ts` — exports `serviceJourneyRegistry`, `JourneyType`, `ServiceKey`, `JourneySpec`. All 10 services have `journey`, `allowedIntents`, `buildHref`. `validate()` present on BOOKING (meeting/training/event) and LEASE (private-office/dedicated-desk). |
| **G0.2** | Resolver exists with guardrails | ✅ PASS | `src/lib/journeys/resolveServiceJourney.ts` — exports `resolveCtaHref(ctx)`. Handles unknown serviceKey → fallback `/book` + reason. Handles failed `validate()` → fallback + reason. Query param pass-through via `ctx.query`. |
| **G0.3** | Reusable CTA component | ✅ PASS | `src/components/journeys/JourneyCtaLink.tsx` — uses `resolveCtaHref()`, renders `<Link to={href}>`, supports `onResolveWarning` callback. |
| **G1.1** | BOOKING → resource-aware URLs | ✅ PASS | `meeting-rooms`, `training-rooms`, `event-space` → `/book?resource=<id>`. `validate()` requires `resourceId`. `coworking` is declared exception (no resourceId required). |
| **G1.2** | LEASE → location-aware URLs | ✅ PASS | `private-office` → `/book?service=private-office&location=<id>`. `dedicated-desk` → `/book?service=dedicated-desk&location=<id>`. `validate()` requires `locationId`. |
| **G1.3** | SUBSCRIPTION ≠ /book | ✅ PASS | `virtual-office` → `/services/virtual-office/subscribe`. `digital-tools` → `/solutions/business-management-software`. Neither routes to `/book`. |
| **G1.4** | DISCOVERY/QUOTE ≠ booking | ✅ PASS | `recruitment` → `/recraft`. `business-setup` → `/contact?service=business-setup`. |
| **G2.1** | Missing context → safe fallback | ✅ PASS | Resolver returns `{ ok: false, href: "/book", reason: "..." }`. Never throws. Never returns empty href. Verified by 18 unit tests. |
| **G2.2** | Query param preservation | ✅ PASS | `withQuery()` helper appends all `ctx.query` entries. UTM/source params verified in tests. |
| **G3.1** | No generic /book on services pages | 🟡 WARN | Resolver is used in `BookingPage.tsx`. However, **15 files** still contain hardcoded `to="/book"` or `navigate('/book')` without context. See remediation below. |
| **G3.2** | No duplicate routing logic | ✅ PASS | `BookingPage.tsx` delegates to `resolveCtaHref()`. No competing routing helpers found. |
| **G4.1** | Unit tests exist and pass | ✅ PASS | `src/lib/journeys/__tests__/journeyResolver.test.ts` — 18 tests, all passing. Covers: BOOKING resourceId, LEASE locationId, SUBSCRIPTION non-/book, DISCOVERY/QUOTE routing, unknown key fallback, intent validation, query param pass-through. |
| **G4.2** | Hardcoded /book lint gate | ❌ FAIL | No CI script scans for bare `to="/book"` on services pages. |

---

## Verdict Rationale

All **GO-condition gates** pass except **G3.1** which is a **WARN** (adoption gap, not architecture failure). The SSOT, resolver, component, fallbacks, and tests are all production-ready. The remaining hardcoded links are on non-services pages (dashboard, member hub, technology pages) where generic `/book` is acceptable, plus a few services pages that need migration.

---

## G3.1 Remediation — Hardcoded `/book` Links

### Services pages (should migrate to resolver):

| File | Line | Current | Recommended |
|------|------|---------|-------------|
| `src/components/services/meeting-rooms/CTASection.tsx` | 11 | `navigate('/spaces/meeting-rooms?source=...')` | Use `resolveCtaHref({ serviceKey: "meeting-rooms", resourceId, query: { source } })` |
| `src/pages/website/services/CoworkingSpacesServicePage.tsx` | 90+ | `navigate('/book?service=coworking')` | Use `resolveCtaHref({ serviceKey: "coworking" })` — functionally identical but SSOT-governed |
| `src/pages/website/services/RecruitmentServicePage.tsx` | 13 | `navigate('/book?type=recruitment')` | Use `resolveCtaHref({ serviceKey: "recruitment" })` → routes to `/recraft` |
| `src/pages/website/services/TrainingServicePage.tsx` | 13 | `navigate('/book?type=training')` | Use `resolveCtaHref({ serviceKey: "training-rooms", resourceId })` |
| `src/components/physical-office/sections/OfficePricingSection.tsx` | 54 | `navigate('/book?service=private-office&source=...')` | Use `resolveCtaHref({ serviceKey: "private-office", locationId })` |

### Acceptable generic `/book` links (no action needed):

| File | Reason |
|------|--------|
| `MemberDashboard.tsx` | Generic "Book a Space" entry point for authenticated users |
| `MemberBookingsCard.tsx` | Portal quick-action, not a service-specific CTA |
| `MyServicesHubPage.tsx` | Portal hub, generic entry |
| `PhysicalOfficeTab.tsx` | Dashboard tab, generic entry |
| `MobileBookingPage.tsx` | Mobile fallback |
| `routes/marketing/workspace-routes.tsx` | Route redirects (structural, not CTAs) |
| `AppPortal.tsx` | Route redirects |
| `ResourceBookingRedirect.tsx` | Fallback redirect |

### Technology/consulting pages (low priority):

| File | Reason |
|------|--------|
| `BizavestPage.tsx`, `WebDevelopmentPage.tsx`, `SaasImplementationPage.tsx`, `MobileDevelopmentPage.tsx` | "Schedule Demo" / "Consultation" CTAs — could migrate to QUOTE journey |
| `HRRecruitmentPage.tsx` | Should migrate to DISCOVERY journey |

---

## G4.2 Remediation — Lint Gate

Create a CI script that scans `src/pages/website/services/**` and `src/components/services/**` for bare `to="/book"` or `navigate('/book')` without query parameters. Add to `.github/workflows/ci-cd.yml` as a non-blocking warning initially.

---

## Artifacts

| Artifact | Path |
|----------|------|
| Registry (SSOT) | `src/lib/journeys/serviceJourneyRegistry.ts` |
| Resolver API | `src/lib/journeys/resolveServiceJourney.ts` |
| CTA Component | `src/components/journeys/JourneyCtaLink.tsx` |
| Unit Tests | `src/lib/journeys/__tests__/journeyResolver.test.ts` |
| This Validator | `docs/validators/journey-resolver-validator-v1.md` |
