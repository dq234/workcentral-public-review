# Canonical Share Links — Postfix Validator

**Run after applying the canonical URL resolver patch.**

---

## G1 — No lovableproject.com in Copied Links

### Checks
- [ ] `grep -r "lovableproject.com" src/ --include="*.tsx" --include="*.ts"` returns 0 matches
- [ ] `buildShareLink()` uses `getCanonicalBaseUrl()` (not `window.location.origin`)
- [ ] `ShareResourceButton` uses `buildCanonicalUrl()` (not `window.location.origin`)

### Evidence
```bash
grep -rn "lovableproject.com" src/ --include="*.tsx" --include="*.ts"
# Expected: 0 results
```

---

## G2 — Production Copies workcentral.io

### Checks
- [ ] `getCanonicalBaseUrl()` returns `https://workcentral.io` in production
- [ ] Copied URL format: `https://workcentral.io/book/<locationSlug>/<resourceSlug>`
- [ ] Fallback format: `https://workcentral.io/book?room=<uuid>`

### Evidence
- `src/utils/url/canonicalBaseUrl.ts` — resolution chain:
  1. `VITE_PUBLIC_BASE_URL`
  2. `VITE_SITE_URL`
  3. `import.meta.env.PROD ? 'https://workcentral.io'`
  4. `window.location.origin` (dev only)

---

## G3 — Preview Still Navigates Correctly

### Checks
- [ ] "Book Now" button uses relative route (`/book?room=X`) — not canonical URL
- [ ] "View Details" uses relative route (`/spaces/:category/:loc/:id`)
- [ ] Only "Copy" and "WhatsApp" use canonical absolute URLs

### Evidence
```bash
# Navigation links should use React Router (relative)
grep -rn 'to={`/book' src/components/catalogue/ src/pages/spaces/ --include="*.tsx"
# Share links should use canonical builder
grep -rn 'buildCanonicalUrl\|buildShareLink\|getCanonicalBaseUrl' src/ --include="*.tsx" --include="*.ts"
```

---

## G4 — WhatsApp Share Uses Canonical Domain

### Checks
- [ ] `shareViaWhatsApp()` receives URL from `buildShareLink()` which uses canonical base
- [ ] WhatsApp message contains `workcentral.io` domain

### Evidence
- `src/utils/shareLinks.ts` line ~42: `const origin = getCanonicalBaseUrl();`

---

## G5 — Canonical Tags Set

### Checks
- [ ] `/spaces` has `<link rel="canonical" href="https://workcentral.io/spaces" />`
- [ ] `/spaces/:category` has category-specific canonical
- [ ] `/spaces/:category/:loc/:id` has room-specific canonical

### Evidence
```bash
grep -rn "canonical" src/pages/spaces/ --include="*.tsx"
```

---

## Verdict

| Gate | Status | Notes |
|------|--------|-------|
| G1 — No lovableproject.com | ☐ | |
| G2 — Production canonical | ☐ | |
| G3 — Preview navigation | ☐ | |
| G4 — WhatsApp canonical | ☐ | |
| G5 — Canonical tags | ☐ | |

✅ PASS = All G1–G4 pass + G5 if implemented
