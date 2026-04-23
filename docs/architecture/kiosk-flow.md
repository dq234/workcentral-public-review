# Kiosk Architecture — Flow Overview
## Version: 1.0
## Date: 2026-02-11

---

## Route Map

```
/kiosk                → KioskHome (4-lane selector)
/kiosk/visitor        → EnhancedVisitorKiosk (full visitor flow)
/kiosk/members        → MemberArrivalKiosk (member check-in)
/kiosk/checkout       → VisitorCheckout
/kiosk/success        → KioskSuccess (post check-in confirmation)
/kiosk/*              → KioskNotFound (non-hiding fallback + telemetry)
```

## 4-Lane Home Screen

```
┌─────────────────────────────────┐
│         WorkCentral Kiosk       │
│    What brings you here today?  │
├─────────────────┬───────────────┤
│ 🔁 Returning    │ 👥 Visiting   │
│   Visitor       │   Someone     │
│ (phone/email    │ (company →    │
│  → 1-tap)       │  host → form) │
├─────────────────┼───────────────┤
│ 💼 Member /     │ 🆕 First Time │
│   Staff         │   Here        │
│ (quick code     │ (guided full  │
│  check-in)      │  registration)│
└─────────────────┴───────────────┘
```

## Data Flow

```
Kiosk (anonymous) 
  → SECURITY DEFINER RPC (lookup)
  → Edge Function (check-in, service_role)
    → canonical_visitor_visits (INSERT)
    → kiosk_event_buffer (telemetry)
    → visitor-outbox-processor (notifications)
      → send-visitor-notification (host email)
      → send-visitor-confirmation (visitor email)
      → reception-notify-sms (if configured)
```

## Security Model

- **Fail-closed**: Kiosk is anonymous intake → treated as hostile client
- **Write paths**: Only via SECURITY DEFINER RPCs or edge functions with service_role
- **RLS**: `canonical_visitor_visits` INSERT requires service role
- **Dedupe**: `dedupe_key` on visitor visits prevents duplicate check-ins
- **Rate limiting**: Per-device fingerprint + per-email/phone via `api_rate_limits`
- **Hub binding**: `kiosk_devices` table binds terminal to workspace/location

## Key Tables

| Table | Purpose |
|-------|---------|
| `kiosk_devices` | Terminal → workspace binding |
| `canonical_visitor_visits` | Audit trail for all check-ins |
| `kiosk_events` | Anonymous telemetry |
| `kiosk_event_buffer` | Buffered events for batch processing |
| `visitor_hosts` | Host directory (scoped by workspace) |

## Key Hooks

| Hook | Purpose |
|------|---------|
| `useKioskWorkspace` | Resolves workspace from URL or default |
| `useKioskCheckIn` | Visitor check-in with offline queue |
| `useKioskMemberCheckIn` | Member check-in via edge function |
| `useKioskOfflineQueue` | IndexedDB queue for offline resilience |
| `useReturningVisitor` | Detects repeat visitors by email |
