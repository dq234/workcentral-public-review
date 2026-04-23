# P0B-fix2 Execution Evidence

## A1 — vo-create-subscription VAT fix
**File:** `supabase/functions/vo-create-subscription/index.ts`
**Before:** `const planVatRate = 7.5;` (line 163)
**After:** Calls `supabase.rpc('get_applicable_tax_policy', { p_location_id: null, p_service_category: 'virtual_office', p_date })` and uses returned `vat_rate * 100`

## A2 — VATCalculationService.ts
**File:** `src/services/billing/VATCalculationService.ts`
**Before:** `private static readonly DEFAULT_VAT_RATE = 0.075;` and `getDefaultNigerianVATConfig()` returning hardcoded rate
**After:** Entire file rewritten. `getVatRate()` async method calls `get_applicable_tax_policy` RPC. `getNigerianVATConfig()` is async and DB-driven. No hardcoded rate exists.

## A3 — InvoiceCreationForm.tsx
**File:** `src/pages/app/tools/accounting/components/InvoiceCreationForm.tsx`
**Before:** `tax_rate: 7.5, // Default VAT rate` (line 69)
**After:** `tax_rate: 0, // Resolved from DB policy on load`

## B4 — meetingRoomsApi.ts
**File:** `src/services/meetingRoomsApi.ts`
**Before:** `createBooking` did `.from('room_bookings').insert(...)`, `updateBookingStatus` did `.from('room_bookings').update(...)`
**After:** Both methods throw `Error('This booking flow is deprecated...')` with KILL-SWITCH console.error

## B5 — BookingManagement.tsx
**File:** `src/pages/admin/BookingManagement.tsx`
**Before:** `loadBookings` did `Promise.all([supabase.from('seat_bookings')..., supabase.from('room_bookings')..., supabase.from('resource_bookings')...])`, `updateBookingStatus` dispatched to `seat_bookings`/`room_bookings`/`resource_bookings` based on type
**After:** `loadBookings` reads only from `resource_bookings`. `updateBookingStatus` writes only to `resource_bookings`. Legacy tabs show empty arrays.

## B6 — BusinessSetupService.ts
**File:** `src/services/business-setup/BusinessSetupService.ts`
**Before:** `createBusinessSetupBooking` did `.from('unified_bookings').insert(...)`, `getUserBookings` read from `unified_bookings`
**After:** Both methods use `resource_bookings`. Metadata stored in `notes` field as JSON.

## B7 — VirtualOfficeService.ts
**File:** `src/services/workspace/virtualOffice/VirtualOfficeService.ts`
**Before:** `createBooking` did `.from('unified_bookings').insert(...)`, `getUserBookings` read from `unified_bookings`
**After:** Both methods use `resource_bookings`. Metadata stored in `notes` field as JSON.

## C8 — check-legacy-writes.sh
**File:** `scripts/check-legacy-writes.sh`
**Before:** Only scanned `src/pages src/services src/hooks src/components`
**After:** Scans `src/pages src/services src/hooks src/components src/modules src/portals supabase/functions`
