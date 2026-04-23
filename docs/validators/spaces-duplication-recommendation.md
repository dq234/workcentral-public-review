# `/spaces` Duplication — Recommendation

**Date:** 2026-02-14  
**Decision:** Option A — Keep Both (with clear separation)

---

## Architecture Decision

### Chosen: **Option A — Keep `/spaces` as Catalogue, `/services` as Marketing**

These are **two legitimately different experiences** serving different stages of the buyer journey:

| Surface | Purpose | Audience | Analogy |
|---------|---------|----------|---------|
| `/services/*` | **Marketing pages** — explain value, build trust, convert to booking | Cold traffic, SEO, paid ads | "Product marketing page" |
| `/spaces` | **Catalogue/browse** — show real inventory, filter, compare | Warm traffic ready to browse | "Product listing page" |
| `/book` | **Booking wizard** — select, pay, confirm | Hot traffic ready to buy | "Checkout" |

**This is the correct 3-layer funnel:** Marketing → Catalogue → Booking

### What MUST be eliminated: `/workspaces` and `/catalogue`

`/workspaces` (WorkspacesCataloguePage) is a **true duplicate** of `/spaces`:
- Same purpose (browse/discover)
- Different data source (uses `useOfficeSuites`/`useWorkspaceLocations` instead of `biz_*`)
- Conflicting pricing claims
- Broken CTAs (`/book-a-room/{id}`)
- Has SEO metadata but no canonical

**Kill `/workspaces` and `/catalogue`. Redirect both to `/spaces`.**

### Also eliminate: `SpacesRoutes.tsx`

`src/routes/SpacesRoutes.tsx` is dead code — the same routes are already defined in `src/routes/marketing/workspace-routes.tsx`. Remove to prevent confusion.

---

## Answering: "Is our catalogue to share with clients before being directed to booking system?"

**Yes.** The `/spaces` tree is exactly this:

```
Client Journey:
1. /services/meeting-rooms    → "Why book with us?" (marketing)
2. /spaces/meeting             → "Here's what's available" (catalogue) ← SHARE THIS
3. /spaces/meeting/alaka/room1 → "This specific room" (detail)
4. /book?room=xxx              → "Book it now" (checkout)
```

The `/spaces` catalogue is the **shareable inventory page** you send to clients. It should:
- Show real rooms from `biz_rooms` (already does via `CatalogueGrid`)
- Have proper SEO metadata (currently missing)
- Route cleanly into `/book` (currently has ID mismatch)

---

## Migration Strategy

### Step 1: Remove duplicates
- Delete `src/pages/website/WorkspacesCataloguePage.tsx`
- Remove `/workspaces` and `/catalogue` routes from `workspace-routes.tsx`
- Add `{ path: 'workspaces', element: <Navigate to="/spaces" replace /> }` redirect
- Add `{ path: 'catalogue', element: <Navigate to="/spaces" replace /> }` redirect
- Delete `src/routes/SpacesRoutes.tsx` (dead code)

### Step 2: Fix SEO on `/spaces`
- Add `<Helmet>` to `SpacesLandingPage` with title/description
- Add `<Helmet>` to `SpacesCategoryPage` with dynamic title per category
- Add canonical tags pointing to `/spaces` and `/spaces/:category`

### Step 3: Fix SpacesLandingPage pricing drift
- Replace static pricing in `SpacesLandingPage.tsx` categories array with SSOT values:
  - Coworking: From ₦1,000/hr ✅ (matches `workspace_resources`)
  - Meeting: From ₦10,000/hr ✅ (matches `workspace_resources`)
  - Training: ₦15,000 → **₦25,000** (or ₦30,000 based on current SSOT)
  - Private Office: From ₦200,000/mo → verify against `workspace_resources`

### Step 4: Fix ID bridge (catalogue → booking)
- `SpaceDetailPage` passes `biz_rooms.id` to `/book?room=`
- `ResourceBookingWizard` expects `workspace_resources.id`
- Need a lookup bridge: either store `workspace_resource_id` in `biz_rooms` or do runtime mapping

### Step 5: Update internal links
- `WorkspacesCataloguePage` references (`/spaces` links) → already point correctly
- Footer link "Book a Space" → `/spaces` ✅
- Various CTAs across marketing pages already link to `/spaces`

---

## Risk Table

| Risk | Severity | Mitigation |
|------|----------|------------|
| SEO loss from removing `/workspaces` | Low | 301 redirect preserves authority |
| Broken links to `/workspaces` | Low | Redirect handles this |
| Catalogue pricing drift from SSOT | High | Replace static array with DB query or validate against `biz_price_books` |
| ID mismatch catalogue→booking | High | Build bridge table or add `workspace_resource_id` column to `biz_rooms` |
| Duplicate route definitions (SpacesRoutes.tsx) | Medium | Delete file, verify no imports |

---

## Pros/Cons Summary

| Aspect | Pro | Con |
|--------|-----|-----|
| SEO | Clear canonical hierarchy | Requires adding metadata to `/spaces` pages |
| UX | Clean 3-layer funnel (marketing→catalogue→booking) | Two data systems still exist (`biz_*` and `workspace_resources`) |
| Maintenance | One catalogue codebase | Must maintain ID bridge between systems |
| Client sharing | `/spaces/meeting` is a clean shareable URL | Static pricing on landing page can drift |
