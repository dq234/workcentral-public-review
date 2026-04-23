# WORKCENTRAL — Postgres Security Upgrade Validator

**Date:** 2026-02-12  
**Author:** Lovable (Automated Audit)  
**Scope:** Postgres version upgrade for security patches

---

## Gate 0 — Version Upgrade Completed

**Status: ⏳ PENDING (Manual Action Required)**

- **Current Version:** 15.8.1.038 (as reported by Supabase linter)
- **Action Required:** Upgrade via Supabase Dashboard → Settings → Infrastructure
- **Runbook:** `docs/runbooks/postgres-upgrade.md`

---

## Gate 1 — Auth + Key Flows Smoke Test

**Status: ⏳ PENDING (Post-Upgrade)**

Smoke test checklist (run after upgrade):

| Flow | Expected |
|------|----------|
| Login (email/password) | ✅ Session created |
| Login (Google OAuth) | ✅ Redirect + session |
| Internal Portal access | ✅ Routes load, no 500s |
| Hub Operations dashboard | ✅ Data loads, no errors |
| Scorecard template creation | ✅ Insert succeeds |
| Employee directory load | ✅ Query returns rows |
| RLS enforcement | ✅ Cross-workspace denied |

---

## Gate 2 — No New DB Errors Post-Upgrade

**Status: ⏳ PENDING (Post-Upgrade)**

**Verification Query:**
```sql
SELECT identifier, postgres_logs.timestamp, event_message, parsed.error_severity
FROM postgres_logs
CROSS JOIN UNNEST(metadata) AS m
CROSS JOIN UNNEST(m.parsed) AS parsed
WHERE parsed.error_severity IN ('ERROR', 'FATAL', 'PANIC')
AND postgres_logs.timestamp > '<upgrade_timestamp>'
ORDER BY timestamp DESC
LIMIT 50;
```

**Expected:** 0 new ERROR/FATAL/PANIC entries within 30 minutes of upgrade.

---

## Final Verdict: ⏳ PENDING

Upgrade requires manual action via Supabase Dashboard. This validator will be marked ✅ GO after:
1. Upgrade is performed
2. Smoke tests pass
3. No new DB errors detected
