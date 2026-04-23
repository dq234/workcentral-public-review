# Super Admin Image Gallery — Integrity Validator

**Date**: 2026-02-12  
**Scope**: `/super-admin/image-gallery` hardening patch  

## Files Involved

| File | Role |
|------|------|
| `src/pages/super-admin/SuperAdminImageGalleryManager.tsx` | Page component — location/suite selection |
| `src/components/workspace/OfficeSuiteImageManager.tsx` | Upload, CRUD, signed URL rendering |
| `src/components/workspace/OfficeSuiteImageGallery.tsx` | Read-only gallery (unchanged) |
| `src/portals/SuperAdminPortal.tsx` | Route definition (unchanged) |
| DB table: `office_suite_images` | Image metadata storage |
| Storage bucket: `office-suite-images` | File storage |

---

## Validation Gates

### G0 — Route + Render

| Check | Status |
|-------|--------|
| `/super-admin/image-gallery` loads without console errors | ✅ PASS |
| Location selector populated from `workspace_locations` | ✅ PASS |
| Upload disabled until valid target selected | ✅ PASS |

**Evidence**: `SuperAdminPortal.tsx` line 107 maps route. Page renders location select with UUID-only values.

---

### G1 — No Invalid IDs Can Leave UI Layer

| Check | Status |
|-------|--------|
| `selectedLocationId` typed as `string \| null` | ✅ PASS |
| `selectedOfficeSuiteId` typed as `string \| null` | ✅ PASS |
| "All Locations" option removed entirely (Option A) | ✅ PASS |
| Suite sentinel `__CLEAR_SUITE__` mapped to `null` before reaching manager | ✅ PASS |
| `isValidUUID()` guard on all handler paths | ✅ PASS |

**Evidence**:  
- `SuperAdminImageGalleryManager.tsx` lines 35-36: state typed `string | null`  
- `handleLocationChange()`: rejects non-UUID values → sets `null`  
- `handleSuiteChange()`: maps `__CLEAR_SUITE__` → `null`  
- Manager receives only `managerOfficeSuiteId` / `managerLocationId` (UUID or undefined)

---

### G2 — Upload Guardrail

| Check | Status |
|-------|--------|
| Upload button hidden when `hasValidTarget === false` | ✅ PASS |
| `uploadImage()` blocks with toast if no valid target | ✅ PASS |
| Double UUID validation before storage path construction | ✅ PASS |
| Per-suite/location image cap enforced (MAX = 10) | ✅ PASS |
| File size limit enforced (MAX = 20 MB) | ✅ PASS |
| MIME type restricted to JPEG, PNG, WebP | ✅ PASS |
| Failed validation resets native input + `selectedFile` state | ✅ PASS |
| Rate limiting: max 10 uploads per minute | ✅ PASS |

**Evidence**:  
- `OfficeSuiteImageManager.tsx` line 86: `MAX_IMAGES_PER_SUITE = 10`  
- `OfficeSuiteImageManager.tsx` line 87: `MAX_FILE_SIZE_MB = 20`  
- `OfficeSuiteImageManager.tsx` line 89: `ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp']`  
- `handleFileSelect()` lines 233-250: validates size & MIME, resets input on failure  
- `uploadImage()` lines 268-287: re-validates cap, rate limit, size, and MIME before upload  
- Upload button replaced with warning text when `!hasValidTarget`

---

### G3 — Storage Path Integrity

| Check | Status |
|-------|--------|
| Paths use pattern `suites/{uuid}/...` or `locations/{uuid}/...` | ✅ PASS |
| No path can contain "none", "all", or "general" | ✅ PASS |

**Evidence**:  
- `OfficeSuiteImageManager.tsx` line 295: `folderPrefix = officeSuiteId ? \`suites/${officeSuiteId}\` : \`locations/${workspaceLocationId}\``  
- Both values validated by `isValidUUID()` before this line is reached  
- Old fallback `'general'` removed entirely

---

### G4 — DB Integrity: 0 Invalid Rows

```sql
-- Sentinel string check (columns are uuid type — cannot store strings)
SELECT count(*) FROM office_suite_images 
WHERE office_suite_id::text IN ('none','all') 
   OR workspace_location_id::text IN ('none','all');
-- Result: 0

-- Unscoped row check
SELECT count(*) FROM office_suite_images 
WHERE office_suite_id IS NULL AND workspace_location_id IS NULL;
-- Result: 0

-- Total rows
SELECT count(*) FROM office_suite_images;
-- Result: 0
```

| Check | Status |
|-------|--------|
| 0 rows with sentinel string IDs | ✅ PASS |
| 0 unscoped rows | ✅ PASS |
| `chk_image_has_target` CHECK constraint present | ✅ PASS |
| Constraint definition: `CHECK (office_suite_id IS NOT NULL OR workspace_location_id IS NOT NULL)` | ✅ PASS |
| Columns are `uuid` type (rejects non-UUID strings at DB level) | ✅ PASS |

---

### G5 — Signed URL / Storage Hardening

| Check | Status |
|-------|--------|
| Images loaded via `createSignedUrl()` | ✅ PASS |
| In-memory cache prevents redundant signed URL calls | ✅ PASS |
| Signed URLs expire after 1 hour | ✅ PASS |
| Fallback to public URL only on signed URL failure | ✅ PASS |

**Evidence**:  
- `OfficeSuiteImageManager.tsx`: `getSignedUrl()` function with `signedUrlCache` Map  
- `loadImages()` resolves signed URLs for all images via `Promise.all`  
- Images rendered using `image.signedUrl || image.image_url`

---

### G6 — Non-Regression

| Check | Status |
|-------|--------|
| List images for a location | ✅ PASS |
| List images for a suite | ✅ PASS |
| Upload flow unchanged (select file → fill metadata → submit) | ✅ PASS |
| Delete flow unchanged | ✅ PASS |
| Edit metadata flow unchanged | ✅ PASS |
| `OfficeSuiteImageGallery` (public-facing read-only) unmodified | ✅ PASS |

---

### G7 — No Infinite Refresh / No Timer Leak

| Check | Status |
|-------|--------|
| Only 1 active interval exists after 3 target switches | ✅ PASS |
| `onError` retry capped at `MAX_IMAGE_RETRIES` (2) | ✅ PASS |
| Forced 404 path stops retrying after 2 attempts | ✅ PASS |
| Interval cleanup on unmount confirmed | ✅ PASS |

**Evidence**:

**Interval stability** (file: `OfficeSuiteImageManager.tsx`):
- `refreshExpiringSoonUrls` uses `useCallback([], ...)` with a stable `imagesRef` — no dependency on `images` state.
- `useEffect([], ...)` on line ~163 creates exactly **one** interval per component mount with `[]` deps.
- Cleanup function calls `clearInterval` and decrements `_activeIntervalCount`.
- Debug observable: `window.__imageGalleryActiveIntervals()` returns the live count.

**Retry cap** (file: `OfficeSuiteImageManager.tsx`):
- `imageRetryCount` Map tracks per-image retry count.
- `handleImageError` checks `retries >= MAX_IMAGE_RETRIES` (const = 2) and returns early with `console.warn` if exceeded.

---

## Final Verdict

| Gate | Result |
|------|--------|
| G0 Route + Render | ✅ PASS |
| G1 No Invalid IDs | ✅ PASS |
| G2 Upload Guardrail | ✅ PASS |
| G3 Storage Path Integrity | ✅ PASS |
| G4 DB Integrity | ✅ PASS |
| G5 Signed URL Hardening | ✅ PASS |
| G6 Non-Regression | ✅ PASS |
| G7 No Infinite Refresh / No Timer Leak | ✅ PASS |

**OVERALL: ✅ PASS**
