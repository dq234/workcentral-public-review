# WorkCentral Booking Webhook Payload Reference

## Overview

All booking lifecycle events are emitted to the `canonical_system_outbox` table as outbox events.
External webhook consumers (Zapier, IFTTT, Slack, Sheets, Bizavest) receive these payloads
via the `outbox-worker` edge function, which delivers to configured `canonical_webhook_events` endpoints.

## Event Topics

| Topic | Trigger | Description |
|---|---|---|
| `booking.created` | New booking inserted | Fires on INSERT to `resource_bookings` |
| `booking.confirmed` | Status → confirmed | Payment verified or staff confirmation |
| `booking.cancelled` | Status → cancelled | Customer or staff cancellation |
| `booking.completed` | Status → completed | Session marked complete |
| `booking.no_show` | Status → no_show | 60-min grace period expired, no check-in |
| `booking.pending` | Status → pending | Booking reverted to pending |

## Payload Schema (JSON)

Every event includes the following fields:

```json
{
  "booking_id": "uuid",
  "booking_ref": "uuid-string",
  "resource_id": "uuid",
  "status": "confirmed | cancelled | completed | no_show | pending",
  "guest_name": "string | null",
  "guest_email": "string | null",
  "start_date": "YYYY-MM-DD",
  "end_date": "YYYY-MM-DD",
  "start_time": "HH:MM:SS | null",
  "end_time": "HH:MM:SS | null",
  "total_amount": "number | null",
  "created_by": "uuid | null",
  "event_timestamp": "ISO-8601 timestamptz"
}
```

## Example Payloads

### booking.created

```json
{
  "booking_id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "booking_ref": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "resource_id": "f1e2d3c4-b5a6-7890-1234-567890abcdef",
  "status": "pending",
  "guest_name": "Adebayo Ogunlesi",
  "guest_email": "adebayo@example.com",
  "start_date": "2026-02-20",
  "end_date": "2026-02-20",
  "start_time": "10:00:00",
  "end_time": "12:00:00",
  "total_amount": 45000,
  "created_by": null,
  "event_timestamp": "2026-02-14T09:30:00+01:00"
}
```

### booking.confirmed

```json
{
  "booking_id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "booking_ref": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "resource_id": "f1e2d3c4-b5a6-7890-1234-567890abcdef",
  "status": "confirmed",
  "guest_name": "Adebayo Ogunlesi",
  "guest_email": "adebayo@example.com",
  "start_date": "2026-02-20",
  "end_date": "2026-02-20",
  "start_time": "10:00:00",
  "end_time": "12:00:00",
  "total_amount": 45000,
  "created_by": "user-uuid-here",
  "event_timestamp": "2026-02-14T09:35:00+01:00"
}
```

### booking.no_show

```json
{
  "booking_id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "booking_ref": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "resource_id": "f1e2d3c4-b5a6-7890-1234-567890abcdef",
  "status": "no_show",
  "guest_name": "Adebayo Ogunlesi",
  "guest_email": "adebayo@example.com",
  "start_date": "2026-02-20",
  "end_date": "2026-02-20",
  "start_time": "10:00:00",
  "end_time": "12:00:00",
  "total_amount": 45000,
  "created_by": null,
  "event_timestamp": "2026-02-20T13:00:00+01:00"
}
```

## Integration Notes

### Zapier / IFTTT
- Subscribe to the webhook URL provided in workspace settings
- Filter by `status` field to trigger specific zaps
- Use `booking_ref` as the unique identifier

### Slack
- Use incoming webhook to post to a channel
- Format: `{guest_name} booked {resource_name} on {start_date} ({status})`

### Google Sheets
- Map columns to payload fields
- Use `event_timestamp` for ordering

### Bizavest
- Use `booking_id` + `total_amount` for financial reconciliation
- `status = confirmed` triggers revenue recognition

## Security

- All outbox events are processed via `SUPABASE_SERVICE_ROLE_KEY` (never exposed to clients)
- Webhook deliveries should include HMAC signatures for verification
- The `canonical_system_outbox` table has deny-all RLS for authenticated/anon users
- Only `service_role` can read/write outbox events

## Retry Policy

- Max 5 attempts with exponential backoff
- Dead-letter after 5 failures (status = 'dead_letter')
- Workers use `SELECT ... FOR UPDATE SKIP LOCKED` to prevent duplicate processing
