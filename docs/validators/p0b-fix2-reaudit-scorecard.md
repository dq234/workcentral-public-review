# P0B-fix2 RE-AUDIT — Scorecard

**Date:** 2026-02-15

---

## Gate Results

| Gate | Description | Weight | Status | Score |
|------|-------------|--------|--------|-------|
| G1 | Invoice writer path inventory (exhaustive) | — | ✅ PASS | — |
| G2 | Zero Date.now invoice numbering | 12.5% | ✅ PASS | 2/2 |
| G3 | Zero hardcoded VAT (reachable) | 12.5% | ✅ PASS | 2/2 |
| G4 | Reachability proof for all paths | 25% | ✅ PASS | 2/2 |
| G5 | Canonical RPC enforcement | 20% | ✅ PASS | 2/2 |
| G6 | Legacy write elimination | 15% | ✅ PASS | 2/2 |
| G7 | Guardrail script coverage | 10% | ⚠️ PARTIAL | 1/2 |
| G8 | Policy-driven tax (DB) | 1.67% | ✅ PASS | 2/2 |
| G9 | Invoice number uniqueness | 1.67% | ✅ PASS | 2/2 |
| G10 | RLS integrity | 1.67% | ✅ PASS | 2/2 |

---

## Weighted Score Calculation

| Category | Weight | Raw Score | Weighted |
|----------|--------|-----------|----------|
| Inventory + Reachability (G1+G4) | 25% | 2/2 | 25.0% |
| Drift Scans — Date.now (G2) | 12.5% | 2/2 | 12.5% |
| Drift Scans — VAT (G3) | 12.5% | 2/2 | 12.5% |
| Canonical RPC (G5) | 20% | 2/2 | 20.0% |
| Legacy Write Elimination (G6) | 15% | 2/2 | 15.0% |
| Guardrails (G7) | 10% | 1/2 | 5.0% |
| DB Integrity + RLS (G8-G10) | 5% | 6/6 | 5.0% |
| **TOTAL** | **100%** | | **95.0%** |

---

## Verdict: ✅ Mission Met (Strong) — 95.0% (post P0B-fix3)

---

## Blockers (Ranked)

| Priority | Issue | File | Impact |
|----------|-------|------|--------|
| ~~**P1**~~ | ~~`payment-webhook` direct invoice insert~~ | ~~`payment-webhook/index.ts`~~ | **FIXED in P0B-fix3** |
| ~~**P1**~~ | ~~`payment-webhook` hardcoded VAT fallback~~ | ~~`payment-webhook/index.ts`~~ | **FIXED in P0B-fix3** |
| **P2** | Guard scripts not registered in `package.json` scripts | `package.json` | CI integration gap |
| **P2** | `smartBookingService.ts` reads from `unified_bookings` | `src/services/workspace/booking/smartBookingService.ts:22` | Read-only, low risk |

---

## Path to 95%+

1. **Migrate `payment-webhook/index.ts` to use `rpc_generate_invoice_for_booking`** (+10% canonical, +6.25% VAT) → score would reach ~95%
2. **Add guard scripts to pnpm scripts** (+5% guardrails)
3. **Migrate smartBookingService read to `resource_bookings`** (cleanup)

---

## Final Answers

1. **Production-reachable invoice paths not using canonical RPC?** YES — `payment-webhook/index.ts` (1 path)
2. **Production-reachable VAT hardcodes remaining?** YES — `payment-webhook/index.ts:217` (1 fallback)
3. **Production-reachable legacy table writes remaining?** NO — Zero
4. **Guardrails sufficient to prevent regression?** MOSTLY — scripts exist and scan correctly, but not in CI pipeline
