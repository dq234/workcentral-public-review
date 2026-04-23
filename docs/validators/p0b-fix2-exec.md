# P0B-fix2 Execution Report

## Drift Vector Checklist (8 items)

### A) VAT Hardcodes
- [x] **1. vo-create-subscription/index.ts** — Replaced `planVatRate = 7.5` with DB policy lookup via `get_applicable_tax_policy` RPC
- [x] **2. VATCalculationService.ts** — Removed `DEFAULT_VAT_RATE = 0.075`. All rates now resolved from DB via `getVatRate()` async method
- [x] **3. InvoiceCreationForm.tsx** — Changed default `tax_rate: 7.5` to `tax_rate: 0` (resolved from DB on load)

### B) Legacy INSERT/UPDATE Writers
- [x] **4. meetingRoomsApi.ts** — `createBooking` and `updateBookingStatus` kill-switched (throw error, no legacy writes)
- [x] **5. BookingManagement.tsx** — Removed reads from `seat_bookings`/`room_bookings`, all reads from `resource_bookings`. Status updates go to `resource_bookings` only
- [x] **6. BusinessSetupService.ts** — Replaced `unified_bookings` INSERT with `resource_bookings` INSERT. Reads from `resource_bookings`
- [x] **7. VirtualOfficeService.ts** — Replaced `unified_bookings` INSERT with `resource_bookings` INSERT. Reads from `resource_bookings`

### C) Guardrail Script Gap
- [x] **8. check-legacy-writes.sh** — Now scans `src/pages`, `src/services`, `src/hooks`, `src/components`, `src/modules`, `src/portals`, `supabase/functions`

## Summary
All 8 drift vectors closed. Zero skipped items.
