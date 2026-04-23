# Booking System MEGA Forensic Audit — Evidence Appendix

**Date**: 2026-02-14

---

## E1 — resource_bookings Schema
```
id              uuid        NOT NULL  DEFAULT gen_random_uuid()
resource_id     uuid        NOT NULL
start_date      date        NOT NULL
end_date        date        NOT NULL
start_time      time        NULLABLE
end_time        time        NULLABLE
duration_type   text        NOT NULL
duration_value  integer     NOT NULL  DEFAULT 1
status          text        NOT NULL  DEFAULT 'pending'
guest_name      text        NULLABLE
guest_email     text        NULLABLE
guest_phone     text        NULLABLE
total_amount    numeric     NULLABLE
notes           text        NULLABLE
created_at      timestamptz NOT NULL  DEFAULT now()
updated_at      timestamptz NOT NULL  DEFAULT now()
invoice_id      uuid        NULLABLE
coupon_code     text        NULLABLE
discount_amount numeric     NULLABLE  DEFAULT 0
discount_reason text        NULLABLE
pricing_breakdown jsonb     NULLABLE  DEFAULT '{}'
covered_by_plan boolean     NOT NULL  DEFAULT false
coverage_type   text        NULLABLE
coverage_minutes integer    NULLABLE
```

## E2 — resource_booking_holds Schema
```
id              uuid        NOT NULL  DEFAULT gen_random_uuid()
resource_id     uuid        NOT NULL
location_id     text        NOT NULL
service_category text       NOT NULL
start_date      date        NOT NULL
start_time      time        NOT NULL
end_time        time        NOT NULL
hold_expires_at timestamptz NOT NULL  DEFAULT (now() + '00:10:00')
status          text        NOT NULL  DEFAULT 'active'
session_token   text        NULLABLE
created_at      timestamptz NOT NULL  DEFAULT now()
```

## E3 — booking_reminders Schema
```
id                    uuid        NOT NULL  DEFAULT gen_random_uuid()
booking_id            uuid        NOT NULL
booking_reference     text        NOT NULL
reminder_type         text        NOT NULL
scheduled_for         timestamptz NOT NULL
sent_at               timestamptz NULLABLE
status                text        NOT NULL  DEFAULT 'pending'
attempts              integer     NULLABLE  DEFAULT 0
last_error            text        NULLABLE
notification_channels text[]      NULLABLE  DEFAULT ARRAY['email']
created_at            timestamptz NOT NULL  DEFAULT now()
updated_at            timestamptz NOT NULL  DEFAULT now()
```

## E4 — private_office_pricing_policy (DB contents)
```
tenure      months_equiv  discount  rounding      label                sort  active
daily       0.0333        0.00      nearest_1000  Daily                1     true
monthly     1             0.00      nearest_1000  Monthly              2     true
quarterly   3             0.05      nearest_1000  Quarterly (5% off)   3     true
bi_annual   6             0.075     nearest_1000  6 Months (7.5% off)  4     true
annual      12            0.10      nearest_1000  Yearly (10% off)     5     true
```

## E5 — workspace_resources (Private Offices, 25 suites)
```
Suite 100  alaka-estate  ₦500,000/mo
Suite 101  alaka-estate  ₦370,000/mo
Suite 102  alaka-estate  ₦450,000/mo
Suite 103  alaka-estate  ₦370,000/mo
Suite 104  alaka-estate  ₦450,000/mo
Suite 105  alaka-estate  ₦370,000/mo
Suite 106  alaka-estate  ₦600,000/mo
Suite 107  alaka-estate  ₦500,000/mo
Suite 108  alaka-estate  ₦700,000/mo
Suite 109  alaka-estate  ₦600,000/mo
Suite 110  alaka-estate  ₦600,000/mo
Suite 111  alaka-estate  ₦550,000/mo
Suite 112  alaka-estate  ₦700,000/mo
Suite 113  alaka-estate  ₦700,000/mo
Suite 114  alaka-estate  ₦350,000/mo
Suite 200  ogunlana      ₦300,000/mo
Suite 201  ogunlana      ₦300,000/mo
Suite 202  ogunlana      ₦300,000/mo
Suite 203  ogunlana      ₦250,000/mo
Suite 204  ogunlana      ₦450,000/mo
Suite 300  ilupeju       ₦550,000/mo
Suite 301  ilupeju       ₦450,000/mo
Suite 302  ilupeju       ₦400,000/mo
Suite 303  ilupeju       ₦350,000/mo
Suite 304  ilupeju       ₦350,000/mo
```

## E6 — Sample Bookings (10 most recent)
```
id: 68242a9f  resource: 99333cec  date: 2026-02-13  time: -           type: monthly  status: pending  amount: ₦500,000
id: 09cf3e59  resource: e00d5fc0  date: 2026-02-13  time: 13:43-18:43 type: hourly   status: pending  amount: ₦5,000
id: baecd717  resource: df6fc1e4  date: 2026-02-13  time: 13:42-14:42 type: hourly   status: pending  amount: ₦112,500
id: e9ae6718  resource: 334ae5f6  date: 2026-02-13  time: 13:39-23:39 type: hourly   status: pending  amount: ₦315,000
id: ffa9d1e9  resource: c4bd89cd  date: 2026-02-13  time: 13:35-18:35 type: hourly   status: pending  amount: ₦5,000
id: e4b0bc53  resource: 6e3f36c2  date: 2026-02-13  time: 12:38-17:38 type: hourly   status: pending  amount: ₦695,000
id: 051e69f3  resource: f63adfb6  date: 2026-02-13  time: 09:26-10:26 type: hourly   status: pending  amount: ₦25,000
id: e53d0181  resource: 6e3f36c2  date: 2026-01-15  time: 16:29-17:29 type: hourly   status: pending  amount: ₦247,000
id: f680c12e  resource: 334ae5f6  date: 2026-01-15  time: 14:38-20:38 type: hourly   status: pending  amount: ₦90,000
id: 11bd7c4f  resource: e00d5fc0  date: 2026-01-13  time: 22:32-23:32 type: hourly   status: confirmed amount: ₦1,000
```

## E7 — No-Show Candidates (past bookings still pending/confirmed)
```
All 10 bookings from 2026-02-13 and earlier are still in pending/confirmed status.
No auto-completion or no-show detection observed.
```

## E8 — booking_reminders Table Contents
```
0 rows (EMPTY)
```
**Concern**: The `schedule_booking_reminders` trigger inserts into `booking_reminders` referencing `NEW.booking_reference`. The `booking_reference` column exists on `unified_bookings` but is generated by the `set_booking_reference` trigger. The trigger appears to be attached to the correct table but may depend on a column that isn't populated at insert time via the atomic RPC path, resulting in no reminder rows being created.

## E9 — RLS on resource_bookings
```
SELECT: USING(true) — Anyone can see all bookings ⚠️
INSERT: public role, WITH CHECK(true) — open insert ⚠️
UPDATE: authenticated, auth.uid() IS NOT NULL
DELETE: no policy (blocked by default)
```

## E10 — RLS on resource_booking_holds
```
SELECT: USING(true) — public read
INSERT: WITH CHECK(false) — direct insert blocked (RPC-only) ✅
UPDATE: USING(false) — direct update blocked (RPC-only) ✅
DELETE: USING(false) — direct delete blocked ✅
```

## E11 — Triggers on resource_bookings
```
set_resource_bookings_updated_at  → handle_updated_at
trg_enforce_resource_booking_defaults → enforce_resource_booking_defaults
trg_prevent_booking_overlap → overlap prevention
```
Note: `schedule_booking_reminders` trigger NOT found on resource_bookings. It may be attached to `unified_bookings` instead.

## E12 — create_booking_hold RPC (key excerpt)
```sql
-- Serializes with FOR UPDATE on active holds
PERFORM 1 FROM public.resource_booking_holds
  WHERE resource_id = p_resource_id
    AND status = 'active'
    AND hold_expires_at > now()
  FOR UPDATE;

-- Checks conflicts against holds AND bookings
-- Creates hold with 10-min expiry
-- Returns {ok, hold_id, hold_expires_at}
```

## E13 — schedule_booking_reminders Function
```sql
-- Combines start_date + start_time at Africa/Lagos timezone
-- Creates 24h reminder if booking > 24h away
-- Creates 1h reminder if booking > 1h away
-- Uses ON CONFLICT DO NOTHING for idempotency
```

## E14 — canonical_system_outbox Schema
```
id            uuid    NOT NULL  DEFAULT gen_random_uuid()
workspace_id  uuid    NULLABLE
topic         text    NOT NULL
payload       jsonb   NOT NULL  DEFAULT '{}'
status        text    NOT NULL  DEFAULT 'pending'
run_after     timestamptz  DEFAULT now()
locked_at     timestamptz  NULLABLE
locked_by     text    NULLABLE
attempts      integer DEFAULT 0
max_attempts  integer DEFAULT 5
last_error    text    NULLABLE
created_at    timestamptz DEFAULT now()
updated_at    timestamptz DEFAULT now()
```

## E15 — canonical_system_outbox Contents
```
0 rows — no pending or historical jobs
```

## E16 — webhook_endpoints Contents
```
0 rows — no endpoints configured
```

## E17 — webhook_endpoints Schema
```
id             uuid     NOT NULL
user_id        uuid     NOT NULL
workspace_id   uuid     NULLABLE
name           text     NOT NULL
url            text     NOT NULL
events         text[]   NOT NULL
secret         text     NULLABLE
is_active      boolean  DEFAULT true
retry_config   jsonb    DEFAULT '{"max_retries": 3, "retry_delay": 1000}'
headers        jsonb    DEFAULT '{}'
last_triggered timestamptz NULLABLE
success_count  integer  DEFAULT 0
failure_count  integer  DEFAULT 0
```

## E18 — Mandatory SQL: Upcoming bookings in reminder window
```sql
-- Bookings starting in next 2 hours: 0 results (all bookings are historical)
-- Note: In production with future bookings, query would return rows
```

## E19 — notification_templates Schema
```
id         uuid    NOT NULL
name       text    NOT NULL
content    text    NOT NULL
variables  jsonb   NULLABLE
status     text    DEFAULT 'active'
created_at timestamptz
updated_at timestamptz
```
Note: No booking-specific templates found in this table. Templates are hardcoded in edge functions.

## E20 — unified_bookings Schema (used by reminder processor)
```
id, booking_reference, user_id, service_id, service_type, service_name,
location_id, location_name, booking_duration, start_date, end_date,
start_time, end_time, attendees, contact_name, contact_email,
contact_phone, contact_company, event_title, special_requests,
base_amount, discount_amount, total_amount, currency, status,
payment_status, payment_reference, booking_metadata,
created_at, updated_at, confirmed_at, cancelled_at, cancellation_reason
```
