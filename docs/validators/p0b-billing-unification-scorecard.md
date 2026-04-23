# P0B Billing Unification — Scorecard (RE-AUDIT)
**Generated:** 2026-02-15

---

## Gate Results

| Gate | Weight | Check | Result | Score |
|------|--------|-------|--------|-------|
| G1 | — | 15 original paths migrated | ✅ PASS | 2 |
| G2 | — | Canonical RPC exists | ✅ PASS | 2 |
| G3 | 15% | Date.now invoice numbering = 0 | ✅ PASS | 2 |
| G4 | 15% | Hardcoded VAT = 0 | ❌ FAIL (3 files) | 0 |
| G5 | 30% | Legacy write paths = 0 | ❌ FAIL (5 files) | 0 |
| G6 | 10% | Payment webhook canonical | ✅ PASS | 2 |
| G7 | 10% | Invoice numbers unique | ✅ PASS | 2 |
| G8 | 10% | Tax matches policy | ✅ PASS | 2 |
| G9 | 10% | RLS intact | ✅ PASS | 2 |

## Weighted Score

| Component | Weight | Score | Weighted |
|-----------|--------|-------|----------|
| Date.now elimination (G3) | 15% | 2/2 | 15% |
| VAT hardcode elimination (G4) | 15% | 0/2 | 0% |
| Legacy write removal (G5) | 30% | 0/2 | 0% |
| Webhook canonical (G6) | 10% | 2/2 | 10% |
| Invoice uniqueness (G7) | 10% | 2/2 | 10% |
| Tax policy match (G8) | 10% | 2/2 | 10% |
| RLS integrity (G9) | 10% | 2/2 | 10% |
| **Total** | **100%** | | **55%** |

## Verdict: ❌ 55% — MUST FIX REMAINING DRIFT

### Pre-Patch → Post-Patch → Re-Audit

| Metric | Pre-Patch | Post-Patch (claimed) | Re-Audit (actual) |
|--------|-----------|---------------------|-------------------|
| Date.now invoice numbering | 12 paths | 0 | 0 ✅ |
| Hardcoded VAT in calc paths | 6 paths | 0 (claimed) | 3 ❌ |
| Legacy table writers (customer) | 3 files | 0 (claimed) | 5 ❌ |
| Canonical RPC | ❌ | ✅ | ✅ |
| Invoice UNIQUE constraint | ❌ | ✅ | ✅ |

### Remaining Work (P0B-fix2)

**Must fix (blocks PASS):**
1. `supabase/functions/vo-create-subscription/index.ts` — Replace `planVatRate = 7.5` with `get_applicable_tax_policy` RPC
2. `src/services/billing/VATCalculationService.ts` — Replace `DEFAULT_VAT_RATE = 0.075` with RPC or config lookup
3. `src/pages/app/tools/accounting/components/InvoiceCreationForm.tsx` — Replace `tax_rate: 7.5` default with RPC
4. `src/services/meetingRoomsApi.ts` — Kill-switch INSERT/UPDATE to `room_bookings`
5. `src/pages/admin/BookingManagement.tsx` — Remove UPDATE to `seat_bookings`/`room_bookings`; migrate to `resource_bookings`
6. `src/services/business-setup/BusinessSetupService.ts` — Kill-switch INSERT to `unified_bookings`
7. `src/services/workspace/virtualOffice/VirtualOfficeService.ts` — Kill-switch INSERT to `unified_bookings`
8. Update `scripts/check-legacy-writes.sh` to scan ALL src/ (not just specific subdirs)
