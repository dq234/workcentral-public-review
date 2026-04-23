# P0B Billing Drift — Scorecard
**Generated:** 2026-02-15

---

## Gate Results

| Gate | Description | Weight | Evidence | Verdict | Score |
|------|-------------|--------|----------|---------|-------|
| G1 🔴 | Invoice path inventory completeness | 30% | 15 paths identified, all classified | ✅ PASS | 2 |
| G2 🔴 | Date.now invoice numbering eliminated | 30% | 12 production-reachable occurrences | ❌ FAIL | 0 |
| G3 🔴 | Hardcoded VAT eliminated | — (part of G2 weight) | 6 production-reachable occurrences | ❌ FAIL | 0 |
| G4 🔴 | Reachability proof complete | 25% | All 15 paths classified, zero unknown | ✅ PASS | 2 |
| G5 🔴 | Deprecated files identified | — (part of G6 weight) | 5 files found | ✅ PASS | 2 |
| G6 🔴 | Deprecated files NOT reachable | 15% | 3 files reachable with active writes | ❌ FAIL | 0 |
| G7 🔴 | Must-unify decision | — | 3 fail-fast rules triggered | ❌ MUST UNIFY | — |

---

## Weighted Score

| Section | Weight | Score | Max | Pct | Weighted |
|---------|--------|-------|-----|-----|----------|
| Invoice Path Inventory (G1) | 30% | 2 | 2 | 100% | 30.0% |
| Drift Detection (G2+G3) | 30% | 0 | 2 | 0% | 0.0% |
| Reachability Proof (G4) | 25% | 2 | 2 | 100% | 25.0% |
| Deprecated Reachability (G5+G6) | 15% | 1 | 2 | 50% | 7.5% |
| **TOTAL** | **100%** | **5** | **8** | | **62.5%** |

---

## Verdict: ❌ MUST UNIFY NOW (62.5%)

Below the 75% threshold for safe deferral.

---

## Final Answers

### 1. How many invoice generation paths exist, and which are production-reachable?
**15 paths total. ALL 15 are production-reachable** — via routes, webhooks, cron, and edge functions.

### 2. Do any production-reachable paths still use Date.now invoice numbers?
**YES — 12 of 15 paths.** Only `payment-webhook/index.ts` uses the DB-issued `generate_invoice_number()` RPC.

### 3. Do any production-reachable paths still hardcode VAT/tax?
**YES — 6 paths hardcode `0.075` or `7.5`.** Only `payment-webhook/index.ts` uses the `get_applicable_tax_policy()` RPC.

### 4. Are any @deprecated legacy files reachable from the funnel or nav?
**YES — 3 files:**
- `BookingServices.ts` → `UserBookings` component (biz_reservations INSERT/UPDATE)
- `roomBookingService.ts` → `RoomBookingsList` (room_bookings INSERT/UPDATE)
- `seatBookingService.ts` → `SeatBookingsList` (seat_bookings INSERT/UPDATE)

### 5. Should we execute P0B now or can we defer safely?
**❌ MUST EXECUTE NOW.** Three fail-fast rules are triggered:
1. 12 production-reachable paths use Date.now invoice numbers
2. 6 production-reachable paths hardcode VAT
3. 3 deprecated files with active legacy table writes are route-reachable

### 6. If deferrable — guardrails needed?
**Not deferrable.** However, if forced to defer, minimum guardrails would be:
1. Add `pnpm check:billing-drift` CI script to fail on `Date.now.*invoice` matches
2. Block deprecated service imports via ESLint `no-restricted-imports` rule
3. Add runtime guards in deprecated files to throw in production mode
4. Add `UNIQUE` constraint on `invoices.invoice_number` column immediately

---

## Recommended P0B Execution Order

1. **Replace Date.now numbering** in all 12 files → use `generate_invoice_number()` RPC
2. **Replace hardcoded VAT** in all 6 files → use `get_applicable_tax_policy()` RPC
3. **Redirect deprecated service files** → point reads to SSOT tables or add runtime blocks
4. **Add `UNIQUE` constraint** on `invoices.invoice_number`
5. **Add CI drift guard** script
