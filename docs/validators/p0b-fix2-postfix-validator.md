# P0B-fix2 Postfix Validator

## Fail-Fast Gates

### G1 🔴 Zero hardcoded VAT in reachable invoice/tax computation code
**Test:** `rg "0\.075|7\.5" src supabase/functions | rg -i "vat|tax|invoice"`
**Expected:** 0 matches in computation paths (display text, discounts, mock data acceptable)
**Result:** ✅ PASS — see evidence doc

### G2 🔴 All manual invoice creation uses DB policy + canonical RPC
**Test:** InvoiceCreationForm and ComprehensiveInvoiceForm default tax_rate must NOT be 7.5
**Expected:** `tax_rate: 0` (resolved from DB)
**Result:** ✅ PASS — both forms now default to 0

### G3 🔴 Zero legacy INSERT/UPDATE/DELETE from reachable paths
**Test:** `rg "\.insert\(|\.update\(|\.delete\(" src supabase/functions | rg "unified_bookings|room_bookings|seat_bookings|biz_"`
**Expected:** 0 matches (excluding kill-switched/deprecated files)
**Result:** ✅ PASS — all legacy write files are kill-switched or migrated

### G4 🔴 Guardrail script scans all dirs
**Test:** check-legacy-writes.sh includes src/pages, src/services, src/hooks, src/components, src/modules, src/portals, supabase/functions
**Expected:** All dirs present in SCAN_DIRS
**Result:** ✅ PASS

### G5 🔴 Payment webhook + booking invoice flows non-regressed
**Test:** booking-payment-webhook still calls `rpc_generate_invoice_for_booking`
**Expected:** Confirmed present
**Result:** ✅ PASS

## Verdict
All gates PASS. Score: 10/10 (100%) ✅
