# PHASE 2 RESCUE VALIDATOR
## /book Meeting/Training: Next Available + Holds (G1 + G2) + Non-Regression

**Date**: 2026-02-13  
**Mode**: READ-ONLY — Evidence-based.

---

## G1 — NEXT AVAILABLE SLOT RPC EXISTS + USED

### G1.1 RPC Exists (SQL Proof)

```sql
select proname from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and proname = 'get_next_available_slot';
-- Result: [get_next_available_slot] ✅
```

**Definition evidence**: `STABLE SECURITY DEFINER`, `search_path = 'pg_catalog', 'public'`. Scans `0..p_days_ahead` (default 14), calls `public.get_resource_availability()` per day, returns first free slot from `free_slots->0`.

**Return shape**: `{found, next_slot:{date, start_time, end_time, label}, scanned_days, reason}`

### G1.1 Verdict: ✅ PASS

### G1.2 Frontend Calls RPC

**Evidence**:
- Service: `src/services/workspace/booking/nextAvailableService.ts` (L27)
  ```typescript
  const { data, error } = await supabase.rpc('get_next_available_slot', {
    p_resource_id: resourceId,
    p_start_date: startDate,
    p_duration_minutes: durationMinutes,
    p_days_ahead: daysAhead, // default 14
  });
  ```

- Consumer: `src/components/booking/TimeSlotPicker.tsx` (L281-316)
  - "Find next available slot" button calls `getNextAvailableSlot(resourceId, dateStr, durationMinutes, 14)`
  - On success: calls `onDateJump(nextDate)` to jump calendar, calls `onTimeSelect()` to auto-select slot
  - On not found: shows "No availability in the next 14 days."

### G1.2 Verdict: ✅ PASS

### G1.3 Date Jump Wiring

**Evidence**:
- `AvailabilityCalendar.tsx` accepts `onDateJump` prop (L18), passes to `TimeSlotPicker` (L110-114)
- On date jump: `setViewMonth(date)` + `handleDateSelect(date)` updates calendar month and selection

### G1 Overall Verdict: ✅ PASS

---

## G2 — HOLD SYSTEM EXISTS + ENFORCED BEFORE PAYMENT

### G2.1 Table Exists (Schema Proof)

```sql
select column_name, data_type
from information_schema.columns
where table_name='resource_booking_holds'
order by ordinal_position;
```

| column_name | data_type |
|---|---|
| id | uuid |
| resource_id | uuid |
| location_id | text |
| service_category | text |
| start_date | date |
| start_time | time without time zone |
| end_time | time without time zone |
| hold_expires_at | timestamp with time zone |
| status | text |
| session_token | text |
| created_at | timestamp with time zone |

**CHECK constraint**: `status IN ('active', 'consumed', 'expired', 'cancelled')`  
**RLS**: Enabled. SELECT public read, INSERT/UPDATE/DELETE blocked (false). All mutations via SECURITY DEFINER RPCs.

### G2.1 Verdict: ✅ PASS

### G2.2 Conflict Safety Is Provable

**Evidence** (from `create_booking_hold` RPC definition):
1. `PERFORM 1 FROM resource_booking_holds WHERE ... FOR UPDATE` — row-level locking serializes concurrent hold attempts
2. Checks overlap with active holds: `start_time < p_end_time AND end_time > p_start_time` where `status = 'active' AND hold_expires_at > now()`
3. Checks overlap with confirmed bookings: same overlap logic on `resource_bookings` where `status NOT IN ('cancelled', 'rejected')`
4. Returns `{ok: false, reason: 'conflict'}` if any overlap detected

### G2.2 Verdict: ✅ PASS

### G2.3 RPCs Exist

```sql
select proname from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and proname in ('create_booking_hold','confirm_booking_from_hold','cancel_hold');
-- Result: [cancel_hold, confirm_booking_from_hold, create_booking_hold] ✅
```

All 3 RPCs: `SECURITY DEFINER`, `search_path = 'pg_catalog', 'public'`.

- `create_booking_hold`: Validates → locks → conflict checks (holds + bookings) → inserts hold → returns `{ok, hold_id, hold_expires_at}`
- `confirm_booking_from_hold`: Locks hold → validates active + not expired → calls `create_booking_atomic()` → marks hold `consumed`
- `cancel_hold`: Marks hold `cancelled`

### G2.3 Verdict: ✅ PASS

### G2.4 UI Enforces Hold-Before-Payment

**Evidence** (`src/components/booking/UnifiedBookingFlow.tsx`):

1. **Hold creation on "Proceed to Payment"** (L130-160):
   ```typescript
   if (isHourlyService && selectedBooking.selectedDateTime && !holdId) {
     const holdResult = await createBookingHold({ ... });
     if (!holdResult.ok) { /* show conflict error, block payment */ }
     setHoldId(holdResult.hold_id!);
     setHoldExpiresAt(holdResult.hold_expires_at!);
   }
   ```

2. **Countdown timer** (L60-76):
   ```typescript
   useEffect(() => {
     if (!holdExpiresAt) return;
     const tick = () => {
       const remaining = Math.max(0, Math.floor((new Date(holdExpiresAt).getTime() - Date.now()) / 1000));
       if (remaining <= 0) { setHoldId(null); setCurrentStep('selection'); }
     };
     const interval = setInterval(tick, 1000);
   }, [holdExpiresAt]);
   ```
   UI badge: `⏳ Slot held for M:SS` (L593-598)

3. **Confirm uses `confirmBookingFromHold`** (L257, L352):
   ```typescript
   if (holdId) {
     atomicResult = await confirmBookingFromHold({ hold_id: holdId, ... });
   } else {
     atomicResult = await createBookingAtomic({ ... }); // non-hourly fallback
   }
   ```

4. **Cancel/back releases hold** (L445-452, L461-466, L477-482):
   ```typescript
   if (holdId) { cancelBookingHold(holdId).catch(() => {}); setHoldId(null); }
   ```

5. **Hold expiry resets flow** (L69-72):
   ```typescript
   if (remaining <= 0) {
     toast.error('Your hold has expired. Please select the time slot again.');
     setCurrentStep('selection');
   }
   ```

### G2.4 Verdict: ✅ PASS

---

## G3 — NON-REGRESSION (Previously PASS Gates)

### ICS Generation
- `src/utils/generateICS.ts` — unchanged ✅
- `src/components/booking/BookingConfirmation.tsx` L104-112 — download button unchanged ✅
- `src/services/calendar/calendarExportService.ts` — unchanged ✅
- `src/components/booking/CalendarExportButton.tsx` — unchanged ✅

### Confirmation Email
- `supabase/functions/send-booking-confirmation/` — unchanged ✅
- Invoked in covered path (L304) and payment success path (L402) — unchanged ✅

### Real-Time Conflict Detection
- `src/hooks/useRealtimeConflictAlert.ts` — unchanged ✅
- `TimeSlotPicker.tsx` still renders conflict alert with suggested alternative — unchanged ✅

### Atomic Booking
- `create_booking_atomic` RPC — unchanged ✅
- Used inside `confirm_booking_from_hold` for hold-based bookings ✅
- Used directly for non-hourly (private office, coworking) bookings — fallback preserved ✅

### G3 Verdict: ✅ PASS — No regressions detected.

---

## SUMMARY

| Gate | Feature | Verdict |
|---|---|---|
| G1 | Next Available Slot (14-day RPC + UI) | ✅ PASS |
| G2 | Hold System (table + RPCs + UI enforcement) | ✅ PASS |
| G3 | Non-Regression (ICS/Email/Realtime/Atomic) | ✅ PASS |

### Overall Phase 2 Rescue Verdict: ✅ PASS

### New File Map

| Layer | Path |
|---|---|
| Hold Service | `src/services/workspace/booking/holdService.ts` |
| Next Available Service | `src/services/workspace/booking/nextAvailableService.ts` |
| Hold Table Migration | `supabase/migrations/` (resource_booking_holds) |
| RPCs Migration | `supabase/migrations/` (get_next_available_slot, create_booking_hold, confirm_booking_from_hold, cancel_hold) |
| TimeSlotPicker (updated) | `src/components/booking/TimeSlotPicker.tsx` |
| AvailabilityCalendar (updated) | `src/components/booking/AvailabilityCalendar.tsx` |
| UnifiedBookingFlow (updated) | `src/components/booking/UnifiedBookingFlow.tsx` |
