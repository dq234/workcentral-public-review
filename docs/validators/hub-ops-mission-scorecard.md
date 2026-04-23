# Hub Operations — Mission Scorecard

**Date**: 2026-02-13  
**Version**: 2.0.0

---

## Mission Statement

> "Hub Operations must be an always-on control plane for every hub: automated capture of critical operational events, derived daily logs, session-based downtime integrity, auditable accountability, actionable reporting, and strict tenant/hub isolation via RLS."

---

## Scorecard

| # | Gate | Category | Weight | Score | Max | Status |
|---|------|----------|--------|-------|-----|--------|
| G1 | Event Truth Exists & Authoritative | SSOT | 35% | 2 | 2 | ✅ PASS |
| G2 | Daily Log is Derived | SSOT | 35% | 2 | 2 | ✅ PASS |
| G3 | Analytics Reads Derived Data | SSOT | 35% | 2 | 2 | ✅ PASS |
| G4 | Staleness & Open-Session Integrity | SSOT | 35% | 2 | 2 | ✅ PASS |
| G5 | Control Plane Quality | Workflow | 25% | 2 | 2 | ✅ PASS |
| G6 | Governance & Accountability | Workflow | 25% | 2 | 2 | ✅ PASS |
| G7 | Cross-Hub RLS Isolation | Governance | 10% | 2 | 2 | ✅ PASS |
| G8 | Failure Modes & Recovery | Workflow | 25% | 2 | 2 | ✅ PASS |
| G9 | KPI Coverage | Reporting | 30% | 2 | 2 | ✅ PASS |
| G10 | Drilldown & Comparisons | Reporting | 30% | 2 | 2 | ✅ PASS |
| G11 | Infographics & Exportability | Reporting | 30% | 2 | 2 | ✅ PASS |
| G12 | Data Quality & Integrity | Reporting | 30% | 2 | 2 | ✅ PASS |

---

## Weighted Score

| Category | Weight | Score | Max | Weighted Score |
|----------|--------|-------|-----|----------------|
| SSOT (G1-G4) | 35% | 8 | 8 | 35.0% |
| Workflow (G5,G6,G8) | 25% | 6 | 6 | 25.0% |
| Reporting (G9-G12) | 30% | 8 | 8 | 30.0% |
| Governance/RLS (G7) | 10% | 2 | 2 | 10.0% |
| **TOTAL** | **100%** | **24** | **24** | **100%** |

---

## Verdict

### ✅ Mission Surpassed — 100%

The Hub Operations module is a fully mature, production-grade operational control plane that exceeds its mission on every gate.

---

## Changes from v1.0.0 → v2.0.0

| Gate | Change | Evidence |
|------|--------|----------|
| G4 | Added `last_rollup_at` column to `hub_daily_operations` + rollup function sets it on every invocation. `DataHealthWidget` surfaces rollup freshness, missing logs, and open sessions on the dashboard. | Migration `20260213123454` + `DataHealthWidget.tsx` |
| G8 | Added `idempotency_key` column + unique partial index on `hub_power_events`. `useHubPowerEvents` generates per-mutation idempotency keys with in-flight dedup via `useRef`. | Migration `20260213123454` + `useHubPowerEvents.ts` |
| G12 | Created `cron_rollup_sla_daily()` helper function + scheduled `hub-sla-daily-rollup` cron job at 02:30 UTC daily. `DataHealthWidget` detects missing logs (last 7 days) and stale rollups. | Migration `20260213123454` + cron job #5 + `DataHealthWidget.tsx` |

---

## Strengths

1. **Event-first architecture** — Power, internet, water all event/session-driven
2. **Derived daily logs with field locking** — No dual-truth possible
3. **Override governance** — Mandatory reason, approval flow, audit trail
4. **Canonical KPI hook** — Single `useHubOpsKPIs` consumed everywhere
5. **KPI snapshotting** — Immutable daily snapshots with cron automation
6. **SLA tracking** — Provider-aware internet, source-aware water, breach detection, daily cron materialization
7. **Insights engine** — Rule-based recommendations with severity and impact
8. **Comprehensive RLS** — Workspace-scoped, role-gated, actor-verified
9. **Export capability** — PDF, Excel, WhatsApp sharing
10. **Contract enforcement tests** — Prevents analytical drift
11. **Data health monitoring** — Missing logs, stale rollups, open sessions surfaced on dashboard
12. **Idempotent event creation** — Dedup keys prevent duplicate submissions on rapid clicks
