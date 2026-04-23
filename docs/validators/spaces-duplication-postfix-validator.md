# Post-Fix Validator: `/spaces` Deduplication

**Run this after applying the recommendation from `spaces-duplication-recommendation.md`**

---

## V1 — One Canonical Path

### Checks
- [ ] `/spaces` resolves to `SpacesLandingPage` (and only one definition exists)
- [ ] `/spaces/:category` resolves to `SpacesCategoryPage`
- [ ] `/spaces/:category/:locationSlug/:roomId` resolves to `SpaceDetailPage`
- [ ] `/workspaces` returns 301 redirect to `/spaces`
- [ ] `/catalogue` returns 301 redirect to `/spaces`
- [ ] `src/routes/SpacesRoutes.tsx` is deleted (no duplicate route definitions)
- [ ] No component imports `WorkspacesCataloguePage`

### Evidence Required
```bash
# Search for any remaining references
grep -r "WorkspacesCataloguePage" src/ --include="*.tsx" --include="*.ts"
grep -r "SpacesRoutes" src/ --include="*.tsx" --include="*.ts"
grep -r "path.*workspaces" src/routes/ --include="*.tsx"
```

---

## V2 — No SEO Regression

### Checks
- [ ] `/spaces` has `<Helmet>` with unique title (< 60 chars)
- [ ] `/spaces` has `<meta name="description">` (< 160 chars)
- [ ] `/spaces` has `<link rel="canonical" href="https://workcentral.io/spaces" />`
- [ ] `/spaces/:category` has dynamic `<Helmet>` with category-specific title
- [ ] `/spaces/:category` has canonical tag
- [ ] No two pages share the same `<title>` tag
- [ ] `/workspaces` redirect is `replace` (client-side 301 equivalent)

### Evidence Required
- File paths containing `<Helmet>` in `/spaces` pages
- Rendered title/description for each category

---

## V3 — No Funnel Regression

### Checks
- [ ] `/spaces` → `/spaces/:category` links work for all 4 categories
- [ ] `/spaces/:category` → `/spaces/:category/:locationSlug/:roomId` links work
- [ ] Room detail → `/book?room=X` correctly maps to `workspace_resources.id` (or bridge exists)
- [ ] Footer "Book a Space" link → `/spaces` ✅
- [ ] All marketing pages that linked to `/workspaces` now link to `/spaces`

### Evidence Required
```sql
-- Verify biz_rooms → workspace_resources bridge exists
SELECT br.id as biz_room_id, br.name, wr.id as ws_resource_id, wr.name
FROM biz_rooms br
LEFT JOIN workspace_resources wr ON br.name = wr.name
ORDER BY br.name;
```

---

## V4 — SSOT Preserved

### Checks
- [ ] `SpacesLandingPage` pricing matches minimum values from `biz_price_books` or `workspace_resources`
- [ ] `CatalogueGrid` reads from `biz_rooms` (DB-backed, not static)
- [ ] `SpaceDetailPage` reads from `biz_rooms` (DB-backed, not static)
- [ ] No static pricing arrays exist on any `/spaces` page that could drift
- [ ] Training room "From" price = min(`hourly_rate`) from `workspace_resources WHERE service_category='training-room'`

### Evidence Required
```sql
-- Validate minimum prices per category
SELECT service_category, MIN(hourly_rate) as min_hourly, MIN(monthly_rate) as min_monthly
FROM workspace_resources
WHERE status = 'available'
GROUP BY service_category;

-- Compare with biz_price_books
SELECT s.category, MIN(pb.price_ngn) as min_price, pb.unit
FROM biz_price_books pb
JOIN biz_rooms r ON pb.room_id = r.id
JOIN biz_services s ON r.service_id = s.id
WHERE pb.is_active = true
GROUP BY s.category, pb.unit
ORDER BY s.category, pb.unit;
```

---

## V5 — Dead Code Removed

### Checks
- [ ] `src/pages/website/WorkspacesCataloguePage.tsx` deleted
- [ ] `src/routes/SpacesRoutes.tsx` deleted
- [ ] No orphan imports referencing deleted files
- [ ] Build succeeds with zero errors

---

## Execution Checklist

| Step | Status | Notes |
|------|--------|-------|
| Delete WorkspacesCataloguePage | ☐ | |
| Delete SpacesRoutes.tsx | ☐ | |
| Add redirects for /workspaces and /catalogue | ☐ | |
| Add Helmet to SpacesLandingPage | ☐ | |
| Add Helmet to SpacesCategoryPage | ☐ | |
| Fix SpacesLandingPage static pricing | ☐ | |
| Fix/verify ID bridge catalogue→booking | ☐ | |
| Verify build succeeds | ☐ | |
| Run V1–V5 validators | ☐ | |
