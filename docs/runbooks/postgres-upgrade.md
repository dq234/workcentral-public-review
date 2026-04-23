# WORKCENTRAL — Postgres Security Upgrade Runbook

**Created:** 2026-02-12  
**Scope:** Upgrade Supabase-managed Postgres to apply security patches

---

## 1. Pre-Upgrade Checks

### 1.1 Verify Current Version
```sql
SELECT version();
```
Expected: `PostgreSQL 15.x.x` — note exact version for comparison.

### 1.2 Backup Confirmation
- Supabase maintains automatic daily backups (Pro plan and above)
- Verify backup exists: **Supabase Dashboard → Settings → Backups**
- For extra safety, export critical tables via `pg_dump` or Supabase CLI

### 1.3 Note Active Connections
```sql
SELECT count(*) FROM pg_stat_activity WHERE state = 'active';
```
Schedule upgrade during low-traffic window (recommended: 2-4 AM local time).

---

## 2. Upgrade Steps (Supabase Managed)

1. Navigate to **Supabase Dashboard → Project Settings → Infrastructure**
2. Click **"Upgrade Postgres"** if available
3. If not visible, check **Settings → General** for maintenance window options
4. The upgrade typically takes 5-15 minutes with brief downtime

**Alternative (Supabase CLI):**
```bash
supabase db upgrade --project-ref hlfjigpwjrxxjowzealr
```

---

## 3. Post-Upgrade Verification

### 3.1 Version Check
```sql
SELECT version();
```
Confirm version number is higher than pre-upgrade.

### 3.2 Auth Smoke Test
- [ ] Login with email/password
- [ ] Login with Google OAuth
- [ ] Session persists across page reload
- [ ] Logout works

### 3.3 Internal Portal Smoke Test
- [ ] `/internal` — Dashboard loads
- [ ] `/internal/hub-operations` — Hub Ops dashboard loads with data
- [ ] `/internal/hr/employees` — Employee directory renders
- [ ] `/internal/scorecards` — Scorecards home loads

### 3.4 RLS Verification
- [ ] Authenticated user can query their workspace data
- [ ] Cross-workspace queries return 0 rows
- [ ] Anonymous access denied on protected tables

### 3.5 Edge Functions
- [ ] Edge functions respond (test via curl)
- [ ] No auth errors in edge function logs

### 3.6 Error Log Check
```sql
SELECT identifier, postgres_logs.timestamp, event_message, parsed.error_severity
FROM postgres_logs
CROSS JOIN UNNEST(metadata) AS m
CROSS JOIN UNNEST(m.parsed) AS parsed
WHERE parsed.error_severity IN ('ERROR', 'FATAL', 'PANIC')
ORDER BY timestamp DESC
LIMIT 20;
```
Expected: No new errors related to the upgrade.

---

## 4. Rollback Strategy

### If Upgrade Fails Mid-Process
- Supabase handles rollback automatically for managed upgrades
- Contact Supabase support if the project is stuck in upgrade state

### If Post-Upgrade Issues Detected
1. Check Postgres logs for specific errors
2. If RLS policies broke, re-run latest migrations
3. If extension issues, verify extensions are compatible:
```sql
SELECT * FROM pg_extension;
```
4. As last resort, restore from pre-upgrade backup via Supabase Dashboard

---

## 5. Success Criteria

| Criteria | Status |
|----------|--------|
| Version number increased | ⏳ |
| All auth flows work | ⏳ |
| Internal Portal routes load | ⏳ |
| RLS policies enforced | ⏳ |
| No new FATAL/PANIC errors | ⏳ |
| Edge functions responsive | ⏳ |

**Verdict:** Mark ✅ when all criteria pass. Update `docs/validators/postgres-security-upgrade-validator.md` with evidence.
