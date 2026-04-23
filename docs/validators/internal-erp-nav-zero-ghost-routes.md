# Internal ERP Navigation — Zero Ghost Routes Validator
## Date: 2026-02-11
## Status: ✅ PASS

---

## Gate A: Every ERP sidebar link renders a real page or stub

### Navigation Paths (from `src/config/navigation/internal-portal.ts`)

| # | Nav Path | Route in Portal | Component | Status |
|---|----------|----------------|-----------|--------|
| 1 | `/internal/finance` | `finance` | `FinanceHQ` | ✅ REAL |
| 2 | `/internal/finance/expenses` | `finance/expenses` | `FinanceExpensesStub` | ✅ STUB |
| 3 | `/internal/finance/payments` | `finance/payments` | `FinancePaymentsStub` | ✅ STUB |
| 4 | `/internal/finance/reports` | `finance/reports` | `FinanceReportsStub` | ✅ STUB |
| 5 | `/internal/finance/budgets` | `finance/budgets` | `FinanceBudgetsStub` | ✅ STUB |
| 6 | `/internal/sales` | `sales` | `SalesHQ` | ✅ REAL |
| 7 | `/internal/sales/pipeline` | `sales/pipeline` | `PipelinePage` | ✅ REAL |
| 8 | `/internal/sales/invoices` | `sales/invoices` | `SalesInvoicesStub` | ✅ STUB |
| 9 | `/internal/sales/inventory` | `sales/inventory` | `SalesInventoryStub` | ✅ STUB |

**Result**: 9/9 ERP nav links have explicit route entries. **0 ghost routes.**

---

## Gate B: No ERP sidebar link triggers wildcard fallback

Every route in the table above is an explicit `<Route>` entry in `src/portals/InternalPortal.tsx`.
None rely on the `path="*"` fallback.

**Evidence**: Lines in `InternalPortal.tsx`:
- `finance` → line ~118
- `finance/invoices` → line ~541
- `finance/expenses` → line ~544
- `finance/payments` → line ~549
- `finance/reports` → line ~554
- `finance/budgets` → line ~559
- `sales` → line ~101
- `sales/pipeline` → line ~540
- `sales/invoices` → line ~565
- `sales/inventory` → line ~570

**Result**: ✅ PASS

---

## Gate C: Wildcard fallback is non-hiding and logs telemetry

### Implementation
- **File**: `src/pages/internal/RouteNotImplemented.tsx`
- **Behavior**: Renders diagnostic card showing attempted path, query params, inferred module, and user role
- **Telemetry**: Calls `logger.warn('internal_route_not_implemented', { path, module, userId, role, timestamp })`
- **No redirect**: Component renders in-place, never calls `<Navigate>`

### Previous behavior (replaced)
```tsx
// OLD — silently hid routing bugs:
<Route path="*" element={<Navigate to="" replace />} />

// NEW — exposes missing routes:
<Route path="*" element={<RouteNotImplemented />} />
```

**Result**: ✅ PASS

---

## Gate D: Validator evidence — 0 ghost routes

### ERP Nav Paths Extracted
Source: `src/config/navigation/internal-portal.ts`, "Sales & Finance" section

```
/internal/finance
/internal/finance/expenses
/internal/finance/payments
/internal/finance/reports
/internal/finance/budgets
/internal/sales
/internal/sales/pipeline
/internal/sales/invoices
/internal/sales/inventory
```

### Route Entries in InternalPortal.tsx
```
finance → FinanceHQ
finance/invoices → InvoicesPage
finance/expenses → FinanceExpensesStub
finance/payments → FinancePaymentsStub
finance/reports → FinanceReportsStub
finance/budgets → FinanceBudgetsStub
sales → SalesHQ
sales/pipeline → PipelinePage
sales/invoices → SalesInvoicesStub
sales/inventory → SalesInventoryStub
```

### Summary
| Metric | Count |
|--------|-------|
| Total ERP nav paths | 9 |
| Matched routes (real) | 4 |
| Matched routes (stub) | 5 |
| Missing routes (ghosts) | **0** |

**Gate Verdict: ✅ PASS**

---

## Gate E: AccessGate enforces module access for all ERP subroutes

### Implementation
- **File**: `src/components/auth/InternalAccessGate.tsx`
- **Method**: `inferModuleFromPath()` — pattern-based prefix matching
- **Coverage**:
  - `/internal/finance/*` → `finance.billing`
  - `/internal/sales/*` → `sales.pipeline`
  - `/internal/procurement/*` → `finance.billing`
  - `/internal/inventory/*` → `sales.pipeline`
  - `/internal/hr/*` → `hr.employees`
  - `/internal/marketing/*` → `marketing.content`

### Evidence
All stub routes are wrapped in `<InternalAccessGate>` with appropriate `requiredRoles`.

**Result**: ✅ PASS

---

## Canonical Source of Truth

### ERP Route Manifest
- **File**: `src/portals/internal/erpRouteManifest.ts`
- **Purpose**: Single source of truth for all ERP module routes
- **Format**: Array of `{ path, fullPath, module, label, status, plannedFeatures }`

### Stub Screen Pattern
- **Component**: `src/portals/internal/components/ERPStubScreen.tsx`
- **Props**: `title`, `module`, `path`, `plannedFeatures`, `notes`, `owner`
- **Renders**: Clear "NOT IMPLEMENTED" badge, route info, planned features, copy diagnostic button

---

## Out-of-Scope Ghost Links (discovered but not in ERP scope)

These marketing nav links also lack explicit routes (handled by existing module pages or would hit wildcard):

| Path | Module | Status |
|------|--------|--------|
| `/internal/marketing/campaigns` | Marketing | Ghost (not in ERP scope) |
| `/internal/marketing/email` | Marketing | Ghost (not in ERP scope) |
| `/internal/marketing/analytics` | Marketing | Ghost (not in ERP scope) |

These should be addressed in a separate Marketing patch.

---

## Files Changed

| File | Action |
|------|--------|
| `src/portals/internal/erpRouteManifest.ts` | Created — ERP route manifest |
| `src/portals/internal/components/ERPStubScreen.tsx` | Created — Reusable stub component |
| `src/pages/internal/finance/stubs/FinanceExpensesStub.tsx` | Created |
| `src/pages/internal/finance/stubs/FinancePaymentsStub.tsx` | Created |
| `src/pages/internal/finance/stubs/FinanceReportsStub.tsx` | Created |
| `src/pages/internal/finance/stubs/FinanceBudgetsStub.tsx` | Created |
| `src/pages/internal/sales/stubs/SalesInvoicesStub.tsx` | Created |
| `src/pages/internal/sales/stubs/SalesInventoryStub.tsx` | Created |
| `src/pages/internal/RouteNotImplemented.tsx` | Created — Non-hiding wildcard |
| `src/portals/InternalPortal.tsx` | Updated — Added 6 stub routes + wildcard |
| `src/components/auth/InternalAccessGate.tsx` | Updated — Pattern-based module inference |
| `src/devtools/internal-route-paths.ts` | Updated — Added ERP subroute paths |

---

## Final Verdict

| Gate | Description | Result |
|------|-------------|--------|
| A | Every ERP nav link renders content | ✅ PASS |
| B | No ERP link triggers wildcard | ✅ PASS |
| C | Wildcard is non-hiding + logs telemetry | ✅ PASS |
| D | Zero ghost routes (evidence-based) | ✅ PASS |
| E | AccessGate covers all ERP subroutes | ✅ PASS |

**OVERALL: ✅ PASS — Zero ghost routes for Finance & Sales ERP modules**
