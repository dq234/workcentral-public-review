# P0 Hardening Pack — System Map

## Hub Ops Event Write Paths

| Write Path | File | Table | Idempotency |
|---|---|---|---|
| Power events | `src/hooks/internal/useHubPowerEvents.ts` | `hub_power_events` | Deterministic key via `makeIdempotencyKey()` + DB unique index on `idempotency_key` |
| Internet/Water sessions | `src/hooks/internal/useHubOpsSessions.ts` | `hub_ops_sessions` | Server-side RPC (`start_ops_session`) with DB-level guards |

### Idempotency Helper
- `src/utils/idempotency.ts` — `makeIdempotencyKey(hubId, eventType, actorId, payload)`
- Deterministic: `hash(hubId|eventType|actorId|normalizedPayload|timeBucket30s)`
- Client in-flight set prevents double-click

## Booking Billing Write Path

| Component | File | Tables |
|---|---|---|
| Payment webhook | `supabase/functions/payment-webhook/index.ts` | `resource_bookings`, `invoices`, `invoice_items`, `booking_audit_log` |
| Invoice numbering | DB function `generate_invoice_number()` | Sequence `invoice_number_seq` → `WC-INV-YYYY-NNNNNN` |
| Tax policy | DB table `billing_tax_policies` + RPC `get_applicable_tax_policy()` | Dynamic VAT lookup by location/service/date |

## Legacy Tables Identified

| Legacy Table | Files Referencing | Status |
|---|---|---|
| `unified_bookings` | ~~availabilityService.ts~~, ~~UnifiedAnalyticsService.ts~~, ~~useCustomerOnboarding.ts~~ | **FIXED** → redirected to `resource_bookings` |
| `room_bookings` | meetingRoomsApi.ts, roomBookingService.ts, enhancedConflictService.ts | **GUARDED** — deprecation headers + enhancedConflictService redirected to `resource_bookings` |
| `seat_bookings` | seatBookingService.ts | **GUARDED** — deprecation header added |
| `meeting_rooms` | meetingRoomService.ts (×2), useEnhancedBookingSystem.ts, meetingRoomsApi.ts | **GUARDED** — deprecation headers added |
| `biz_reservations` | BookingServices.ts | **GUARDED** — deprecation header added |
| `biz_rooms` | ServiceSelectionStep.tsx, ResourceBookingWizard.tsx | UI-only catalogue display, not booking write path |
| `biz_locations` | LocationSelectionStep.tsx, CatalogueGrid.tsx | UI-only catalogue display |
| `biz_price_books` | BookingServices.ts, ServiceSelectionStep.tsx | Catalogue pricing display only |
