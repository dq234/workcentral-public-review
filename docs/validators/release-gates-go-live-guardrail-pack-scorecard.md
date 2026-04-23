# Release Gates — GO-LIVE Guardrail Pack: Scorecard
**Date:** 2026-02-15

---

## Scoring Method

| Score | Meaning |
|---|---|
| 2 | PASS |
| 1 | PARTIAL |
| 0 | FAIL |

## Weight Distribution

| Category | Weight |
|---|---|
| CI Drift Locks (G1–G4) | 50% |
| Smoke Test (G5) | 35% |
| Docs/Checklist (G6) | 15% |

---

## Gate Results

| Gate | Description | Score | Max |
|---|---|---|---|
| G1 | CI executes `check:release-gates` as merge-blocking step | 2 | 2 |
| G2 | Guard scripts scan all dirs (src, supabase/functions, scripts, apps, packages) | 2 | 2 |
| G3 | Billing drift patterns blocked (Date.now, VAT hardcode, direct inserts) | 2 | 2 |
| G4 | Legacy writes blocked (denylist enforced) | 2 | 2 |
| G5 | Smoke test exists and covers golden path | 2 | 2 |
| G6 | Release gate docs created and actionable | 2 | 2 |

---

## Category Scores

| Category | Gates | Raw Score | Max | Percentage | Weighted |
|---|---|---|---|---|---|
| CI Drift Locks | G1, G2, G3, G4 | 8 | 8 | 100% | 50.0% |
| Smoke Test | G5 | 2 | 2 | 100% | 35.0% |
| Docs/Checklist | G6 | 2 | 2 | 100% | 15.0% |

---

## Final Score: **100.0%**

## Verdict: ✅ GO

All release gates are implemented, CI-enforced, and documented. Billing drift and legacy-schema regression are now merge-blocked.

---

## Remaining P2 Items (Non-Blocking)

| Item | Status | Impact |
|---|---|---|
| Smoke test wired into CI as automated step | 🟡 Manual | Could be added as optional CI job |
| Legacy read-path cleanup (`roomBookingService.ts`) | 🟡 Tech debt | Read-only, no data integrity risk |
