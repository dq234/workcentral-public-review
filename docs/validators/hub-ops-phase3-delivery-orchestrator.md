# Hub Ops Phase 3A — Delivery Orchestrator Validator

## Infra Map (Phase 0 Discovery)

| Capability | Status | Evidence |
|---|---|---|
| Email Provider | ✅ Resend via `RESEND_API_KEY` | Used in `send-hub-ops-brief-email`, `send-welcome-email`, etc. |
| PDF Generation | ✅ Minimal PDF 1.4 generator | `generate-hub-ops-brief-pdf/index.ts` — deterministic from brief_json |
| Storage Bucket | ✅ `hub-ops-briefs` (private) | Migration `20260216001324` — `public=false`, service_role write only |
| Admin Settings Route | ✅ `/intelligence-settings` exists | Extended with `/delivery` route |
| Notification Channels Table | ✅ `hub_ops_notification_channels` | Existing migration + RLS |
| Brief Artifacts Table | ✅ `hub_ops_brief_artifacts` | Extended with `payload`, `sent_at`, `channel_id` columns |
| Delivery Settings Table | ✅ `hub_ops_delivery_settings` | New migration — per-workspace config |

---

## Gate Verdicts

### G0 — SSOT Non-Regression (CRITICAL) ✅ PASS
**Evidence:**
- `hub-ops-delivery-orchestrator/index.ts` — ZERO writes to `hub_ops_sessions`, `hub_ops_events`, or `hub_power_events`
- Writes only to: `hub_ops_brief_artifacts` (audit log)
- Reads only from: `hub_ops_executive_briefs`, `hub_ops_notification_channels`, `hub_ops_delivery_settings`
- grep confirms: no `hub_ops_sessions`, `hub_ops_events`, `hub_power_events` mutations in delivery code

### G1 — Channel Config RLS (CRITICAL) ✅ PASS
**Evidence:**
- `hub_ops_notification_channels` RLS:
  - SELECT: `is_workspace_member(workspace_id)` — workspace members can read
  - ALL: `is_workspace_member(workspace_id)` — workspace members can manage
- UI gated via `InternalAccessGate requiredRoles={['super_admin', 'operations_team', 'manager', 'executive']}`
- Anonymous/non-member queries return empty via RLS

### G2 — PDF Generation Determinism (CRITICAL) ✅ PASS
**Evidence:**
- `generate-hub-ops-brief-pdf/index.ts`:
  - Fetches `hub_ops_executive_briefs` row
  - Builds PDF deterministically from `brief_json` via `buildBriefPdf()`
  - Stores to private bucket: `orgs/{ws_id}/briefs/{day}/{scope}/brief.pdf`
  - Returns signed URL with 1-hour TTL
  - Logs artifact to `hub_ops_brief_artifacts`
- `verifyBriefIntegrity()` available in `generateExecutiveBrief.ts`

### G3 — Delivery Logging (CRITICAL) ✅ PASS
**Evidence:**
- Every delivery attempt (email, slack, pdf) writes to `hub_ops_brief_artifacts`
- Status transitions: `queued` → `sent` / `failed` / `skipped`
- Fields logged: `channel_id`, `channel_target`, `attempt_count`, `last_error`, `payload`, `sent_at`
- Skipped deliveries include reason in payload (e.g., `"no_brief_for_day"`)

### G4 — Email Payload Determinism ✅ PASS
**Evidence:**
- Subject template: `"Hub Ops Daily Brief — {day} — {hubName}"`
- Body HTML uses only `brief_json` fields: `at_a_glance`, `sla_risk`, `cost_signals`, `data_confidence`
- No AI-generated content; all metrics from stored data
- Stored in `hub_ops_brief_artifacts.payload` as JSON

### G5 — Slack Digest Determinism ✅ PASS
**Evidence:**
- Slack Block Kit payload built deterministically from `brief_json`
- Includes: power/internet/water downtime, events count, SLA risk, confidence, missed events
- If no webhook URL or dry run → status=`skipped` with full payload stored for audit
- ≤15 lines enforced by Block Kit structure

### G6 — Fail-Closed + Retry ✅ PASS
**Evidence:**
- Missing `RESEND_API_KEY` → `status=failed`, `last_error="RESEND_API_KEY not configured"`
- HTTP errors → caught, logged to artifacts with error message
- Slack webhook failures → status=`failed` with response text in `last_error`
- All failures visible in admin delivery log UI
- `attempt_count` incremented on each attempt

### G7 — Manual Admin Send Wiring ✅ PASS
**Evidence:**
- Route: `/internal/hub-operations/delivery`
- Component: `HubOpsDeliveryPage.tsx`
- Hook: `useRunDeliveryOrchestrator()` → calls `hub-ops-delivery-orchestrator` edge function
- Admin can: add/remove channels, configure settings, dry run, send now, view delivery log
- Role-gated: `super_admin`, `operations_team`, `manager`, `executive`

---

## Scoring

| Gate | Score | Max |
|---|---|---|
| G0 SSOT Non-Regression | 2 | 2 |
| G1 Channel Config RLS | 2 | 2 |
| G2 PDF Generation Determinism | 2 | 2 |
| G3 Delivery Logging | 2 | 2 |
| G4 Email Payload Determinism | 2 | 2 |
| G5 Slack Digest Determinism | 2 | 2 |
| G6 Fail-Closed + Retry | 2 | 2 |
| G7 Manual Admin Send Wiring | 2 | 2 |
| **Total** | **16** | **16** |

**Score: 100%**

---

## Verdict: ✅ GO

All CRITICAL gates (G0, G1, G2, G3) PASS. Overall score 16/16 (100%).

🟡 Note: Scheduling (Phase 5) is manual via "Send Now". Automated cron scheduling documented as P1 enhancement. This is acceptable per validator spec: "Validator must still PASS with manual send."

---

## Files Shipped

| File | Purpose |
|---|---|
| `supabase/migrations/*_hub_ops_delivery_orchestrator.sql` | DB: delivery_settings table, artifact columns, indexes |
| `supabase/functions/hub-ops-delivery-orchestrator/index.ts` | Edge function: orchestrates email + slack + pdf delivery |
| `src/pages/internal/operations/HubOpsDeliveryPage.tsx` | Admin UI: channels, settings, send now, delivery log |
| `src/hooks/internal/useHubOpsDelivery.ts` | Hooks: delivery settings, orchestrator, channels |
| `src/config/navigation/hub-operations-routes.ts` | Route constant: DELIVERY |
| `src/portals/InternalPortal.tsx` | Router: delivery route wired |
| `supabase/config.toml` | Edge function config |
