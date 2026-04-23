#!/bin/bash
# P0B Billing Drift Guard — fails CI if Date.now invoice numbering, hardcoded VAT, or direct invoice inserts detected
set -e

FAIL=0

# Build scan dirs dynamically — scan ALL relevant source directories
SCAN_DIRS=""
for dir in src supabase/functions scripts; do
  [ -d "$dir" ] && SCAN_DIRS="$SCAN_DIRS $dir"
done
# Optional monorepo dirs
for dir in apps packages; do
  [ -d "$dir" ] && SCAN_DIRS="$SCAN_DIRS $dir"
done

if [ -z "$SCAN_DIRS" ]; then
  echo "⚠️ No source directories found to scan"
  exit 0
fi

echo "=== Scanning directories: $SCAN_DIRS ==="
echo ""

echo "=== G1: Checking for Date.now invoice numbering ==="
if grep -rn "Date\.now()" $SCAN_DIRS --include="*.ts" --include="*.tsx" | grep -i "inv\|invoice" | grep -v "node_modules" | grep -v "check-billing-drift" | grep -v "\.md" | grep -v "test\." | grep -v "\.test\."; then
  echo "❌ FAIL: Date.now() invoice numbering detected"
  FAIL=1
else
  echo "✅ PASS: No Date.now invoice numbering found"
fi

echo ""
echo "=== G2: Checking for hardcoded VAT (0.075 / 7.5) in invoice/tax context ==="
if grep -rn "0\.075\|7\.5" $SCAN_DIRS --include="*.ts" --include="*.tsx" | grep -i "tax\|vat\|invoice" | grep -v "node_modules" | grep -v "check-billing-drift" | grep -v "\.md" | grep -v "get_applicable_tax_policy" | grep -v "COALESCE.*0\.075" | grep -v "test\." | grep -v "\.test\."; then
  echo "❌ FAIL: Hardcoded VAT detected"
  FAIL=1
else
  echo "✅ PASS: No hardcoded VAT found"
fi

echo ""
echo "=== G3: Checking for direct invoice inserts bypassing RPC ==="
if grep -rn "from('invoices')\.insert\|from(\"invoices\")\.insert\|from('invoice_items')\.insert\|from(\"invoice_items\")\.insert\|from('finance_invoices')\.insert\|from(\"finance_invoices\")\.insert\|from('finance_invoice_items')\.insert\|from(\"finance_invoice_items\")\.insert" $SCAN_DIRS --include="*.ts" --include="*.tsx" | grep -v "node_modules" | grep -v "check-billing-drift" | grep -v "\.md" | grep -v "migration" | grep -v "test\." | grep -v "\.test\."; then
  echo "❌ FAIL: Direct invoice inserts found (should use canonical RPC)"
  FAIL=1
else
  echo "✅ PASS: No direct invoice inserts in runtime code"
fi

if [ $FAIL -ne 0 ]; then
  echo ""
  echo "❌ Billing drift detected. Fix before merging."
  exit 1
fi

echo ""
echo "✅ All billing drift checks passed."
