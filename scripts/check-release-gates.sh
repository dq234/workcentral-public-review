#!/bin/bash
# Release Gates — runs all drift guards as a single merge-blocking step
set -e

echo "╔══════════════════════════════════════════╗"
echo "║     RELEASE GATE — DRIFT LOCK CHECK      ║"
echo "╚══════════════════════════════════════════╝"
echo ""

FAIL=0

echo "━━━ [1/3] Billing Drift Guard ━━━"
if bash scripts/check-billing-drift.sh; then
  echo ""
else
  FAIL=1
  echo ""
fi

echo "━━━ [2/3] Legacy Write Guard ━━━"
if bash scripts/check-legacy-writes.sh; then
  echo ""
else
  FAIL=1
  echo ""
fi

echo "━━━ [3/3] Receipt Guardrails ━━━"
if bash scripts/check-receipt-guards.sh; then
  echo ""
else
  FAIL=1
  echo ""
fi

if [ $FAIL -ne 0 ]; then
  echo "╔══════════════════════════════════════════╗"
  echo "║  ❌ RELEASE GATE FAILED — MERGE BLOCKED  ║"
  echo "╚══════════════════════════════════════════╝"
  exit 1
fi

echo "╔══════════════════════════════════════════╗"
echo "║   ✅ ALL RELEASE GATES PASSED            ║"
echo "╚══════════════════════════════════════════╝"
