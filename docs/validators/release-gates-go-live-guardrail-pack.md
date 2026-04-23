# Release Gates — GO-LIVE Guardrail Pack
**Date:** 2026-02-15

---

## Overview

This document defines the mandatory release gates that must pass before any merge to `main` or `develop`. These gates make billing drift and legacy-schema regression **impossible to merge**.

---

## Gate 1: CI Drift Locks (Merge-Blocking)

### What's Enforced

| Guard Script | What It Blocks |
|---|---|
| `scripts/check-billing-drift.sh` | Date.now invoice numbering, hardcoded VAT (0.075/7.5), direct invoice inserts bypassing RPC |
| `scripts/check-legacy-writes.sh` | INSERT/UPDATE/DELETE to `room_bookings`, `unified_bookings`, `seat_bookings`, `biz_reservations` |
| `scripts/check-release-gates.sh` | Orchestrator — runs both guards as single CI step |

### CI Integration

- **Workflow:** `.github/workflows/ci-cd.yml`
- **Step:** "Release Gate — Billing & Legacy Drift Locks"
- **Command:** `bash scripts/check-release-gates.sh`
- **Behavior:** Any FAIL → CI fails → merge blocked

### Scan Coverage

All scripts scan:
- `src/` — all frontend/service code
- `supabase/functions/` — all edge functions
- `scripts/` — operational scripts
- `apps/`, `packages/` — if present (monorepo support)

### Allowlist (Not Flagged)

- `supabase/migrations/` — schema migrations
- `docs/` — documentation
- `*.test.ts` / `test.*` — test fixtures
- `@deprecated` / `KILL-SWITCH` annotations
- `get_applicable_tax_policy` / `COALESCE` references

---

## Gate 2: Golden-Path Smoke Test

### What It Proves

The end-to-end revenue flow works:
```
booking → payment → invoice → portal visibility
```

### Script

- **File:** `scripts/release-gate-smoke.ts`
- **Command:** `RELEASE_GATE_ENV=staging npx ts-node scripts/release-gate-smoke.ts`

### Sub-Gates

| Gate | What It Checks |
|---|---|
| S1 | `resource_bookings` table accessible with canonical columns |
| S2 | All paid bookings have linked invoices (zero orphans) |
| S3 | Invoice numbers follow WC-INV-YYYY-NNNNNN format |
| S4 | `booking_audit_log` has payment_completed events |
| S5 | `rpc_generate_invoice_for_booking` RPC is deployed |

### Safety

- **Environment guard:** Only runs when `RELEASE_GATE_ENV=dev|staging|test`
- **Read-only:** Does not create, update, or delete any data
- **Fail-fast:** Exits immediately if env vars missing

---

## Gate 3: Release Checklist

Before any production release:

- [ ] CI pipeline passes (all drift locks green)
- [ ] Smoke test passes in staging
- [ ] No P1 validator failures in `docs/validators/`
- [ ] Re-audit scorecard ≥ 95%

---

## Stop-The-Line Conditions

Any of these immediately blocks release:

1. **Direct invoice insert** detected in runtime code
2. **Hardcoded VAT** (0.075 or 7.5) in tax/invoice context
3. **Legacy table write** from non-migration code
4. **Paid booking without invoice** (orphaned revenue)
5. **Invoice number** not matching WC-INV format

---

## Who Runs It

| Gate | Runner | Frequency |
|---|---|---|
| CI Drift Locks | Automated (GitHub Actions) | Every push/PR |
| Smoke Test | Engineering (manual or CI) | Pre-release |
| Release Checklist | Engineering Lead | Pre-deploy |

---

## How to Interpret Failures

- **CI Drift Lock failure:** Find the flagged file:line in CI output, remove the offending pattern, re-push.
- **Smoke Test failure:** Check which S-gate failed, investigate the specific data integrity issue.
- **Checklist failure:** Address the unchecked item before proceeding.
