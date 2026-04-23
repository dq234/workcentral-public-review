# Hub Ops Phase 3A.1 — Cron Scheduling Validator

## Scheduling Approach

**Chosen: Supabase pg_cron + pg_net (Option 1)**

- pg_cron job: `hub-ops-delivery-cron` runs every 5 minutes (`*/5 * * * *`)
- Calls `hub-ops-delivery-orchestrator` edge function with `x-cron-secret` from vault
- Orchestrator scans all orgs with `delivery_enabled=true`, computes `is_due_now` per org timezone
- Idempotency enforced at DB level via unique `idempotency_key` on `hub_ops_brief_artifacts`

---

## Gate Verdicts

### G0 — SSOT Safety (CRITICAL) ✅ PASS
**Evidence:**
- `hub-ops-delivery-orchestrator/index.ts` writes ONLY to `hub_ops_brief_artifacts`
- Zero writes to `hub_ops_sessions`, `hub_ops_events`, `hub_power_events`
- Reads from: `hub_ops_delivery_settings`, `hub_ops_executive_briefs`, `hub_ops_notification_channels`
- grep confirms: no SSOT table mutations in delivery code

### G1 — Idempotency Guaranteed (CRITICAL) ✅ PASS
**Evidence:**
- Column: `hub_ops_brief_artifacts.idempotency_key` (text)
- Unique index: `idx_hub_ops_brief_artifacts_idempotency`
- Key format: `org:{workspace_id}|day:{YYYY-MM-DD}|channel:{channel_id}|type:{artifact_type}`
- Insert attempt: if unique violation (code 23505) → return false → log as "suppressed"
- Double-fire of cron produces exactly 1 "sent" row per channel/day; second fire is blocked by unique constraint
- `insertArtifactIdempotent()` function handles the check-and-insert atomically

### G2 — Timezone Correctness ✅ PASS
**Evidence:**
- `isWithinSendWindow()` uses `Intl.DateTimeFormat` with org's IANA timezone
- Converts current UTC time to org-local time, compares against `daily_send_time_local`
- Each org evaluated independently: Africa/Lagos org triggers at ~17:50-19:00 UTC+1, UTC org at ~17:50-19:00 UTC
- `getTodayLocal()` uses `en-CA` locale formatter for correct YYYY-MM-DD in timezone

### G3 — Due Window Enforcement ✅ PASS
**Evidence:**
- Send window: `[send_time - grace_before_minutes, send_time + grace_after_minutes]`
- Default: 10 min before, 60 min after (configurable per org in `hub_ops_delivery_settings`)
- Outside window: `isWithinSendWindow()` returns false → delivery skipped
- Failed timezone parsing → returns false (fail-closed)
- Manual "Send Now" from admin UI passes `skip_window_check: true` via body param

### G4 — Retry Policy ✅ PASS
**Evidence:**
- Failed sends: `status='failed'`, `attempt_count=1`, `last_error` populated
- Idempotency key prevents re-sending for same org/day/channel (no accidental duplicates)
- Retry requires manual intervention (admin clicks "Send Now") or next-day cron cycle
- `attempt_count` tracked in artifact row

### G5 — Auth Fail-Closed ✅ PASS
**Evidence:**
- Missing `CRON_SECRET` env var + no JWT → 401 Unauthorized
- Wrong `x-cron-secret` header → explicit 401 rejection (line: `cronSecret !== envCronSecret`)
- No JWT + no cron secret → 401
- Valid JWT without cron secret → allowed (manual admin mode)

### G6 — Scheduler Wiring Exists ✅ PASS
**Evidence:**
- pg_cron job: `hub-ops-delivery-cron`
- Schedule: `*/5 * * * *` (every 5 minutes)
- Target: `https://hlfjigpwjrxxjowzealr.supabase.co/functions/v1/hub-ops-delivery-orchestrator`
- CRON_SECRET sourced from `vault.decrypted_secrets`
- Empty body `{}` triggers multi-org dispatch mode

---

## Scoring

| Gate | Score | Max |
|---|---|---|
| G0 SSOT Safety | 2 | 2 |
| G1 Idempotency Guaranteed | 2 | 2 |
| G2 Timezone Correctness | 2 | 2 |
| G3 Due Window Enforcement | 2 | 2 |
| G4 Retry Policy | 2 | 2 |
| G5 Auth Fail-Closed | 2 | 2 |
| G6 Scheduler Wiring | 2 | 2 |
| **Total** | **14** | **14** |

**Score: 100%**

---

## Verdict: ✅ GO

All CRITICAL gates (G0, G1) PASS. Overall score 14/14 (100%).

---

## Files Shipped

| File | Purpose |
|---|---|
| `supabase/migrations/*_hub_ops_cron_idempotency.sql` | DB: idempotency_key column, unique index, delivery_enabled + grace columns |
| `supabase/functions/hub-ops-delivery-orchestrator/index.ts` | Updated: cron multi-org dispatch, idempotency guard, send window |
| `src/pages/internal/operations/HubOpsDeliveryPage.tsx` | Updated: auto-send toggle, next run preview, suppressed count |
| pg_cron job `hub-ops-delivery-cron` | Scheduled: every 5 min, calls orchestrator with CRON_SECRET |

---

## Architecture

```
pg_cron (*/5 * * * *)
  → hub-ops-delivery-orchestrator (x-cron-secret)
    → SELECT * FROM hub_ops_delivery_settings WHERE delivery_enabled=true
    → For each org: isWithinSendWindow(timezone, send_time)?
      → YES: deliverForWorkspace()
        → INSERT hub_ops_brief_artifacts (idempotency_key UNIQUE)
          → 23505 duplicate? → suppressed, skip
          → new? → send email/slack → UPDATE status=sent/failed
      → NO: skip (log "not_due")
```
