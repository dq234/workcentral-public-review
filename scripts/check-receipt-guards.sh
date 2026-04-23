#!/bin/bash
# Receipt Guardrails — validates generate-receipt edge function contract stability
set -e

FAIL=0

echo "=== Receipt Guard: Checking response contract ==="

# G1: generate-receipt must return pdf_base64 field
if grep -q "pdf_base64" supabase/functions/generate-receipt/index.ts; then
  echo "✅ PASS: generate-receipt returns pdf_base64 field"
else
  echo "❌ FAIL: generate-receipt missing pdf_base64 in response"
  FAIL=1
fi

# G2: generate-receipt must return content_type field
if grep -q '"content_type"' supabase/functions/generate-receipt/index.ts; then
  echo "✅ PASS: generate-receipt returns content_type field"
else
  echo "❌ FAIL: generate-receipt missing content_type in response"
  FAIL=1
fi

# G3: generate-receipt must return filename field
if grep -q '"filename"' supabase/functions/generate-receipt/index.ts 2>/dev/null || grep -q "'filename'" supabase/functions/generate-receipt/index.ts 2>/dev/null; then
  echo "✅ PASS: generate-receipt returns filename field"
else
  echo "❌ FAIL: generate-receipt missing filename in response"
  FAIL=1
fi

echo ""
echo "=== Receipt Guard: PDF header validation in client ==="

# G4: Client must validate %PDF- header before downloading
if grep -q "%PDF-" src/pages/website/components/payment-success/DownloadableReceipt.tsx; then
  echo "✅ PASS: Client validates PDF header (%PDF-)"
else
  echo "❌ FAIL: Client does not validate PDF header"
  FAIL=1
fi

echo ""
echo "=== Receipt Guard: Auth gating regression lock ==="

# G5: generate-receipt must check auth (401 path)
if grep -q "status: 401" supabase/functions/generate-receipt/index.ts; then
  echo "✅ PASS: Auth gating returns 401 for unauthenticated"
else
  echo "❌ FAIL: Missing 401 response for unauthenticated requests"
  FAIL=1
fi

# G6: generate-receipt must check ownership (403 path)
if grep -q "status: 403" supabase/functions/generate-receipt/index.ts; then
  echo "✅ PASS: Ownership check returns 403 for non-owner"
else
  echo "❌ FAIL: Missing 403 response for non-owner requests"
  FAIL=1
fi

# G7: Auth uses getUser() not deprecated getClaims/getSession
if grep -q "getUser\(\)" supabase/functions/generate-receipt/index.ts; then
  echo "✅ PASS: Uses getUser() (not deprecated claims)"
else
  echo "❌ FAIL: Does not use getUser() for auth validation"
  FAIL=1
fi

echo ""
echo "=== Receipt Guard: Context separation ==="

# G8: PDF builder has separate booking vs VO branches
BOOKING_BRANCH=$(grep -c "ROOM BOOKING RECEIPT" supabase/functions/generate-receipt/index.ts || true)
VO_BRANCH=$(grep -c "VIRTUAL OFFICE" supabase/functions/generate-receipt/index.ts || true)

if [ "$BOOKING_BRANCH" -ge 1 ] && [ "$VO_BRANCH" -ge 1 ]; then
  echo "✅ PASS: Booking and VO receipt contexts are separate"
else
  echo "❌ FAIL: Missing distinct booking/VO receipt context branches"
  FAIL=1
fi

echo ""
echo "=== Receipt Guard: Base64 output (no raw text receipts) ==="

# G9: Response must use base64Encode
if grep -q "base64Encode" supabase/functions/generate-receipt/index.ts; then
  echo "✅ PASS: Receipt output is base64-encoded"
else
  echo "❌ FAIL: Receipt not using base64 encoding"
  FAIL=1
fi

if [ $FAIL -ne 0 ]; then
  echo ""
  echo "❌ Receipt guardrails FAILED. Fix before merging."
  exit 1
fi

echo ""
echo "✅ All receipt guardrails passed."
