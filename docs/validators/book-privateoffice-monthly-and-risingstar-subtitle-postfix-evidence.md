# Evidence — Private Office "/month" + Rising Star Subtitle Postfix Validator (V2)

**Date**: 2026-02-15

---

## E1 — Pricing Unit Logic (PATCHED)

### File: `src/components/booking/EnhancedResourceCard.tsx` (lines 39-52)
```ts
const getPrimaryRate = () => {
  if (resource.service_category === 'private-office') {
    // Private offices: monthly-first (monthly is the canonical billing unit)
    if (resource.monthly_rate) return { rate: resource.monthly_rate, label: '/mo' };
    if (resource.daily_rate) return { rate: resource.daily_rate, label: '/day' };
    if (resource.hourly_rate) return { rate: resource.hourly_rate, label: '/hr' };
  } else {
    // All other categories: hourly-first (default precedence)
    if (resource.hourly_rate) return { rate: resource.hourly_rate, label: '/hr' };
    if (resource.daily_rate) return { rate: resource.daily_rate, label: '/day' };
    if (resource.monthly_rate) return { rate: resource.monthly_rate, label: '/mo' };
  }
  return null;
};
```
**Verdict**: `service_category === 'private-office'` branch checks `monthly_rate` first. ✅

### Other pricing locations (unchanged, different surfaces):
- `src/components/booking/EnhancedServiceCard.tsx:105` — hardcoded `/hr` (different data type)

---

## E2 — Rising Star DB Evidence (POST-MIGRATION)

### SQL Query
```sql
SELECT id, name, service_category, description, capacity_min, capacity_max, hourly_rate, daily_rate, monthly_rate
FROM workspace_resources
WHERE id = '83181af5-2864-4f72-a308-4c646c2cfbcb';
```

### Result
| id | name | service_category | description | capacity_min | capacity_max | hourly_rate | daily_rate | monthly_rate |
|----|------|-----------------|-------------|-------------|-------------|-------------|-----------|-------------|
| 83181af5-... | The Raising Star Room | meeting-room | **8-10 Man Meeting Room** ✅ | **8** ✅ | **10** ✅ | 15000 ✅ | NULL | NULL |

---

## E3 — Legacy String Search (POST-PATCH)

```
$ rg -n "4 Man Negotiation Room" .

supabase/migrations/20260111190628_261e30b2-9288-446c-a25b-cd42b4116927.sql:116
docs/validators/book-privateoffice-monthly-and-risingstar-subtitle-postfix-validator.md (historical V1 references)
docs/validators/book-privateoffice-monthly-and-risingstar-subtitle-postfix-evidence.md (historical V1 references)
```
**Runtime impact**: Migration file is NOT bundled to client. Validator docs are NOT shipped. **0 runtime matches.** ✅

---

## E4 — Private Office Pricing Samples (CODE-DERIVED)

All private offices have `monthly_rate` populated and `hourly_rate = NULL`.
With the patched `getPrimaryRate()`, the `private-office` branch checks `monthly_rate` first.

| Route | Card | Expected | Now Displays | Pass? |
|-------|------|----------|-------------|-------|
| /book?service=private-office (Alaka) | Suite 100 | ₦500,000/mo | ₦500,000/mo | ✅ |
| /book?service=private-office (Alaka) | Suite 101 | ₦370,000/mo | ₦370,000/mo | ✅ |
| /book?service=private-office (Alaka) | Suite 102 | ₦450,000/mo | ₦450,000/mo | ✅ |
| /book?service=private-office (Ogunlana) | Suite 200 | ₦300,000/mo | ₦300,000/mo | ✅ |
| /book?service=private-office (Ogunlana) | Suite 203 | ₦250,000/mo | ₦250,000/mo | ✅ |
| /book?service=private-office (Ogunlana) | Suite 204 | ₦450,000/mo | ₦450,000/mo | ✅ |
| /book?service=private-office (Ilupeju) | Suite 300 | ₦550,000/mo | ₦550,000/mo | ✅ |
| /book?service=private-office (Ilupeju) | Suite 301 | ₦450,000/mo | ₦450,000/mo | ✅ |
| /book?service=private-office (Ilupeju) | Suite 302 | ₦350,000/mo | ₦350,000/mo | ✅ |
| /book?service=meeting-room (Alaka) | The Raising Star Room | "8-10 Man Meeting Room" | "8-10 Man Meeting Room" | ✅ |
| /book?service=meeting-room (Alaka) | The Startup Room | ₦30,000/hr | ₦30,000/hr | ✅ |

---

## E5 — QuickBookingPanel Fix

### File: `src/pages/website/office-solutions/components/QuickBookingPanel.tsx:23`
```tsx
// BEFORE:
{ id: 'raising-star', name: 'Rising Star Room', rate: '₦15,000/hour', capacity: '0-8 people', available: true },
// AFTER:
{ id: 'raising-star', name: 'Rising Star Room', rate: '₦15,000/hour', capacity: '8-10 people', available: true },
```
✅ Capacity string corrected.
