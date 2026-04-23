# Hub Ops Phase 3A — Delivery Orchestrator Evidence

## Card Inventory

| Card | Source | Drilldown |
|---|---|---|
| Delivery Settings | `hub_ops_delivery_settings` | Inline edit |
| Notification Channels | `hub_ops_notification_channels` | Add/delete modal |
| Delivery Log | `hub_ops_brief_artifacts` | Per-day audit table |
| Send Now / Dry Run | `hub-ops-delivery-orchestrator` | Triggers orchestrator |

## Data Source Map

| Component | Table/Function | Query Pattern |
|---|---|---|
| Channel list | `hub_ops_notification_channels` | `SELECT * WHERE workspace_id = ? AND is_active = true` |
| Delivery log | `hub_ops_brief_artifacts` | `SELECT * WHERE workspace_id = ? AND day = ?` |
| Settings | `hub_ops_delivery_settings` | `SELECT * WHERE workspace_id = ?` (single row) |
| Orchestrator | `hub-ops-delivery-orchestrator` | Edge function invocation |
| PDF gen | `generate-hub-ops-brief-pdf` | Edge function → `hub_ops_executive_briefs` + storage |
| Email | `send-hub-ops-brief-email` | Edge function → Resend API |

## SSOT Write Audit

### Delivery Orchestrator writes to:
- `hub_ops_brief_artifacts` — INSERT for each delivery attempt ✅

### Delivery Orchestrator reads from:
- `hub_ops_delivery_settings` — workspace config ✅
- `hub_ops_executive_briefs` — brief content ✅
- `hub_ops_notification_channels` — active channels ✅

### Delivery Orchestrator does NOT write to:
- `hub_ops_sessions` ✅
- `hub_ops_events` ✅
- `hub_power_events` ✅
- `hub_daily_operations` ✅

## Example Artifact Rows

### Email Sent
```json
{
  "id": "uuid",
  "workspace_id": "ws-uuid",
  "day": "2026-02-17",
  "artifact_type": "email",
  "status": "sent",
  "channel_target": "admin@workcentral.ng",
  "channel_id": "channel-uuid",
  "attempt_count": 1,
  "payload": { "subject": "Hub Ops Daily Brief — 2026-02-17 — Lekki Hub" },
  "last_error": null,
  "sent_at": "2026-02-17T18:05:00Z"
}
```

### Slack Skipped (no webhook)
```json
{
  "id": "uuid",
  "workspace_id": "ws-uuid",
  "day": "2026-02-17",
  "artifact_type": "slack_digest",
  "status": "skipped",
  "channel_target": "slack-alias",
  "payload": { "text": "📊 Hub Ops Brief...", "blocks": [...] },
  "attempt_count": 0,
  "last_error": null
}
```

### Email Failed
```json
{
  "id": "uuid",
  "workspace_id": "ws-uuid",
  "day": "2026-02-17",
  "artifact_type": "email",
  "status": "failed",
  "channel_target": "bad@invalid",
  "attempt_count": 1,
  "last_error": "RESEND_API_KEY not configured"
}
```

## RLS Evidence

### hub_ops_notification_channels
- SELECT: `is_workspace_member(workspace_id)` — policy name: "Workspace members can read notification channels"
- ALL: `is_workspace_member(workspace_id)` — policy name: "Workspace members can manage notification channels"

### hub_ops_delivery_settings
- SELECT: `is_workspace_member(workspace_id)`
- ALL: `is_workspace_member(workspace_id)`

### hub_ops_brief_artifacts
- Existing RLS from Phase 3 migration — workspace-scoped

## Edge Function Auth

### hub-ops-delivery-orchestrator
- Accepts: `x-cron-secret` header (for scheduled execution) OR `Authorization: Bearer <JWT>` (for manual admin trigger)
- JWT validated via `supabase.auth.getClaims(token)`
- Service role used for all DB operations (writes to artifacts)

### generate-hub-ops-brief-pdf
- Requires `Authorization` header
- Uses service role for storage upload
- Returns signed URL with 3600s TTL

### send-hub-ops-brief-email
- Uses service role internally
- Requires `RESEND_API_KEY` secret
- Sends via Resend API from `notifications@workcentral.ng`
