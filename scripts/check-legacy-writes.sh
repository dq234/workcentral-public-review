#!/bin/bash
# P0B Legacy Write Guard — fails if customer-facing code writes to legacy booking tables
set -e

FAIL=0

echo "=== Checking for writes to legacy booking tables ==="
LEGACY_TABLES="room_bookings\|unified_bookings\|biz_reservations\|seat_bookings"

# Scan ALL relevant source dirs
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

echo "Scanning directories: $SCAN_DIRS"
echo ""

if grep -rn "\.insert\(\|\.update\(\|\.delete\(" $SCAN_DIRS --include="*.ts" --include="*.tsx" | grep "$LEGACY_TABLES" | grep -v "node_modules" | grep -v "check-legacy" | grep -v "\.md" | grep -v "KILL-SWITCH" | grep -v "@deprecated" | grep -v "migration" | grep -v "test\." | grep -v "\.test\."; then
  echo "❌ FAIL: Legacy table writes detected in customer-facing code"
  FAIL=1
else
  echo "✅ PASS: No legacy table writes found"
fi

if [ $FAIL -ne 0 ]; then
  echo ""
  echo "❌ Legacy write drift detected. Fix before merging."
  exit 1
fi

echo ""
echo "✅ All legacy write checks passed."
