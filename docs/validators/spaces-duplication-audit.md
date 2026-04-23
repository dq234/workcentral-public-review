# `/spaces` and `/spaces/*` Duplication Audit

**Date:** 2026-02-14  
**Mode:** READ-ONLY / FORENSIC  
**Auditor:** Principal Solutions Architect

---

## PHASE 0 — SYSTEM MAP

### A) Route Inventory

| Path | Component | Layout | Data Source | Purpose |
|------|-----------|--------|-------------|---------|
| `/spaces` | `SpacesLandingPage` | `WebsiteLayout` | **Static hardcoded** categories array | Category index (discovery hub) |
| `/spaces/:category` | `SpacesCategoryPage` | `WebsiteLayout` | `biz_rooms` + `biz_locations` + `biz_services` + `biz_price_books` via `CatalogueGrid` | Filterable room catalogue per category |
| `/spaces/:category/:locationSlug/:roomId` | `SpaceDetailPage` | `WebsiteLayout` | `biz_rooms` joined with `biz_locations`, `biz_services`, `biz_price_books` | Individual room detail + booking CTA |
| `/workspaces` | `WorkspacesCataloguePage` | (none—has own Header) | `useOfficeSuites` + `useWorkspaceLocations` hooks (different tables) | **DUPLICATE** catalogue with search/filter |
| `/catalogue` | `WorkspacesCataloguePage` | (none—has own Header) | Same as `/workspaces` | **ALIAS** for `/workspaces` |

**Route definitions found in TWO places (duplication risk):**
1. `src/routes/SpacesRoutes.tsx` — standalone `<Route>` elements
2. `src/routes/marketing/workspace-routes.tsx` — `RouteObject[]` array

Both define `/spaces`, `/spaces/:category`, `/spaces/:category/:locationSlug/:roomId` identically. **The SpacesRoutes.tsx file may be dead code** if workspace-routes.tsx is the active registration.

### B) Alias/Redirect Inventory

| Path | Redirects To | Evidence |
|------|-------------|----------|
| `/booking` | `/book` | `workspace-routes.tsx:28` |
| `/unified-booking` | `/book` | `workspace-routes.tsx:28` |
| `/book-a-room` | `/book?service=meeting-room` | `workspace-routes.tsx:29` |
| `/office-suites` | `/spaces/private_office` | `services-routes.tsx:91` |
| `/coworking-spaces` | CoworkingCommunityPage | `workspace-routes.tsx:33` |

### C) Service Marketing Pages (Separate from `/spaces`)

| Path | Component | Purpose |
|------|-----------|---------|
| `/services/meeting-rooms` | `MeetingRoomsServicePage` | Marketing/sales page for meeting rooms |
| `/services/training-rooms` | `TrainingRoomsServicePage` | Marketing/sales page for training rooms |
| `/services/coworking` | `CoworkingSpacesServicePage` | Marketing/sales page for coworking |
| `/services/physical-office` | `PhysicalOfficeServicePage` | Marketing/sales page for offices |

---

## PHASE 1 — CONTENT & UX DUPLICATION AUDIT

### G1 — Content Equivalence

#### `/spaces` (SpacesLandingPage) vs `/workspaces` (WorkspacesCataloguePage)

| Aspect | `/spaces` | `/workspaces` | Verdict |
|--------|-----------|---------------|---------|
| Hero | "Find Your Perfect Workspace" + hero image | "Premium Workspace Catalogue" + gradient | Different styling, **same purpose** |
| Categories | 4 cards (coworking, meeting, training, private_office) | 4 cards (same 4 categories) | **DUPLICATE** |
| Pricing | Static: ₦1,000, ₦10,000, ₦15,000, ₦200,000 | Static: ₦1,000, ₦7,000, ₦30,000, ₦80,000 | **CONFLICTING** |
| Location tiles | 3 locations (Ogunlana, Alaka, Ilupeju) | None (filter-based) | Different |
| Featured items | None | DB-backed workspace grid | `/workspaces` richer |
| CTA targets | `/spaces/:category` | `/spaces/:category` | Both route to same place |

**G1 Verdict: ❌ FAIL — Same purpose, duplicated, with CONFLICTING pricing claims**

The `/spaces` page claims training rooms "From ₦15,000" and meeting rooms "₦10,000". The `/workspaces` page claims meeting rooms "₦7,000" and training "₦30,000". Neither is provably correct from `biz_price_books`.

#### `/spaces` vs `/services/*` Pages

| Aspect | `/spaces` | `/services/*` | Verdict |
|--------|-----------|---------------|---------|
| Purpose | **Discovery catalogue** → browse rooms | **Marketing/sales** → explain value → book | **Distinct** |
| Data | Static categories → routes to `CatalogueGrid` | Static copy aligned to `workspace_resources` | Different intent |
| CTA | `/spaces/:category` (browse) | `/book?service=X` (book directly) | Different flows |
| SEO | No `<Helmet>` metadata | Full SEO metadata | `/services/*` more SEO-mature |

**Verdict: ✅ PASS — `/spaces` = browse catalogue, `/services/*` = marketing pages. These are legitimately distinct.**

### G2 — Data Source Equivalence (SSOT Check)

**Critical finding: THREE separate data systems exist**

| Surface | Tables Used | SSOT? |
|---------|------------|-------|
| `/spaces/:category` (CatalogueGrid) | `biz_rooms`, `biz_locations`, `biz_services`, `biz_price_books` | ✅ DB-backed (biz_ schema) |
| `/spaces/:category/:locationSlug/:roomId` (SpaceDetailPage) | Same `biz_*` tables | ✅ DB-backed |
| `/workspaces` (WorkspacesCataloguePage) | `useOfficeSuites` + `useWorkspaceLocations` (different tables) | ⚠️ Different DB tables |
| `/spaces` (SpacesLandingPage) | **Static hardcoded array** | ❌ Static — will drift |
| `/services/*` pages | **Static hardcoded**, aligned to `workspace_resources` | ❌ Static — manually maintained |
| `/book` (ResourceBookingWizard) | `workspace_resources`, `resource_bookings`, RPCs | ✅ Booking SSOT |

**G2 Verdict: ❌ FAIL — Three competing data schemas:**
1. `biz_*` tables (catalogue system)
2. `workspace_resources` (booking system)
3. `meeting_rooms` / `coworking_spaces` (legacy)

The `/spaces` catalogue reads from `biz_rooms` but the booking system reads from `workspace_resources`. These are **separate inventories** that can and do drift.

### G3 — CTA Integrity

| Page | CTA Target | Context Preserved? |
|------|-----------|-------------------|
| `/spaces` landing | `/spaces/:category` | ✅ Category context |
| `/spaces/:category` cards | `/spaces/:category/:locationSlug/:roomId` | ✅ Full context |
| `/spaces/:category/:locationSlug/:roomId` | `/book?room={roomId}` | ⚠️ Uses `biz_rooms.id` but booking wizard uses `workspace_resources.id` |
| `/workspaces` cards | `/book-a-room/{id}` | ❌ Route doesn't exist (redirects to `/book?service=meeting-room` without room context) |
| `/workspaces` category cards | `/spaces/:category` | ✅ Routes to catalogue |

**G3 Verdict: ❌ FAIL — `/workspaces` has a broken booking CTA (`/book-a-room/{id}` loses room context). SpaceDetailPage passes `biz_rooms.id` to `/book?room=` but the booking wizard expects `workspace_resources.id`.**

---

## PHASE 2 — SEO & ANALYTICS RISK AUDIT

### G4 — SEO Duplication Risk

| Page | `<title>` | `<meta description>` | Canonical | Structured Data |
|------|-----------|---------------------|-----------|-----------------|
| `/spaces` | None (no Helmet) | None | None | None |
| `/spaces/:category` | None (no Helmet) | None | None | None |
| `/workspaces` | "Workspaces Catalogue \| WorkCentral" | ✅ Present | None | None |
| `/services/meeting-rooms` | "Meeting Rooms — Live Availability" | ✅ Present | ✅ Present | None |
| `/services/training-rooms` | "Training Rooms — Live Availability" | ✅ Present | ✅ Present | None |

**G4 Verdict: ❌ FAIL**
- `/spaces` and `/spaces/:category` have **ZERO SEO metadata** — no titles, no descriptions, no canonicals
- `/workspaces` and `/spaces` will compete for the same keywords with no canonical signal
- Google may index both and split authority

### G5 — Analytics Duplication Risk

No tracking code found on any `/spaces` page. No page view events, no conversion tracking.

**G5 Verdict: ❌ FAIL — No analytics on the catalogue. Impossible to measure catalogue → booking conversion.**

---

## FINAL DATA TRUTH TABLE

### `biz_rooms` inventory (catalogue source):

| Room | Category | Location | Bookable |
|------|----------|----------|----------|
| The Raising Star Room | meeting | Alaka Estate Hub | ✅ |
| The Start Up Room | meeting | Alaka Estate Hub | ✅ |
| The Knowledge Room | meeting | Alaka Estate Hub | ✅ |
| The Consulting Room | meeting | Ilupeju Hub | ✅ |
| The Entrepreneur Room | meeting | Ogunlana Hub | ✅ |
| The Harvest Hall | training | Ilupeju Hub | ✅ |
| 6 office suites | private_office | Various | ✅ |

### `workspace_resources` inventory (booking source):

| Room | Category | Location | Rate |
|------|----------|----------|------|
| Rising Star Room | meeting-room | alaka-estate | ₦10,000/hr |
| The Consulting Room | meeting-room | ilupeju | ₦15,000/hr |
| The Entrepreneur | meeting-room | ogunlana | ₦15,000/hr |
| The Startup Room | meeting-room | alaka-estate | ₦30,000/hr |
| The Knowledge Room | meeting-room | alaka-estate | ₦40,000/hr |
| The Startup Room | training-room | alaka-estate | ₦30,000/hr |
| The Knowledge Room | training-room | alaka-estate | ₦40,000/hr |
| The Harvest Room | training-room | ilupeju | ₦30,000/hr |

**Key mismatches:**
- `biz_rooms` has "The Raising Star Room" / `workspace_resources` has "Rising Star Room"
- `biz_rooms` has no coworking rooms / `workspace_resources` has 2 coworking entries
- Category naming: `biz_services` uses `meeting`/`training` / `workspace_resources` uses `meeting-room`/`training-room`

---

## SCORECARD

| Gate | Score | Evidence |
|------|-------|----------|
| G1 Content Equivalence | ❌ FAIL (0) | `/spaces` and `/workspaces` duplicate purpose with conflicting prices |
| G2 Data Source SSOT | ❌ FAIL (0) | 3 competing data schemas, catalogue ≠ booking inventory |
| G3 CTA Integrity | ❌ FAIL (0) | Broken `/book-a-room/` links, ID mismatch between systems |
| G4 SEO | ❌ FAIL (0) | Zero metadata on `/spaces/*`, no canonicalization |
| G5 Analytics | ❌ FAIL (0) | No tracking on catalogue pages |

**Overall: 0/10 — Critical duplication and drift risk**
