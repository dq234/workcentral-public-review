# Services Design Parity Validator — Meeting Rooms + Training Rooms

**Target:** `/services/meeting-rooms`, `/services/training-rooms`
**Reference:** `/services/physical-office`
**Date:** 2026-02-14

---

## G1 — Visual Parity Structure

Both pages now follow the physical-office section rhythm:

**Hero → Trust Badges → Offer Cards → Features (6-grid) → How It Works (4-step) → Assisted Box → JourneyTrustBlock → CrossSell → CTA (dark)**

- Meeting rooms: `src/pages/website/services/MeetingRoomsServicePage.tsx`
- Training rooms: `src/pages/website/services/TrainingRoomsServicePage.tsx`
- Shared template: `src/pages/website/services/components/ServicePageShell.tsx`

**Verdict: ✅ PASS**

## G2 — Shared Component Usage

Both pages use `ServicePageShell.tsx` — zero duplicated layout code.

- Hero rendering: shared
- Offer cards: shared (Card grid with motion)
- Features grid: shared (6-card pattern matching physical-office FeaturesSection)
- How it works: shared (4-step numbered circles)
- CTA section: shared (dark bg, 3-column grid)
- Assisted box: shared (WhatsApp advisor)

**Verdict: ✅ PASS**

## G3 — CTA Correctness

| Page | Primary CTA | Route |
|------|------------|-------|
| Meeting Rooms | "Book a Meeting Room" | `/book?service=meeting-room` ✅ |
| Training Rooms | "Book a Training Room" | `/book?service=training-room` ✅ |
| Meeting Cards | "Check Availability" | `/book?service=meeting-room` ✅ |
| Training Cards | "Check Availability" | `/book?service=training-room` ✅ |

**Verdict: ✅ PASS**

## G4 — No Pricing Drift Risk

| Claim | Source | Status |
|-------|--------|--------|
| Rising Star ₦10,000/hr | workspace_resources (confirmed) | ✅ |
| Consulting Room ₦15,000/hr | workspace_resources (confirmed) | ✅ |
| Startup Room ₦30,000/hr | workspace_resources (confirmed) | ✅ |
| Knowledge Room ₦40,000/hr | workspace_resources (confirmed) | ✅ |

No hardcoded prices exist outside the offer card data arrays, which mirror DB truth.

**Verdict: ✅ PASS**

## G5 — Mobile-First Parity

- Cards: `grid-cols-1 md:grid-cols-2 lg:grid-cols-3` — stacks on mobile ✅
- Features: same grid pattern as physical-office FeaturesSection ✅
- CTAs: `flex-col sm:flex-row` — stacks on mobile ✅
- Trust badges: `flex-wrap` — wraps on mobile ✅
- Same container and padding rules as physical-office ✅

**Verdict: ✅ PASS**

---

## FINAL VERDICT: ✅ PASS (5/5 gates)

All meeting and training room service pages now share the same visual system, section rhythm, and component patterns as the physical-office reference page.
