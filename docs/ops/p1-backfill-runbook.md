# P1 Identity Spine Backfill — Runbook
## Version: 1.0 | Date: 2026-02-12

---

## What This Migration Does

1. Creates normalization helpers: `normalize_email()`, `normalize_phone()`, `normalize_token()`
2. Adds `key_value_normalized` column to `person_identity_keys` + unique index
3. Creates `identity_backfill_runs` summary table
4. Backfills all `employees` → `person_identities` (by user_id > email > phone)
5. Links `attendance_records.person_identity_id` via employee join
6. Backfills all `canonical_visitor_visits` → `person_identities` (by email > phone)
7. Logs all actions to `person_events` with `source='backfill'`

---

## Pre-flight Checks

```sql
-- Confirm identity spine tables exist
SELECT table_name FROM information_schema.tables
WHERE table_schema='public' AND table_name IN ('person_identities','person_identity_keys','person_events');

-- Confirm FK columns exist
SELECT column_name FROM information_schema.columns
WHERE table_schema='public' AND table_name='employees' AND column_name='person_identity_id';
```

---

## Running the Migration

The migration runs automatically via Supabase migration pipeline. It executes in migration context (superuser/service_role).

**Manual re-run (if needed):**
Copy the SQL from the migration file and execute in the Supabase SQL Editor.

---

## Verification Queries

### Coverage
```sql
SELECT 'employees' as tbl, count(*) as total, count(person_identity_id) as linked FROM employees
UNION ALL
SELECT 'attendance', count(*), count(person_identity_id) FROM attendance_records
UNION ALL
SELECT 'visitor_visits', count(*), count(person_identity_id) FROM canonical_visitor_visits;
```

### Duplicates (must be 0)
```sql
SELECT key_type, key_value_normalized, count(*)
FROM person_identity_keys WHERE key_value_normalized IS NOT NULL
GROUP BY 1,2 HAVING count(*) > 1;
```

### Audit trail
```sql
SELECT event_type, count(*) FROM person_events
WHERE metadata->>'source'='backfill' GROUP BY 1 ORDER BY 2 DESC;
```

### Run summary
```sql
SELECT * FROM identity_backfill_runs ORDER BY run_at DESC LIMIT 5;
```

---

## Rollback Strategy

The backfill only performs:
- **INSERTs** into `person_identities`, `person_identity_keys`, `person_events`, `identity_backfill_runs`
- **UPDATEs** setting `person_identity_id` where it was NULL

**To rollback:**
```sql
-- 1. Unlink employees
UPDATE employees SET person_identity_id = NULL;

-- 2. Unlink attendance
UPDATE attendance_records SET person_identity_id = NULL;

-- 3. Unlink visitors
UPDATE canonical_visitor_visits SET person_identity_id = NULL;

-- 4. Remove backfill identities (CAUTION: only if no new data references them)
DELETE FROM person_events WHERE metadata->>'source' = 'backfill';
DELETE FROM person_identity_keys WHERE person_identity_id IN (
  SELECT id FROM person_identities WHERE created_at >= '<migration_timestamp>'
);
DELETE FROM person_identities WHERE created_at >= '<migration_timestamp>';

-- 5. Clear run log
DELETE FROM identity_backfill_runs;
```

**⚠️ WARNING:** Only rollback if no new records have been created post-backfill that reference backfilled identities.

---

## Safety Properties

| Property | Guarantee |
|----------|-----------|
| Idempotent | Yes — skips already-linked records, ON CONFLICT DO NOTHING |
| Overwrites | Never — all UPDATEs use `WHERE person_identity_id IS NULL` |
| RLS safe | No permissive policies created; summary table uses `USING(false)` |
| Audited | Every action logged to `person_events` with `source='backfill'` |
