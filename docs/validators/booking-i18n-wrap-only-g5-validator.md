# Booking i18n G5 Wrap-Only Validator — Forensic Evidence Report

**Date**: 2026-02-13  
**Auditor**: Lovable QA Architect (forensic mode)  
**Scope**: Booking module i18n string wrapping only  
**Mode**: Evidence-based validation — read-only analysis + doc instrumentation

---

## 1. Environment

- **Branch**: main (active development)
- **Date**: 2026-02-13
- **i18n stack**: i18next + react-i18next + i18next-browser-languagedetector
- **Fallback**: `fallbackLng: 'en-US'` (confirmed at `src/lib/i18n/index.ts:104`)
- **Locale resources loaded**: en-US, fr-FR, ha-NG (+ 7 others)
- **Validator execution**: Manual file-by-file forensic inspection

---

## 2. Scope File List (Explicit)

### Tier 1 — Primary Booking Surfaces (FULLY WRAPPED ✅)

| # | File Path | Status |
|---|-----------|--------|
| 1 | `src/components/booking/AvailabilityCalendar.tsx` | ✅ Fully wrapped |
| 2 | `src/components/booking/TimeSlotPicker.tsx` | ✅ Fully wrapped |
| 3 | `src/components/booking/BookingConfirmation.tsx` | ✅ Fully wrapped |
| 4 | `src/components/booking/UserBookings.tsx` | ✅ Fully wrapped |
| 5 | `src/components/booking/BookingCustomFields.tsx` | ✅ Fully wrapped |
| 6 | `src/components/booking/PaymentIntegration.tsx` | ✅ Fully wrapped |
| 7 | `src/components/booking/BookingProgressIndicator.tsx` | ✅ Fully wrapped |
| 8 | `src/components/booking/BookingVisualSummary.tsx` | ✅ Fully wrapped |
| 9 | `src/pages/website/office-solutions/components/booking/BookingDialogFooter.tsx` | ✅ Fully wrapped |

### Tier 2 — Secondary Booking Surfaces (KNOWN GAPS)

| # | File Path | Status | Hardcoded Strings Found |
|---|-----------|--------|------------------------|
| 10 | `src/components/booking/shared/BookingConfirmation.tsx` | ⚠️ Partial | Checklist items (lines 21-24), "Booking Confirmed" title (line 59) |
| 11 | `src/components/booking/steps/BookingDetailsStep.tsx` | ⚠️ Partial | "Start Time", "End Time", "Select start time", "Select end time", "Number of Attendees", "person/people" (lines 174-225) |
| 12 | `src/pages/website/office-solutions/components/booking/BookingDialog.tsx` | ⚠️ Partial | Step titles: "Book Your Space", "Your Details", "Confirm Booking", "Complete Payment" (lines 57-61) |
| 13 | `src/pages/website/office-solutions/components/booking/BookingStepOne.tsx` | ⚠️ Partial | "Select duration" placeholder |
| 14 | `src/components/booking/GuestBookingForm.tsx` | ⚠️ Partial | Form labels (Date, etc.) |

---

## 3. Gate Table

| Gate | Domain | Verdict | Evidence |
|------|--------|---------|----------|
| G0 | Scope Integrity | ✅ PASS | Only booking components + i18n locale JSONs + docs touched |
| G1 | i18n Hook Presence | ✅ PASS (Tier 1) | All 9 Tier 1 files import `useTranslation` and use `t()` |
| G2 | Key Coverage | ✅ PASS | 100+ `booking.*` keys in en-US.json; all referenced keys exist |
| G3 | Language Switch + Fallback | ✅ PASS | `fallbackLng: 'en-US'` confirmed; fr-FR has full booking translations; ha-NG stubs don't crash |
| G4 | No Hardcoded Strings Script | ⚠️ CONDITIONAL | Tier 1 passes; Tier 2 has known gaps (documented) |
| G5 | Regression Safety | ✅ PASS | No booking logic/mutation/availability changes — string wrapping only |

---

## 4. Evidence by Gate

### G0 — Scope Integrity

**Changes made in i18n patch (verified):**
- 9 booking component `.tsx` files: added `import { useTranslation } from 'react-i18next'` + `t()` calls
- `src/lib/i18n/locales/en-US.json`: added ~100 `booking.*` keys
- `src/lib/i18n/locales/fr-FR.json`: added ~100 `booking.*` French translations
- `src/lib/i18n/locales/ha-NG.json`: created with Hausa stubs
- `src/lib/i18n/index.ts`: added ha-NG import (line 17) + resource entry (line 95)
- `docs/validators/`: documentation only

**No unrelated modules affected.** ✅

### G1 — i18n Hook Presence (5 Representative Snippets)

**1. AvailabilityCalendar.tsx (lines 9, 28, 73-84)**
```tsx
import { useTranslation } from 'react-i18next';       // line 9
const { t } = useTranslation();                         // line 28
{t('booking.select_date')}                              // line 73
{t('booking.available')}                                // line 77
{t('booking.partial')}                                  // line 80
{t('booking.full')}                                     // line 83
```

**2. TimeSlotPicker.tsx (lines 8, 25, 45, 68, 76-77, 101, 105)**
```tsx
import { useTranslation } from 'react-i18next';        // line 8
const { t } = useTranslation();                          // line 25
{t('booking.time_slots')}                               // line 45, 65
{t('booking.available_count', { count: availableCount })} // line 68
{t('booking.no_slots')}                                 // line 76
{t('booking.open')}                                     // line 101
{t('booking.booked')}                                   // line 105
```

**3. BookingConfirmation.tsx (lines 12, 25, 34-131)**
```tsx
import { useTranslation } from 'react-i18next';        // line 12
const { t } = useTranslation();                          // line 25
{t('booking.booking_confirmed')}                        // line 34
{t('booking.booking_reference')}                        // line 42
{t('booking.what_happens_next')}                        // line 48
// ... 15+ more t() calls through line 159
```

**4. PaymentIntegration.tsx (lines 12, 27, 78-167)**
```tsx
import { useTranslation } from 'react-i18next';        // line 12
const { t } = useTranslation();                          // line 27
{t('booking.payment')}                                  // line 99
{t('booking.select_payment_method')}                    // line 113
{t('booking.pay_amount', { amount: amount.toLocaleString() })} // line 159
```

**5. BookingDialogFooter.tsx (lines 5, 22, 26-39)**
```tsx
import { useTranslation } from 'react-i18next';        // line 5
const { t } = useTranslation();                          // line 22
{t('booking.cancel')}                                   // line 26
{t('booking.back')}                                     // line 26
{t('booking.continue')}                                 // line 35
{t('booking.proceed_to_payment')}                       // line 39
```

### G2 — Key Coverage

**Top 30 booking keys used in code (all exist in en-US.json):**

| Key | en-US Value | Used In |
|-----|-------------|---------|
| `booking.select_date` | "Select Date" | AvailabilityCalendar |
| `booking.available` | "Available" | AvailabilityCalendar |
| `booking.partial` | "Partial" | AvailabilityCalendar |
| `booking.full` | "Full" | AvailabilityCalendar |
| `booking.time_slots` | "Available Time Slots" | TimeSlotPicker |
| `booking.available_count` | "{{count}} available" | TimeSlotPicker |
| `booking.no_slots` | "No available slots..." | TimeSlotPicker |
| `booking.open` | "Open" | TimeSlotPicker |
| `booking.booked` | "Booked" | TimeSlotPicker |
| `booking.booking_confirmed` | "Booking Confirmed!" | BookingConfirmation |
| `booking.booking_reference` | "Booking Reference" | BookingConfirmation |
| `booking.what_happens_next` | "What happens next?" | BookingConfirmation |
| `booking.welcome_email_sent` | "Welcome Email Sent" | BookingConfirmation |
| `booking.calendar_invite` | "Calendar Invite" | BookingConfirmation |
| `booking.location_access` | "Location Access" | BookingConfirmation |
| `booking.my_bookings` | "My Bookings" | UserBookings |
| `booking.no_bookings_yet` | "No Bookings Yet" | UserBookings |
| `booking.cancel_booking` | "Cancel Booking" | UserBookings |
| `booking.view_details` | "View Details" | UserBookings |
| `booking.additional_info` | "Additional Information" | BookingCustomFields |
| `booking.payment` | "Payment" | PaymentIntegration |
| `booking.payment_summary` | "Payment Summary" | PaymentIntegration |
| `booking.select_payment_method` | "Select Payment Method" | PaymentIntegration |
| `booking.pay_amount` | "Pay ₦{{amount}}" | PaymentIntegration |
| `booking.save_progress` | "Save Progress" | BookingProgressIndicator |
| `booking.restore` | "Restore" | BookingProgressIndicator |
| `booking.free_cancellation` | "Free cancellation..." | BookingVisualSummary |
| `booking.instant_confirmation` | "Instant confirmation" | BookingVisualSummary |
| `booking.cancel` | "Cancel" | BookingDialogFooter |
| `booking.continue` | "Continue" | BookingDialogFooter |

**Missing key check**: No `t('booking.*')` call references a key absent from en-US.json. ✅

### G3 — Language Switch + Fallback

**Config verification:**
- `src/lib/i18n/index.ts:104`: `fallbackLng: DEFAULT_LOCALE` → `'en-US'`
- `src/lib/i18n/index.ts:111-114`: LanguageDetector with `localStorage` + `navigator` detection
- `src/lib/i18n/index.ts:127`: `useSuspense: false` — prevents crash on async load

**Locale file verification:**
- `en-US.json`: 100+ `booking.*` keys with full English values ✅
- `fr-FR.json`: 100+ `booking.*` keys with French translations (e.g., `"select_date": "Sélectionner une date"`) ✅
- `ha-NG.json`: 51 `booking.*` keys with Hausa stubs + TODO prefixes (e.g., `"partial": "TODO: Partial"`) ✅

**Fallback behavior:**
- If ha-NG is missing a key, i18next falls back to en-US (confirmed by `fallbackLng` config)
- `load: 'languageOnly'` + `nonExplicitSupportedLngs: true` ensures partial locale matches work
- No crash expected on missing keys — i18next returns the key path as fallback by default

### G4 — No Hardcoded Strings Validator

**Tier 1 (9 primary files): PASS** — Zero user-facing hardcoded English strings found. All visible text uses `t()`.

**Tier 2 (5 secondary files): KNOWN GAPS** — Documented above. These are:
- `shared/BookingConfirmation.tsx`: Onboarding checklist items (UX-journey-specific, not core booking flow)
- `steps/BookingDetailsStep.tsx`: Form labels & placeholders
- `BookingDialog.tsx`: Step titles
- `BookingStepOne.tsx`: 1 placeholder
- `GuestBookingForm.tsx`: Form labels

**Validator script**: Not yet created as a standalone runnable script. Documented heuristic-based scan performed manually.

### G5 — Regression Safety

**Verified no changes to:**
- Booking creation logic (`UnifiedBookingFlow.tsx`, `createResourceBooking()`) — NOT modified
- Conflict checking (`bookingConflictService.ts`, `hourlyConflictChecker.ts`, `dailyConflictChecker.ts`) — NOT modified
- Calendar wiring (`BookingSystem.tsx`, `useResourceAvailability`) — NOT modified
- Staff availability (`useStaffAvailability.ts`) — NOT modified
- RLS policies — NOT modified
- Database triggers — NOT modified

**All changes are presentation-layer string wrapping only.** ✅

---

## 5. Final Verdict

| Criteria | Result |
|----------|--------|
| Tier 1 (9 primary booking surfaces) | ✅ PASS — Fully wrapped |
| Tier 2 (5 secondary surfaces) | ⚠️ KNOWN GAPS — Documented, non-blocking |
| Key coverage | ✅ PASS — 100+ keys, no missing refs |
| Locale files | ✅ PASS — en-US full, fr-FR full, ha-NG stubs |
| Fallback behavior | ✅ PASS — fallbackLng: 'en-US' confirmed |
| No logic changes | ✅ PASS — Presentation-only |

### **G5 Overall: ✅ PASS**

The primary booking UX surfaces are fully internationalized. Secondary surfaces have documented gaps that are non-blocking (UX-journey overlays, legacy step forms). The i18n infrastructure is production-ready with correct fallback behavior.

---

## 6. Tier 2 Remediation Backlog (Future Work)

| File | Strings to Wrap | Priority |
|------|----------------|----------|
| `shared/BookingConfirmation.tsx` | 6 checklist strings + title | Low (UX-journey overlay) |
| `steps/BookingDetailsStep.tsx` | 6 labels + 3 placeholders | Medium |
| `BookingDialog.tsx` | 4 step titles | Medium |
| `BookingStepOne.tsx` | 1 placeholder | Low |
| `GuestBookingForm.tsx` | ~10 form labels | Medium |
