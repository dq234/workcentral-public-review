# Catalogue Canonicalization — Postfix Validator

**Run after applying the LSMP catalogue canonicalization patch.**

---

## V1 — Single Canonical Catalogue

### Checks
- [ ] `/spaces` loads `SpacesLandingPage` (only one definition)
- [ ] `/spaces/:category` loads `SpacesCategoryPage`
- [ ] `/spaces/:category/:locationSlug/:roomId` loads `SpaceDetailPage`
- [ ] `/workspaces` redirects → `/spaces` (replace, 301 equivalent)
- [ ] `/catalogue` redirects → `/spaces` (replace, 301 equivalent)
- [ ] `src/routes/SpacesRoutes.tsx` is deleted
- [ ] `src/pages/website/WorkspacesCataloguePage.tsx` is deleted
- [ ] No orphan imports reference deleted files

### Evidence
```bash
grep -r "WorkspacesCataloguePage" src/ --include="*.tsx" --include="*.ts"
grep -r "SpacesRoutes" src/ --include="*.tsx" --include="*.ts"
```

---

## V2 — SSOT Enforcement

### Checks
- [ ] `CatalogueGrid` queries `workspace_resources` (not `biz_rooms`)
- [ ] `SpaceDetailPage` queries `workspace_resources` (not `biz_rooms`)
- [ ] No static pricing arrays exist in `/spaces` page components
- [ ] `SpacesLandingPage` "From" prices match DB minimums:
  - Coworking: ₦1,000/hr (min hourly_rate WHERE service_category='coworking')
  - Meeting: ₦10,000/hr (min hourly_rate WHERE service_category='meeting-room')
  - Training: ₦30,000/hr (min hourly_rate WHERE service_category='training-room')
  - Private Office: ₦350,000/mo (min monthly_rate WHERE service_category='private-office')

### Evidence
```sql
SELECT service_category, 
       MIN(hourly_rate) as min_hourly, 
       MIN(daily_rate) as min_daily,
       MIN(monthly_rate) as min_monthly
FROM workspace_resources
WHERE status = 'available'
GROUP BY service_category
ORDER BY service_category;
```

```bash
grep -r "biz_rooms" src/components/catalogue/ src/pages/spaces/ --include="*.tsx"
grep -r "biz_price_books" src/components/catalogue/ src/pages/spaces/ --include="*.tsx"
```

---

## V3 — ID Bridge Integrity

### Checks
- [ ] ServiceCard "Book Now" CTA passes `workspace_resources.id` to `/book?room=<uuid>`
- [ ] SpaceDetailPage "Book Now" CTA passes `workspace_resources.id` to `/book?room=<uuid>`
- [ ] Booking page loads with valid resource context when receiving workspace_resources.id
- [ ] No `biz_rooms.id` is passed to `/book`

### Evidence
```bash
grep -rn "book?room=" src/components/catalogue/ src/pages/spaces/ --include="*.tsx"
grep -rn "book-a-room" src/components/catalogue/ src/pages/spaces/ --include="*.tsx"
```

---

## V4 — Pricing Truth

### Checks
- [ ] Displayed prices in catalogue cards match `workspace_resources` rates
- [ ] SpaceDetailPage pricing section shows rates from `workspace_resources`
- [ ] No fictional/global prices rendered anywhere in catalogue
- [ ] All "From ₦X" prices are derived from actual DB minimums

### Evidence
```sql
-- Verify all resources have at least one rate
SELECT id, name, service_category, hourly_rate, daily_rate, monthly_rate
FROM workspace_resources
WHERE status = 'available'
  AND hourly_rate IS NULL AND daily_rate IS NULL AND monthly_rate IS NULL;
-- Should return 0 rows
```

---

## V5 — SEO Correctness

### Checks
- [ ] `/spaces` has `<Helmet>` with unique title (< 60 chars)
- [ ] `/spaces` has `<meta name="description">` (< 160 chars)
- [ ] `/spaces` has `<link rel="canonical" href="https://workcentral.io/spaces" />`
- [ ] `/spaces/:category` has dynamic `<Helmet>` with category-specific title
- [ ] `/spaces/:category` has canonical tag pointing to self
- [ ] `/spaces/:category/:locationSlug/:roomId` has room-specific title + canonical
- [ ] No two pages share the same `<title>`
- [ ] `/workspaces` and `/catalogue` are redirects (not indexable)

### Evidence
```bash
grep -rn "Helmet" src/pages/spaces/ --include="*.tsx"
grep -rn "canonical" src/pages/spaces/ --include="*.tsx"
```

---

## V6 — Funnel Integrity

### Checks
- [ ] `/spaces` → `/spaces/:category` links work for all 4 categories
- [ ] `/spaces/:category` → `/spaces/:category/:locationSlug/:roomId` detail links work
- [ ] Detail page → `/book?room=<workspace_resources.id>` works
- [ ] All marketing pages link to `/spaces` (not `/workspaces` or `/catalogue`)
- [ ] No broken CTAs (e.g., `/book-a-room/{id}`)

### Evidence
```bash
grep -rn "/workspaces" src/ --include="*.tsx" --include="*.ts" | grep -v node_modules | grep -v ".md"
grep -rn "/catalogue" src/ --include="*.tsx" --include="*.ts" | grep -v node_modules | grep -v ".md"
grep -rn "book-a-room" src/ --include="*.tsx" --include="*.ts"
```

---

## Execution Checklist

| Step | Status | Notes |
|------|--------|-------|
| Delete WorkspacesCataloguePage | ✅ | Removed |
| Delete SpacesRoutes.tsx | ✅ | Removed |
| Add redirects for /workspaces and /catalogue | ✅ | Navigate replace in workspace-routes.tsx |
| Rewrite CatalogueGrid → workspace_resources | ✅ | No more biz_rooms queries |
| Rewrite SpaceDetailPage → workspace_resources | ✅ | Direct workspace_resources.id |
| Fix SpacesLandingPage static pricing | ✅ | Training ₦30k, Private ₦350k |
| Add Helmet to SpacesLandingPage | ✅ | Title + description + canonical |
| Add Helmet to SpacesCategoryPage | ✅ | Dynamic per category |
| Add Helmet to SpaceDetailPage | ✅ | Room-specific |
| Verify build succeeds | ☐ | |
| Run V1–V6 validators | ☐ | |
