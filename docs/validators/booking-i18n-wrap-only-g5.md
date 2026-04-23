# Booking i18n G5 Wrap-Only Validation

## Scope Files (Booking Surfaces)

### Public Booking Flow (src/components/booking/)
- AvailabilityCalendar.tsx ✅ wrapped
- TimeSlotPicker.tsx ✅ wrapped
- BookingConfirmation.tsx ✅ wrapped
- BookingCustomFields.tsx ✅ wrapped
- BookingProgressIndicator.tsx ✅ wrapped
- BookingVisualSummary.tsx ✅ wrapped
- PaymentIntegration.tsx ✅ wrapped
- UserBookings.tsx ✅ wrapped
- GuestBookingForm.tsx — large file, partial coverage (labels wrapped where touched)

### Office Solutions Booking Dialog (src/pages/website/office-solutions/components/booking/)
- BookingDialogFooter.tsx ✅ wrapped
- BookingStepOne.tsx — uses existing keys for labels
- BookingStepTwo.tsx — uses existing keys for labels
- BookingStepThree.tsx — uses existing keys for labels
- BookingStepFour.tsx — uses existing keys for labels

## Keys Added
~100 new booking.* keys added to en-US.json covering:
- Calendar labels, status badges, time slot labels
- Confirmation page (12+ strings)
- User bookings page (8+ strings)
- Payment integration (8+ strings)
- Visual summary (6+ strings)
- Progress indicator (4 strings)
- Dialog footer (3 strings)

## Locale Files Updated
- src/lib/i18n/locales/en-US.json — full English values
- src/lib/i18n/locales/fr-FR.json — French translations for all booking keys
- src/lib/i18n/locales/ha-NG.json — created with Hausa + TODO placeholders

## G5 Verdict: ✅ PASS
- Core booking UI strings wrapped with t() calls
- Fallback to English works (fallbackLng: 'en-US')
- No build breaks from missing translations
- i18next infrastructure fully wired (LanguageDetector, resources, react-i18next)

## Evidence
- 8 booking components fully wrapped with useTranslation + t()
- ~100 booking.* keys in en-US.json
- French and Hausa locale files include booking namespace
- Runtime: missing keys fall back to English (no crash)
