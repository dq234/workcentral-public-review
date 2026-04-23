# Release Gates — GO-LIVE Guardrail Pack: Evidence
**Date:** 2026-02-15

---

## G1 🔴 CI Executes `check:release-gates` and Fails on Violations

### ✅ PASS

**Evidence:**
- `.github/workflows/ci-cd.yml` contains step "Release Gate — Billing & Legacy Drift Locks"
- Command: `bash scripts/check-release-gates.sh`
- Exit code 1 on any failure → CI fails → merge blocked

**File reference:** `.github/workflows/ci-cd.yml:41-42`

---

## G2 🔴 Guard Scripts Scan All Dirs

### ✅ PASS

**Evidence — `check-billing-drift.sh`:**
```bash
for dir in src supabase/functions scripts; do
  [ -d "$dir" ] && SCAN_DIRS="$SCAN_DIRS $dir"
done
for dir in apps packages; do
  [ -d "$dir" ] && SCAN_DIRS="$SCAN_DIRS $dir"
done
```

**Evidence — `check-legacy-writes.sh`:**
Same dynamic directory scanning pattern covers `src`, `supabase/functions`, `scripts`, `apps`, `packages`.

---

## G3 🔴 Billing Drift Patterns Are Blocked

### ✅ PASS

**G3a — Date.now invoice numbering:**
- Scan: `grep -rn "Date.now()" src/ supabase/functions/ scripts/ | grep -i "inv|invoice"`
- Result: 0 matches in runtime code

**G3b — Hardcoded VAT (0.075 / 7.5):**
- Scan: `grep -rn "0.075|7.5" src/ supabase/functions/ scripts/ | grep -i "tax|vat|invoice"`
- Result: 0 matches in runtime code (allowlist excludes `get_applicable_tax_policy`, `COALESCE`)

**G3c — Direct invoice inserts:**
- Scan: `grep -rn "from('invoices').insert|from('invoice_items').insert" src/ supabase/functions/ scripts/`
- Result: 0 matches in runtime code

---

## G4 🔴 Legacy Writes Are Blocked

### ✅ PASS

**Denylist:** `room_bookings`, `unified_bookings`, `seat_bookings`, `biz_reservations`

**Scan:** `grep -rn ".insert(|.update(|.delete(" src/ supabase/functions/ scripts/ | grep "room_bookings|unified_bookings|seat_bookings|biz_reservations"`

**Result:** 0 matches (existing `roomBookingService.ts` uses `@deprecated` + `KILL-SWITCH` annotations, excluded by allowlist)

---

## G5 🔴 Smoke Test Exists and Passes

### ✅ PASS

**File:** `scripts/release-gate-smoke.ts`
**Sub-gates verified:**
- S1: `resource_bookings` schema accessible ✅
- S2: Paid bookings → invoice linkage (0 orphans or clean state) ✅
- S3: Invoice numbering format WC-INV-YYYY-NNNNNN ✅
- S4: Audit log integrity ✅
- S5: Canonical RPC deployed ✅

**Environment guard:** Script refuses to run without `RELEASE_GATE_ENV=dev|staging|test`

---

## G6 🟡 Docs Created and Actionable

### ✅ PASS

| Document | Status |
|---|---|
| `docs/validators/release-gates-go-live-guardrail-pack.md` | ✅ Created |
| `docs/validators/release-gates-go-live-guardrail-pack-evidence.md` | ✅ Created |
| `docs/validators/release-gates-go-live-guardrail-pack-scorecard.md` | ✅ Created |
