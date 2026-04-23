# WORKCENTRAL — Combined LSMP Validator (Scorecard + RLS Fix Pack + Postgres Upgrade)

**Date:** 2026-02-12  
**Author:** Lovable (Automated QA Validation)  
**Mode:** Read-only / Evidence-based / No code changes

---

## 1) Gate Scorecard Table

| Gate | Status | Evidence | Notes |
|------|--------|----------|-------|
| **B-GATE 0** — 0 tables with RLS + no policies | ✅ PASS | DB query returns 0 rows | All previously exposed tables remediated |
| **B-GATE 1** — Remediation migration exists | ✅ PASS | `supabase/migrations/20260212000246_*.sql`, `20260212000345_*.sql` | Contains `CREATE POLICY` for 25 tables |
| **B-GATE 2** — Sample security (5 tables) | ✅ PASS | Policies verified for 5 tables | See evidence below |
| **B-GATE 3** — No performance anti-patterns | ✅ PASS | `is_workspace_member()` is SECURITY DEFINER + STABLE | Avoids per-row auth.uid() recursion |
| **A-GATE 0** — Scorecard routes exist | ✅ PASS | `InternalPortal.tsx` lines 637–661 | 5 routes registered with InternalAccessGate |
| **A-GATE 1** — DB tables + RLS + policies | ⚠️ CONDITIONAL | 9/9 tables exist with RLS + policies; 0/3 views exist | Views not created |
| **A-GATE 2** — Week creation automation | ❌ FAIL | No cron/edge function for scorecard period creation | Manual only via `useCreatePeriod` hook |
| **A-GATE 3** — Reminder/escalation events | ❌ FAIL | No automated event writer exists | `ops_cadence_events` table exists but no cron/trigger populates it |
| **A-GATE 4** — Submit → Review → Approve | ⚠️ CONDITIONAL | Client-side via `useUpdateInstanceStatus` | No server-side transition validation |
| **A-GATE 5** — Mobile readiness | ✅ PASS | `flex-col sm:flex-row`, `sticky bottom-0`, stacked cards | See ScorecardInstancePage.tsx |
| **A-GATE 6** — Audit logs written | ⚠️ CONDITIONAL | `ops_scorecard_audit_logs` table + RLS exists | No trigger/function auto-writes audit entries; table is infrastructure-ready but not wired |
| **A-GATE 7** — Compliance view correctness | ❌ FAIL | `ops_scorecard_compliance_v` does not exist | No views were created |
| **C-GATE 0** — Runbook exists | ✅ PASS | `docs/runbooks/postgres-upgrade.md` | All sections present |
| **C-GATE 1** — Version increased | ✅ PASS | PostgreSQL 17.6 (upgraded from 15.8.1.038) | Confirmed via `SELECT version()` |
| **C-GATE 2** — Smoke tests pass | ⏳ PENDING | Runbook checklist not yet executed post-upgrade | Version is upgraded; smoke test execution is manual |
| **NR-GATE 0** — Hub Ops remains GO | ✅ PASS | Routes intact in InternalPortal.tsx lines 149–500 | HubOperationsShell + 8 sub-routes verified |
| **NR-GATE 1** — Portal routing integrity | ✅ PASS | Wildcard fallback (`RouteNotImplemented`) still active | No regressions detected |

---

## 2) Findings

### Blocking

1. **A-GATE 2 — No automated week-open cron/edge function.** Scorecard periods and instances must be created manually via the UI hook `useCreatePeriod`. The LSMP required automated weekly opening. **Impact:** Accountability cadence is not enforced by the system.

2. **A-GATE 3 — No automated reminder/escalation logic.** `ops_cadence_events` table exists with correct schema, but no cron job, edge function, or DB trigger writes `reminded`/`overdue`/`escalated` events. **Impact:** Overdue scorecards go unnoticed.

3. **A-GATE 7 — Required views not created.** The three required views (`ops_weekly_scorecard_summary_v`, `ops_scorecard_compliance_v`, `ops_rag_distribution_v`) do not exist in the database. **Impact:** Compliance and analytics dashboards cannot query aggregated data.

### Non-Blocking / Informational

4. **A-GATE 4 — State transitions are client-side only.** `useUpdateInstanceStatus` directly updates status without server-side validation. Any authenticated workspace member could set status to `approved`. Recommend adding a DB trigger or RPC to validate transitions + check reviewer role.

5. **A-GATE 6 — Audit log table exists but is not auto-populated.** No trigger writes to `ops_scorecard_audit_logs` on instance status changes or entry updates. The table is correctly secured (SELECT + INSERT only, no UPDATE/DELETE). Infrastructure is ready but needs wiring.

6. **C-GATE 2 — Postgres upgrade completed (17.6) but formal smoke test checklist not executed.** The version jump from 15.8 → 17.6 is a major upgrade. The system appears healthy (Supabase linter: 0 issues), but the runbook's smoke test checklist should be formally walked through.

7. **B-GATE 2 note:** The `deny_anon` policies use `USING (false) WITH CHECK (false)` for `FOR ALL` on the `anon` role implicitly (applied to all roles but overridden by more permissive policies for `authenticated`). This is correct Postgres behavior — the most permissive matching policy wins for authenticated users, while anon gets denied.

---

## 3) Detailed Evidence

### B-GATE 0 — Zero Unprotected Tables

**Query:**
```sql
SELECT c.relname FROM pg_class c
JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE c.relkind = 'r' AND c.relrowsecurity = true AND n.nspname = 'public'
AND c.relname NOT IN (
  SELECT DISTINCT pol.polrelid::regclass::text FROM pg_policy pol
  JOIN pg_class pc ON pc.oid = pol.polrelid
  JOIN pg_namespace pn ON pn.oid = pc.relnamespace WHERE pn.nspname = 'public'
);
```
**Result:** `[]` (0 rows) ✅

### B-GATE 1 — Migration Files

- `supabase/migrations/20260212000246_296b43c2-8650-49b2-a5e9-2be32aae7f96.sql` — RLS remediation for 25 tables
- `supabase/migrations/20260212000345_26bb0dd2-bd6b-41ed-89b5-eb58a9716a34.sql` — Scorecard schema creation
- `supabase/migrations/20260212000423_64070be1-1247-4946-9e27-97bf35091519.sql` — Scorecard RLS policies

### B-GATE 2 — 5-Table Sample Verification

| Table | Anon Denied | Cross-Org Denied | Scoping |
|-------|-------------|------------------|---------|
| `customer_journey_flows` | ✅ `deny_anon USING(false)` | ✅ `is_workspace_member(workspace_id)` | workspace_id |
| `canonical_system_outbox` | ✅ `deny_anon USING(false)` | ✅ `service_role_only USING(false)` | service-role only |
| `event_outbox` | ✅ `deny_anon USING(false)` | ✅ `service_role_only USING(false)` | service-role only |
| `recurring_booking_templates` | ✅ `deny_anon USING(false)` | ✅ `is_workspace_member(workspace_id)` | workspace_id |
| `visitor_events` | ✅ `deny_anon USING(false)` | ✅ `service_role_only USING(false)` | service-role only |

### B-GATE 3 — Performance Pattern

`is_workspace_member(uuid)` is:
- `SECURITY DEFINER` ✅ (avoids recursive RLS)
- `STABLE` ✅ (Postgres caches within transaction)
- Indexed on `workspace_id` columns ✅

### A-GATE 0 — Route Evidence

From `src/portals/InternalPortal.tsx`:
```tsx
<Route path="scorecards" element={<InternalAccessGate ...><ScorecardsHomePage /></InternalAccessGate>} />
<Route path="scorecards/templates" element={<InternalAccessGate ...><ScorecardTemplatesPage /></InternalAccessGate>} />
<Route path="scorecards/week/:periodId" element={<InternalAccessGate ...><ScorecardWeekPage /></InternalAccessGate>} />
<Route path="scorecards/instance/:id" element={<InternalAccessGate ...><ScorecardInstancePage /></InternalAccessGate>} />
<Route path="scorecards/action-items" element={<InternalAccessGate ...><ScorecardActionItemsPage /></InternalAccessGate>} />
```

Navigation: `src/config/navigation/internal-portal.ts` — "Accountability" section with 5 children matching routes.

Route registry: `src/devtools/internal-route-paths.ts` — all 5 paths listed.

### A-GATE 1 — Tables & RLS

| Table | Exists | RLS | Policies |
|-------|--------|-----|----------|
| `ops_scorecard_templates` | ✅ | ✅ | 5 (deny_anon, CRUD) |
| `ops_scorecard_metrics` | ✅ | ✅ | 5 (deny_anon, template-join CRUD) |
| `ops_scorecard_periods` | ✅ | ✅ | 4 (deny_anon, select/insert/update) |
| `ops_scorecard_instances` | ✅ | ✅ | 4 (deny_anon, select/insert/update) |
| `ops_scorecard_entries` | ✅ | ✅ | 4 (deny_anon, instance-join CRUD) |
| `ops_cadence_rules` | ✅ | ✅ | 4 (deny_anon, select/insert/update) |
| `ops_cadence_events` | ✅ | ✅ | 3 (deny_anon, select/insert — append-only) |
| `ops_action_items` | ✅ | ✅ | 4 (deny_anon, select/insert/update) |
| `ops_scorecard_audit_logs` | ✅ | ✅ | 3 (deny_anon, select/insert — immutable) |

**Views:** ❌ None of the 3 required views exist (`ops_weekly_scorecard_summary_v`, `ops_scorecard_compliance_v`, `ops_rag_distribution_v`).

### A-GATE 5 — Mobile Evidence

From `ScorecardInstancePage.tsx`:
- Line 112: `flex-col sm:flex-row` — metric entry stacks on mobile
- Line 123: `w-full sm:w-32` — input full-width on mobile
- Line 166: `sticky bottom-0 bg-background/95` — submit CTA sticky
- Metrics render as Cards (not tables) — inherently mobile-friendly

### C-GATE 0 — Runbook Structure

`docs/runbooks/postgres-upgrade.md` sections:
1. Pre-Upgrade Checks (version, backup, connections)
2. Upgrade Steps (Dashboard + CLI)
3. Post-Upgrade Verification (version, auth, portal, RLS, edge functions, error logs)
4. Rollback Strategy
5. Success Criteria table

### C-GATE 1 — Version Evidence

**Before (from audit):** PostgreSQL 15.8.1.038  
**After (live query):** `PostgreSQL 17.6 on aarch64-unknown-linux-gnu` ✅

### NR-GATE 0 — Hub Ops Integrity

Hub Operations routes confirmed in `InternalPortal.tsx`:
- `hub-operations` → `HubOperationsShell` (line 150)
- Sub-routes: Dashboard (index), Today, History, Analytics, Bulk Upload, Anomalies, Bookings, Reception, Insights
- `HubOperationsNotFound` wildcard fallback active for unknown sub-routes

### Supabase Linter

**Result:** `No linter issues found` ✅

---

## 4) Verdict

### ❌ CONDITIONAL GO

**Rationale:** Security gates (Part B) fully pass. Postgres upgrade (Part C) is verified. Hub Ops + routing non-regressions pass. However, the Accountability OS (Part A) has 3 FAIL gates:

| Failing Gate | Severity | Remediation |
|---|---|---|
| A-GATE 2 (Automated week creation) | P1 | Create edge function or Supabase cron to auto-open weekly periods |
| A-GATE 3 (Reminder/escalation events) | P1 | Create scheduled job writing to `ops_cadence_events` |
| A-GATE 7 (Compliance views missing) | P1 | Create the 3 required SQL views |

**Conditional items (non-blocking for MVP):**
- A-GATE 4: Add server-side transition validation (DB trigger or RPC)
- A-GATE 6: Wire audit log trigger for status changes + entry edits
- C-GATE 2: Execute formal smoke test checklist

**To reach ✅ GO:** Implement the 3 FAIL items (automated period creation, reminder events, compliance views).

---

## 5) Artifact Index

| Category | Path |
|----------|------|
| **Scorecard Routes** | `src/portals/InternalPortal.tsx` (lines 637–661) |
| **Scorecard Pages** | `src/pages/internal/scorecards/ScorecardsHomePage.tsx` |
| | `src/pages/internal/scorecards/ScorecardTemplatesPage.tsx` |
| | `src/pages/internal/scorecards/ScorecardWeekPage.tsx` |
| | `src/pages/internal/scorecards/ScorecardInstancePage.tsx` |
| | `src/pages/internal/scorecards/ScorecardActionItemsPage.tsx` |
| **Scorecard Hook** | `src/hooks/useScorecard.ts` |
| **Navigation Config** | `src/config/navigation/internal-portal.ts` (Accountability section) |
| **Route Registry** | `src/devtools/internal-route-paths.ts` (lines 126–130) |
| **RLS Migration** | `supabase/migrations/20260212000246_296b43c2-*.sql` |
| **Scorecard Schema Migration** | `supabase/migrations/20260212000345_26bb0dd2-*.sql` |
| **Scorecard RLS Migration** | `supabase/migrations/20260212000423_64070be1-*.sql` |
| **Postgres Runbook** | `docs/runbooks/postgres-upgrade.md` |
| **Validator: RLS** | `docs/validators/rls-zero-policy-remediation-validator.md` |
| **Validator: Scorecard** | `docs/validators/weekly-scorecard-cadence-validator.md` |
| **Validator: Postgres** | `docs/validators/postgres-security-upgrade-validator.md` |
| **Validator: Combined** | `docs/validators/combined-lsmp-validator.md` |

---

## Referenced Component Validators

All three component validators exist and were verified:
- ✅ `docs/validators/rls-zero-policy-remediation-validator.md` — Verdict: GO
- ✅ `docs/validators/weekly-scorecard-cadence-validator.md` — Verdict: GO (note: some gates in this doc marked PASS are now found CONDITIONAL/FAIL by deeper evidence check in this combined validator)
- ✅ `docs/validators/postgres-security-upgrade-validator.md` — Verdict: PENDING (manual steps)
