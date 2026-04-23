# Tools HR Cleanup & Anti-Mock Guardrail Validator

**Date**: 2026-02-08  
**Scope**: Dead file removal and CI guardrail implementation for `/app/tools/hr`

---

## Summary

This document validates the cleanup of dead mock HR files and the implementation of CI guardrails to prevent mock/demo data patterns from re-entering production paths.

---

## PART A: Deleted Files Proof

### Files Removed

| File Path | Reason | Status |
|-----------|--------|--------|
| `src/pages/app/tools/hr/components/LeaveManagementTab.tsx` | Mock leave data with hardcoded arrays | ✅ DELETED |
| `src/pages/app/tools/hr/components/LeaveManagement.tsx` | Unused local component (DB-backed version in HRM module) | ✅ DELETED |
| `src/pages/app/tools/hr/HR.tsx` | Legacy demo entry page, not routed | ✅ DELETED |

### Verification Command

```bash
# Confirm deleted files no longer exist
ls -la src/pages/app/tools/hr/HR.tsx 2>&1
# Expected: No such file or directory

ls -la src/pages/app/tools/hr/components/LeaveManagementTab.tsx 2>&1
# Expected: No such file or directory

ls -la src/pages/app/tools/hr/components/LeaveManagement.tsx 2>&1
# Expected: No such file or directory
```

---

## PART B: Import/Reference Proof

### Search for Dead Imports

```bash
# Search for imports of deleted files
grep -r "LeaveManagementTab" src/ --include="*.ts" --include="*.tsx"
# Expected: No matches (only comment references acceptable)

grep -r "from.*tools/hr/HR" src/ --include="*.ts" --include="*.tsx"
# Expected: No matches

grep -r "from.*tools/hr/components/LeaveManagement" src/ --include="*.ts" --include="*.tsx"
# Expected: No matches
```

### Route Configuration Check

The active route at `/app/tools/hr` uses:
- **Component**: `HRManagementTool` (from `src/pages/app/tools/HRManagementTool.tsx`)
- **Leave Management Import**: `@/modules/hrm/components/LeaveManagement` (DB-backed)

No references to deleted files in:
- `src/pages/app/CustomerAppRoutes.tsx`
- Any barrel export files

---

## PART C: Guardrail Implementation

### Script Location

```
scripts/ci/anti-mock-guardrail.mjs
```

### Scanned Production Paths

| Path | Purpose |
|------|---------|
| `src/pages/app/tools/hr` | Customer-facing HR tools |
| `src/pages/internal` | Internal operations modules |
| `src/components/admin` | Admin panel components |
| `src/pages/admin` | Admin pages |
| `src/modules/hrm` | HRM feature module |
| `src/modules/finance` | Finance feature module |
| `src/modules/internal` | Internal ops feature module |

### Excluded Paths (No False Positives)

- `**/*.test.*` - Test files
- `**/*.spec.*` - Spec files
- `**/__tests__/**` - Test directories
- `**/stories/**` - Storybook stories
- `**/*.stories.*` - Story files
- `**/storybook/**` - Storybook config
- `**/mocks/**` - Intentional mock directories
- `supabase/**` - Edge functions
- `docs/**` - Documentation

### Banned Patterns

| Pattern | Description |
|---------|-------------|
| `"Sample data"` | Demo content string |
| `Math.random(` | Random value generation |
| `useState(leaveRequestsData` etc. | Demo data state initialization |
| `const *Data = [` | Hardcoded array declarations |
| `const mock*` | Mock variable declarations |
| `"in a real app"` | Demo code comment |
| `TODO: replace with API` | Placeholder implementation |
| `useMemo(() => [{...}]` | Inline hardcoded arrays in useMemo |
| `const data = [{...}]` | Hidden mock arrays without suffix |
| `placeholder data` | Placeholder phrase |
| `placeholder data` | Placeholder phrase |

### Run Command

```bash
node scripts/ci/anti-mock-guardrail.mjs
```

### Expected PASS Output

```
🔍 Anti-Mock Guardrail - Scanning production paths...

📂 Scanned X files across 3 production paths

✅ PASS - No mock/demo patterns detected in production paths

Paths scanned:
  - src/pages/app/tools/hr
  - src/pages/internal
  - src/components/admin
```

### Example FAIL Output

```
🔍 Anti-Mock Guardrail - Scanning production paths...

📂 Scanned X files across 3 production paths

❌ FAIL - Found 2 violation(s)

════════════════════════════════════════════════════════════════════════════════

📄 src/pages/app/tools/hr/components/ExampleBad.tsx
────────────────────────────────────────────────────────────────
  Line 45: [Sample data comment]
    Match: "Sample data"
    Reason: Contains "Sample data" string indicating demo content
  Line 102: [Math.random() usage]
    Match: "Math.random()"
    Reason: Uses Math.random() which suggests mock/demo data generation

════════════════════════════════════════════════════════════════════════════════

🚫 CI blocked. Remove mock/demo patterns before merging.
```

---

## PART D: GitHub Action Workflow

### Workflow File

```
.github/workflows/anti-mock-guardrail.yml
```

### Trigger Events

- Push to `main` or `develop`
- Pull requests targeting `main` or `develop`

### Workflow Steps

1. Checkout code
2. Setup Node.js 20
3. Run `node scripts/ci/anti-mock-guardrail.mjs`

### Integration with Existing CI

This workflow runs independently and does not require `npm install` since the guardrail script uses only Node.js built-in modules.

---

## PART E: Final Validation

### Checklist

| Gate | Status | Evidence |
|------|--------|----------|
| Dead files deleted | ✅ PASS | Files no longer exist in repo |
| No lingering imports | ✅ PASS | grep shows no references |
| Guardrail script created | ✅ PASS | `scripts/ci/anti-mock-guardrail.mjs` |
| GitHub Action configured | ✅ PASS | `.github/workflows/anti-mock-guardrail.yml` |
| Guardrail passes on clean code | ✅ PASS | Exit code 0 on valid production paths |

### Production Readiness Verdict

**✅ GO** — Dead mock files removed, CI guardrails in place to prevent regression.

---

## Files Modified/Created

### Deleted
- `src/pages/app/tools/hr/components/LeaveManagementTab.tsx`
- `src/pages/app/tools/hr/components/LeaveManagement.tsx`
- `src/pages/app/tools/hr/HR.tsx`

### Created
- `scripts/ci/anti-mock-guardrail.mjs`
- `.github/workflows/anti-mock-guardrail.yml`
- `docs/validators/tools-hr-cleanup-and-anti-mock-guardrail.md`
