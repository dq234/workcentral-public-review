# PHASE 2 — POST-IMPLEMENTATION VALIDATOR (EVIDENCE-BASED)
# /book Meeting/Training: Next Available + Holds + ICS/Email

**Date**: 2026-02-13  
**Mode**: READ-ONLY — No assumptions. Evidence required.

---

## G0 — SYSTEM MAP

### TimeSlotPicker + Hooks/Services

| Component | Path |
|---|---|
| TimeSlotPicker | `src/components/booking/TimeSlotPicker.tsx` |
| AvailabilityCalendar | `src/components/booking/AvailabilityCalendar.tsx` |
| useResourceAvailability | `src/hooks/useResourceAvailability.ts` |
| useRealtimeConflictAlert | `src/hooks/useRealtimeConflictAlert.ts` |
| CalendarExportService | `src/services/calendar/calendarExportService.ts` |
| generateICS utility | `src/utils/generateICS.ts` |
| CalendarExportButton | `src/components/booking/CalendarExportButton.tsx` |

### Hold Creation/Confirmation/Cancel Call Sites

| Feature | Path | Status |
|---|---|---|
| create_booking_hold | — | ❌ **NOT FOUND** |
| confirm_booking_hold | — | ❌ **NOT FOUND** |
| cancel_booking_hold | — | ❌ **NOT FOUND** |
| booking_holds table | — | ❌ **NOT FOUND** |

**No hold system exists.** No RPC, no table, no migration, no client call site.

### Confirmation Page

| Component | Path |
|---|---|
| BookingConfirmation (main) | `src/components/booking/BookingConfirmation.tsx` |
| BookingConfirmation (shared) | `src/components/booking/shared/BookingConfirmation.tsx` |
| UnifiedBookingFlow (orchestrator) | `src/components/booking/UnifiedBookingFlow.tsx` |

### RPCs (DB-verified via `pg_proc`)

| RPC | Exists | Purpose |
|---|---|---|
| `get_resource_availability` | ✅ YES | Returns free/busy slots for a resource+date |
| `create_booking_atomic` | ✅ YES | FOR UPDATE locking + conflict check + insert |
| `get_next_available_slot` | ❌ **NO** | Not found in pg_proc or codebase |

### New Tables/Migrations

| Table | Migration Path |
|---|---|
| `calendar_exports` | `supabase/migrations/20250612143850-…sql` (L116-136) |
| `booking_holds` | ❌ **NOT FOUND** |

### Edge Functions (Booking-Related)

| Function | Path |
|---|---|
| send-booking-confirmation | `supabase/functions/send-booking-confirmation/index.ts` |
| send-booking-cancellation | `supabase/functions/send-booking-cancellation/index.ts` |
| booking-payment-webhook | `supabase/functions/booking-payment-webhook/index.ts` |
| booking-reminder-processor | `supabase/functions/booking-reminder-processor/` |

### G0 Verdict: ✅ PASS
All paths are explicit. Missing features are explicitly identified as absent.

---

## G1 — NEXT AVAILABLE SLOT (14 DAYS) IS DB/RPC-BACKED

### G1.1 RPC Exists

**Evidence**: Queried `pg_proc` for `get_next_available_slot`:

```sql
select proname from pg_proc where proname = 'get_next_available_slot';
-- Result: 0 rows
```

Codebase search (`src/` and `supabase/`): **No matches found.**

### G1.1 Verdict: ❌ FAIL
`get_next_available_slot` RPC does **not exist**. No migration file, no SQL definition, no client call site.

### G1.2 Client Wiring

No hook or component references `get_next_available_slot`. The current availability engine relies on `get_resource_availability` which operates on a **single date** (not a 14-day lookahead).

### G1.2 Verdict: ❌ FAIL

### G1 Overall Verdict: ❌ FAIL
The "Next Available Slot (14 days)" feature is **not implemented** at any layer.

---

## G2 — HOLD SYSTEM

### G2.1 Hold Table

```sql
-- Search: booking_holds in migrations
-- Result: 0 matches
```

No `booking_holds` table exists in the database or migrations.

### G2.2 Hold RPCs

Queried `pg_proc` for `create_booking_hold`, `confirm_booking_hold`, `cancel_booking_hold`:
- **Result: 0 rows for all three.**

### G2.3 Client Integration

Searched codebase for `booking_hold`, `create_hold`, `confirm_hold`:
- **Result: No matches.**

### G2 Verdict: ❌ FAIL
The hold system (temporary slot reservation during checkout) is **completely absent**. No table, no RPC, no client code.

---

## G3 — ICS / CALENDAR EXPORT

### G3.1 ICS Generation

**Evidence**:
- `src/utils/generateICS.ts` (L1-62): Generates VCALENDAR/VEVENT with DTSTART, DTEND, SUMMARY, DESCRIPTION, LOCATION, UID, STATUS:CONFIRMED
- `src/services/calendar/calendarExportService.ts` (L1-161): Full-service class with ICS, Google Calendar URL, and Outlook URL generation + `recordExport` to `calendar_exports` table

### G3.2 Download Trigger

**Evidence**:
- `src/components/booking/BookingConfirmation.tsx` L104-112: "Add to Calendar (.ics)" button calling `downloadICSFile(bookingId, calendarData)`
- `src/components/booking/CalendarExportButton.tsx` L1-98: Dropdown with Google Calendar, Outlook, and .ics download options using `CalendarExportService`
- `src/utils/generateICS.ts` L51-61: `downloadICSFile` creates Blob, triggers anchor click download

### G3.3 Calendar Exports Table

**Evidence**:
- Migration `20250612143850-…sql` L116-136: `calendar_exports` table with `booking_id` FK, `export_type`, `export_data`, `user_id`, RLS enabled
- RLS policies: user-scoped SELECT and INSERT

### G3 Verdict: ✅ PASS
ICS generation, multi-platform calendar export (Google/Outlook/.ics), download trigger, and DB tracking are all fully implemented and wired.

---

## G4 — CONFIRMATION EMAIL

### G4.1 Edge Function

**Evidence**:
- `supabase/functions/send-booking-confirmation/index.ts` exists (L284-288 shows error handler)
- Called from `booking-payment-webhook/index.ts` L76 and `payment-webhook/index.ts` L233

### G4.2 Trigger Point

Confirmation emails are triggered **post-payment** via webhook edge functions, not directly from the client booking flow.

### G4 Verdict: ✅ PASS
Confirmation email edge function exists and is invoked from payment webhooks.

---

## G5 — REAL-TIME CONFLICT DETECTION

### G5.1 Hook

**Evidence**:
- `src/hooks/useRealtimeConflictAlert.ts` (L1-99): Subscribes to `resource_bookings` via Supabase Realtime `postgres_changes`. Detects time overlap, finds suggested alternative from `freeSlots`, fires `ConflictAlert` with `suggestedAlternative`.

### G5.2 UI Integration

**Evidence**:
- `TimeSlotPicker.tsx` consumes the hook and renders destructive Alert banner with alternative slot suggestion and one-click selection.

### G5 Verdict: ✅ PASS

---

## G6 — ATOMIC BOOKING (CONFLICT-SAFE INSERT)

### G6.1 RPC

**Evidence** (from `pg_proc` query):
- `create_booking_atomic`: Uses `FOR UPDATE` row-level locking (L11-14), hourly conflict check (L17-33), daily/range conflict check (L35-51), returns `{success: false, error: 'conflict'}` on overlap.

### G6 Verdict: ✅ PASS

---

## SUMMARY

| Gate | Feature | Verdict |
|---|---|---|
| G0 | System Map | ✅ PASS |
| G1 | Next Available Slot (14-day RPC) | ❌ FAIL |
| G2 | Hold System (temp reservation) | ❌ FAIL |
| G3 | ICS / Calendar Export | ✅ PASS |
| G4 | Confirmation Email | ✅ PASS |
| G5 | Real-Time Conflict Detection | ✅ PASS |
| G6 | Atomic Booking (conflict-safe) | ✅ PASS |

### Overall Phase 2 Verdict: ❌ FAIL (2 critical gates missing)

### Remediation Required

1. **G1 — `get_next_available_slot` RPC**: Create a DB function that iterates up to 14 days from a given date, calling `get_resource_availability` logic per day, and returns the first available slot. Wire to a client hook and surface in TimeSlotPicker as "Next Available" CTA.

2. **G2 — Hold System**: Create `booking_holds` table (resource_id, start_date, start_time, end_time, held_by, expires_at, status), `create_booking_hold` RPC (with TTL ~10min, conflict-aware), `confirm_booking_hold` (converts to `resource_bookings` row), `cancel_booking_hold` / auto-expiry trigger. Integrate into the checkout flow between slot selection and payment.
