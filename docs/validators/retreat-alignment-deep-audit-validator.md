# WORKCENTRAL — RETREAT ALIGNMENT DEEP AUDIT (VALIDATOR ONLY)

**Date:** 2026-02-11  
**Auditor Role:** Non-destructive evidence-based audit  
**Scope:** Full codebase + DB schema + CI pipeline + edge functions

---

## A) Executive Summary

1. **Build health is solid** — Vite + React + TypeScript compiles; Vitest configured; PWA manifest present. No blocking build errors observed.
2. **CI guardrails exist but are narrow** — 5 GitHub Actions workflows (anti-mock, no-email-domain, schema validation, CI/CD, Cloudflare deploy). No end-to-end test suite or integration test coverage.
3. **Internal portal routing is hardened** — Wildcard fallback exposes unmatched routes via `RouteNotImplemented` diagnostic page. People & Culture routing gap (`/internal/people`) was patched. Hub Ops has manifest parity test.
4. **Access control is DB-driven and mature** — `InternalAccessGate` uses `has_module_access` RPC + `useStaffEntitlements`. No email-domain shortcuts remain (enforced by CI guardrail). RLS uses `has_role()` and `is_workspace_member()` SECURITY DEFINER helpers.
5. **Billing control plane exists** — `billing_events`, `billing_invoices`, `invoices_canonical`, `saas_mrr_arr` views are wired to Super Admin UI with real queries. `logAdminAction` ensures dual audit writes.
6. **Reconciliation system exists** — `BankReconciliation` component + `bank_reconciliation` table. Auto-matching and manual matching flows implemented. Not yet integrated into weekly cadence.
7. **Hub Operations is production-ready** — Event-driven logging, anomaly detection, insights engine (6+ rules), KPI consolidation, audit trail for anomaly status changes. Full GO achieved.
8. **25 tables have RLS enabled but no policies** — This is the single largest security risk. These tables are accessible to any authenticated user.
9. **No weekly scorecard or cadence enforcement system exists** — No Monday scorecard / Friday closeout mechanism in the codebase. The `api-v1-exec/scorecards` endpoint exists but no internal UI consumes it for weekly accountability.
10. **Edge function sprawl is significant** — 250+ edge functions deployed. No inventory or health monitoring beyond `services-health` and `edge-function-monitor`. Maintenance burden is high.

---

## B) 90-Day Capability Map (Should-Be)

| Domain | Capability | 90-Day Target |
|---|---|---|
| **Sales Truth** | CRM pipeline with stage tracking, lead scoring, follow-up cadence | Pipeline visible + weekly conversion metrics |
| **Cash Truth** | Invoice → Payment → Reconciliation flow | AR aging dashboard; reconciliation runs weekly |
| **Ops Truth** | Hub incident logging, anomaly resolution, utility tracking | Daily log submission rate >90%; anomaly MTTR tracked |
| **Accountability** | Weekly scorecard (Mon open / Fri close) with task ownership | Automated scorecard generation; ownership enforced |
| **Portal Readiness** | Zero ghost routes; mobile-first; role-gated | All modules accessible; <3s load on mobile |
| **Security** | RLS on all tables; server-side auth; audit trail | Zero unprotected tables; all mutations audited |
| **Integration** | Zoho sync; payment webhooks; notification outbox | Idempotent sync; webhook retry; delivery tracking |

---

## C) Current State Findings (Where We Are)

### Gate 0 — Repository Integrity & Build Health

| Check | Status | Evidence |
|---|---|---|
| Package manager | ✅ Bun (bun.lock present) | `bun.lock` in root |
| Build system | ✅ Vite 5+ with React SWC | `vite.config.ts` line 3 |
| TypeScript | ✅ Strict config | `tsconfig.app.json`, `tsconfig.json` |
| Test framework | ✅ Vitest configured | `vitest.config.ts` with jsdom, setup file |
| Test coverage | ⚠️ Minimal — 1 test file found | `src/devtools/__tests__/hub-ops-manifest-parity.test.ts` |
| CI pipelines | ✅ 5 workflows | `.github/workflows/` — anti-mock, no-email-domain, schema validation, CI/CD, Cloudflare |
| CI guardrails | ✅ Anti-mock + no-email-domain | `scripts/ci/anti-mock-guardrail.mjs`, `scripts/ci/no-email-domain-access-guardrail.mjs` |
| Schema validation | ✅ Fragmentation guard | `scripts/validate-no-fragmentation.ts`, `scripts/validate-hr-production-readiness.ts` |
| PWA manifest | ✅ Configured | `vite.config.ts` lines 16-79 |
| Env templates | ✅ `.env` + `.env.production` | Root directory |
| Lint config | ✅ ESLint | `eslint.config.js` |
| E2E tests | ⚠️ Playwright configured but no test files found | `playwright.config.ts`, `playwright-fixture.ts` |

**Verdict: CONDITIONAL PASS** — Build is healthy but test coverage is critically low.

---

### Gate 1 — Vision Map Alignment

| Retreat Requirement | System Capability | Gap |
|---|---|---|
| Sales truth (CRM flows) | ✅ CRM module exists (`/internal/crm`), Pipeline page (`/internal/sales/pipeline`), Lead scoring edge function | Pipeline stages need weekly conversion metrics |
| Cash truth (reconciliation) | ✅ `BankReconciliation` component + `bank_reconciliation` table + `invoices_canonical` view | Not integrated into weekly cadence; no AR aging dashboard |
| Ops truth (incident tracking) | ✅ Hub anomaly detection + resolution + audit trail + insights engine | ✅ Fully operational |
| Accountability truth (scorecards) | ❌ No weekly scorecard system exists | `api-v1-exec/scorecards` endpoint exists but no internal UI |
| Internal portal readiness | ✅ Routing hardened; access gated; wildcard fallback diagnostic | Minor: Some sidebar items use string literals instead of constants |
| Role-based access | ✅ DB-driven via `user_roles` + `has_module_access` RPC | ✅ No email-domain shortcuts |
| Mobile-first UX | ⚠️ Responsive patterns used inconsistently | Most pages use `grid-cols-1` mobile breakpoints; some tables lack mobile variants |

**Verdict: CONDITIONAL PASS** — Missing weekly scorecard system; AR aging dashboard absent.

---

### Gate 2 — Internal Portal Route Integrity & Nav Consistency

**Route coverage analysis (People & Culture):**

| Sidebar Item | href | Route in InternalPortal | Status |
|---|---|---|---|
| HR Overview | `/internal/hr` | ✅ `<HRPage />` | PASS |
| Employee Directory | `/internal/hr/employees` | ✅ `<EmployeeDirectory />` | PASS |
| Leave Management | `/internal/hr/leave` | ✅ `<LeaveManagement />` | PASS |
| Attendance | `/internal/hr/attendance` | ✅ `<AttendanceTracker />` | PASS |
| Org Chart | `/internal/hr/org-chart` | ✅ `<VisualOrgChart />` | PASS |
| Analytics | `/internal/hr/analytics` | ✅ `<HRAnalyticsDashboard />` | PASS |
| ATS Dashboard | `/internal/recruitment` | ✅ `<RecruitmentHQ />` | PASS |
| Placement Engine | `/internal/placement` | ✅ `<PlacementEnginePage />` | PASS |
| Staff Onboarding | `/internal/staff-onboarding` | ✅ `<StaffOnboardingPage />` | PASS |
| Teams | `/internal/teams` | ✅ `<TeamManagementPage />` | PASS |

**Hub Operations:** Fully validated via `hub-ops-manifest-parity.test.ts`. All 9 sub-routes + wildcard fallback confirmed.

**Finance/Sales/Marketing:** ERP stub screens exist for all sidebar items (`FinanceExpensesStub`, `SalesInvoicesStub`, etc.). No blank outlets.

**Wildcard fallback:** `<RouteNotImplemented />` at InternalPortal line 631 — shows diagnostic with path, module inference, role info, and telemetry logging. Non-hiding.

**Legacy redirects:** `/internal/people` → `/internal/hr` (redirect in InternalPortal). `/people` → `/internal/hr` (redirect in App.tsx). `/internal/hr` redirect to `/internal/people` removed.

**Cross-portal references:** `AppSidebar`, `InternalBottomNav`, `HRManagementTool` all point to `/internal/hr`. Zero `/internal/people` references in nav files.

**Verdict: ✅ PASS**

---

### Gate 3 — Security & Access Control Readiness

| Check | Status | Evidence |
|---|---|---|
| AuthGuard consistency | ✅ `EnhancedAuthGuard` for LMS routes; `InternalAccessGate` for internal portal | `src/components/auth/EnhancedAuthGuard.tsx`, `src/components/auth/InternalAccessGate.tsx` |
| DB-driven role resolution | ✅ `useStaffEntitlements` → `user_roles` table | Memory: `auth/internal-app-access-logic-v3` |
| Module-level access | ✅ `has_module_access` RPC used in `InternalAccessGate` | Line 117 of `InternalAccessGate.tsx` |
| Pattern-based inference | ✅ `inferModuleFromPath()` catches subroutes | Lines 42-54 of `InternalAccessGate.tsx` |
| No email-domain checks | ✅ Enforced by CI guardrail | `scripts/ci/no-email-domain-access-guardrail.mjs` |
| SECURITY DEFINER helpers | ✅ `has_role()`, `is_workspace_member()`, `has_module_access()` | Types at lines 52121-52230 |
| RLS policies | ⚠️ **25 tables have RLS enabled but NO policies** | Supabase linter: 25 × `RLS Enabled No Policy` |
| Postgres version | ⚠️ Security patches available | Supabase linter: WARN 26 |
| Audit trail | ✅ `audit_logs` table + `logAdminAction` dual-write | `src/lib/audit/logAdminAction.ts`, `src/utils/security/auditLogger.ts` |
| Client-side role checks | ✅ None found — all server-side via RPC | Confirmed no localStorage role checks |

**Critical finding:** 25 tables with RLS enabled but **zero policies** means any authenticated user can read/write those tables. This must be enumerated and prioritized.

**Verdict: CONDITIONAL PASS** — Access gate architecture is strong, but 25 unprotected tables is a P0 risk.

---

### Gate 4 — Data Truth Systems

| System | Status | Evidence |
|---|---|---|
| Revenue event logging | ✅ `billing_events` (append-only) | Types line 3379; `logAdminAction.ts` |
| Invoice flow | ✅ `billing_invoices` + `invoices_canonical` view | Types line 3524; `useSuperAdminBillingControlPlane.ts` line 193 |
| Payment tracking | ✅ Multiple payment webhooks (`payments-webhook`, `booking-payment-webhook`, etc.) | `supabase/functions/` directory |
| MRR/ARR analytics | ✅ `saas_mrr_arr` view queried by Super Admin | `useSuperAdminBillingControlPlane.ts` line 261 |
| Bank reconciliation | ✅ `BankReconciliation` component + `bank_reconciliation` table | `src/pages/app/tools/accounting/components/BankReconciliation.tsx` |
| AR aging | ❌ No AR aging dashboard found | No component or query for aging buckets |
| Dunning queue | ✅ `billing_dunning_queue` view exists | Memory: `billing/control-plane-architecture` |
| Dashboard real data | ✅ No mock data (enforced by CI guardrail) | `scripts/ci/anti-mock-guardrail.mjs` |
| Zoho integration | ✅ Idempotent import with `zoho_record_id` dedup | Memory: `integration/zoho-migration-engine` |

**Verdict: CONDITIONAL PASS** — Cash truth infrastructure exists but AR aging dashboard and weekly reconciliation cadence are missing.

---

### Gate 5 — Hub Operations End-to-End

| Check | Status | Evidence |
|---|---|---|
| Daily logging | ✅ `HubOperationsTodayPage` + `hub_daily_operations` table | `src/pages/internal/operations/HubOperationsTodayPage.tsx` |
| Event-driven system | ✅ `hub_power_events` → `hub_power_daily_summary` → rollup RPC | Memory: `hub-ops-event-driven-system` |
| History | ✅ `HubOperationsHistoryPage` with time/hub filtering | `src/pages/internal/operations/HubOperationsHistoryPage.tsx` |
| Analytics | ✅ `HubOperationsAnalyticsPage` + `useHubOpsKPIs` centralized hook | `src/hooks/useHubOpsKPIs.ts` |
| Anomaly detection | ✅ `anomaly-detection` edge function + `HubOperationsAnomaliesPage` | `supabase/functions/anomaly-detection/` |
| Anomaly audit trail | ✅ `hub_ops_anomaly_audit` (append-only) | Memory: `hub-ops-anomaly-audit` |
| Insights engine | ✅ 6+ rule-based insights with WoW digests | `src/lib/hub-ops/insightsEngine.ts` |
| Reception/visitors | ✅ `HubOperationsReceptionPage` hub-scoped | `src/pages/internal/operations/HubOperationsReceptionPage.tsx` |
| Hub context | ✅ 4-step resolution precedence with audit | Memory: `hub-operations-context-resolution` |
| Wildcard fallback | ✅ `HubOperationsNotFound` diagnostic | `src/pages/internal/operations/HubOperationsNotFound.tsx` |
| Route parity test | ✅ Vitest manifest parity | `src/devtools/__tests__/hub-ops-manifest-parity.test.ts` |

**Verdict: ✅ PASS** — Full GO achieved in prior validation.

---

### Gate 6 — Mobile-First Execution Readiness

| Check | Status | Evidence |
|---|---|---|
| Responsive grid patterns | ✅ Consistent `grid-cols-1 md:grid-cols-2 lg:grid-cols-4` | Found in 48+ internal pages |
| PortalBottomNav | ✅ Mobile bottom nav for Internal, App, Admin, Super Admin | `src/components/navigation/InternalBottomNav.tsx` |
| Safe area insets | ✅ Handled in PortalBottomNav | Memory: `mobile-navigation-mapping` |
| PWA support | ✅ `vite-plugin-pwa` with workbox caching | `vite.config.ts` lines 16-79 |
| Capacitor native | ✅ Camera, Geolocation, Push, Haptics plugins installed | `package.json` dependencies |
| Table mobile variants | ⚠️ Inconsistent — some use card layouts, some use `overflow-x-auto` | Mixed patterns across 48 files |
| Search/filter mobile UX | ✅ `flex-col sm:flex-row` stacking pattern used | `EmployeeDirectory.tsx` line 72 |
| Critical flows on mobile | ⚠️ Hub ops daily log works; sales follow-up untested | Daily log form uses responsive layout |

**Verdict: CONDITIONAL PASS** — Core patterns are sound but table-heavy screens need systematic mobile card variants.

---

### Gate 7 — 90-Day Execution Instrumentation

| Check | Status | Evidence |
|---|---|---|
| Scorecard system | ❌ No weekly scorecard UI | `api-v1-exec/scorecards` endpoint exists but no consumer found |
| KPI snapshots | ⚠️ Hub Ops has `useHubOpsKPIs`; no cross-functional snapshot | Only hub-ops-scoped KPIs |
| Task ownership | ⚠️ No task assignment enforcement beyond projects module | `ProjectsHQ` exists but no accountability tracking |
| Audit trail (role changes) | ✅ `RoleAuditLog` component queries `audit_logs` | `src/components/admin/roles/RoleAuditLog.tsx` |
| Audit trail (billing) | ✅ `logAdminAction` dual-writes | `src/lib/audit/logAdminAction.ts` |
| Audit trail (check-ins) | ✅ Attendance RPCs with server-enforced identity | `useHRData.ts` lines 89-115 |
| Weekly cadence enforcement | ❌ No Monday open / Friday close mechanism | No scorecard, no weekly rollup trigger |
| Domain event system | ✅ `canonical_domain_events` + `canonical_system_outbox` | Memory: `automation/lifecycle-engine` |

**Verdict: FAIL** — No weekly scorecard/cadence enforcement system exists. This is the largest retreat alignment gap.

---

## D) Gap Matrix

| # | Domain | Where We Are | Where We Should Be | Gap Severity |
|---|---|---|---|---|
| 1 | Weekly Scorecard | No UI; exec endpoint unused | Automated Mon/Fri scorecard with KPIs | **P0 — Critical** |
| 2 | RLS Policy Coverage | 25 tables with RLS enabled but 0 policies | All tables have tenant-scoped policies | **P0 — Critical** |
| 3 | AR Aging Dashboard | No component exists | AR buckets (30/60/90), payment application tracking | **P1 — High** |
| 4 | Test Coverage | 1 test file in devtools | Smoke tests for each portal; integration tests for auth + billing | **P1 — High** |
| 5 | Table Mobile Variants | Inconsistent patterns | Systematic card-list fallback for all data tables on mobile | **P2 — Medium** |
| 6 | Reconciliation Cadence | Manual process; no weekly trigger | Automated weekly reconciliation job or dashboard prompt | **P2 — Medium** |
| 7 | Edge Function Inventory | 250+ functions; no health dashboard | Function registry with usage metrics + deprecation tracking | **P2 — Medium** |
| 8 | Sales Pipeline Metrics | Pipeline page exists; no conversion tracking | Weekly conversion rate by stage; lost deal reasons | **P2 — Medium** |
| 9 | Postgres Version | Security patches available | Upgrade to patched version | **P1 — High** |
| 10 | E2E Tests | Playwright configured but empty | Critical path tests (auth, billing, hub ops daily log) | **P2 — Medium** |

---

## E) Evidence Index

| Item | File Path | Key Lines |
|---|---|---|
| Build config | `vite.config.ts` | Full file |
| Test config | `vitest.config.ts` | Full file |
| CI guardrails | `.github/workflows/anti-mock-guardrail.yml`, `scripts/ci/anti-mock-guardrail.mjs` | - |
| Schema validation | `scripts/validate-no-fragmentation.ts`, `scripts/validate-hr-production-readiness.ts` | - |
| Internal Portal routes | `src/portals/InternalPortal.tsx` | Lines 107-631 |
| Sidebar nav config | `src/config/navigation/internal-portal.ts` | Lines 54-550 |
| InternalAccessGate | `src/components/auth/InternalAccessGate.tsx` | Lines 57-219 |
| DB role helpers | `src/integrations/supabase/types.ts` | Lines 52121-52230 (`has_module_access`, `has_role`, `is_workspace_member`) |
| Billing control plane | `src/hooks/super-admin/useSuperAdminBillingControlPlane.ts` | Lines 191-425 |
| Audit logging | `src/lib/audit/logAdminAction.ts` | Lines 50-end |
| Bank reconciliation | `src/pages/app/tools/accounting/components/BankReconciliation.tsx` | Full file |
| Hub Ops KPIs | `src/hooks/useHubOpsKPIs.ts` | Full file |
| Hub Ops insights | `src/lib/hub-ops/insightsEngine.ts` | Full file |
| Anomaly audit | `hub_ops_anomaly_audit` table | Supabase types |
| Route parity test | `src/devtools/__tests__/hub-ops-manifest-parity.test.ts` | Full file |
| Wildcard fallback | `src/pages/internal/RouteNotImplemented.tsx` | Full file |
| Employee directory | `src/modules/hrm/components/EmployeeDirectory.tsx` | Lines 17-159 |
| HR data hook | `src/modules/hrm/hooks/useHRData.ts` | Lines 7-321 |
| Mobile bottom nav | `src/components/navigation/InternalBottomNav.tsx` | Full file |
| Supabase linter | Runtime output | 25 INFO (RLS no policy) + 1 WARN (postgres version) |
| Edge functions | `supabase/functions/` | 250+ directories |

---

## F) Readiness Score: 62/100

### Scoring Rationale

| Category | Weight | Score | Weighted |
|---|---|---|---|
| Build & CI Health | 10% | 75/100 | 7.5 |
| Route Integrity | 15% | 95/100 | 14.25 |
| Security & Access Control | 20% | 60/100 | 12.0 |
| Data Truth Systems | 15% | 70/100 | 10.5 |
| Hub Operations | 10% | 95/100 | 9.5 |
| Mobile Readiness | 10% | 65/100 | 6.5 |
| Execution Instrumentation | 20% | 15/100 | 3.0 |
| **Total** | **100%** | | **63.25 → 62** |

**Key drags:** Execution instrumentation (scorecard system) scored 15/100 — this is the single largest gap vs retreat requirements. Security scored 60/100 due to 25 unprotected tables despite excellent gate architecture.

---

## G) Top 10 P0 Risks + Mitigations

| # | Risk | Impact | Mitigation | Owner |
|---|---|---|---|---|
| 1 | **No weekly scorecard system** | Cannot enforce Mon/Fri accountability cadence — retreat's core requirement | Build scorecard component + edge function for weekly KPI snapshot | Product + Engineering |
| 2 | **25 tables with RLS but no policies** | Any authenticated user can read/write unprotected tables | Enumerate tables; add workspace-scoped policies; audit for sensitive data | Security Lead |
| 3 | **Postgres version needs security patches** | Known vulnerabilities in current version | Schedule Supabase upgrade via dashboard | Infrastructure |
| 4 | **No AR aging dashboard** | Cannot answer "who owes us money and how old is it?" | Build aging buckets view on `billing_invoices` + simple UI | Finance + Engineering |
| 5 | **Test coverage near-zero** | Regressions undetected; CI provides false confidence | Add smoke tests for auth, billing, hub ops; target 5 critical paths | QA + Engineering |
| 6 | **250+ edge functions unmanaged** | Maintenance burden; unused functions consume resources | Create function registry; deprecate unused; add health monitoring | Engineering |
| 7 | **No reconciliation cadence** | Cash truth requires manual effort; can drift silently | Add weekly reconciliation prompt/trigger to finance dashboard | Finance + Engineering |
| 8 | **Inconsistent mobile table patterns** | Data-heavy screens unusable on phone for field ops | Create shared `ResponsiveDataTable` component with card fallback | Frontend |
| 9 | **Sales pipeline metrics missing** | Cannot track weekly conversion rates or lost deal reasons | Add stage transition logging + weekly pipeline metrics view | Sales + Engineering |
| 10 | **No E2E test coverage** | Critical user flows (auth → billing → ops) untested end-to-end | Implement Playwright tests for top 3 critical paths | QA |

---

## H) Recommendations (Non-Destructive Next Steps)

### Immediate (Week 1-2)
1. **Enumerate the 25 RLS-no-policy tables** — Run `SELECT tablename FROM pg_tables WHERE schemaname='public' AND tablename NOT IN (SELECT tablename FROM pg_policies)` to identify which tables are exposed. Prioritize by data sensitivity.
2. **Upgrade Postgres** — Apply security patches via Supabase dashboard.
3. **Design scorecard schema** — Define the `weekly_scorecards` table structure: `week_start`, `department`, `kpi_key`, `target`, `actual`, `owner_user_id`, `status`.

### Short-term (Week 3-6)
4. **Build weekly scorecard UI** — Internal portal page at `/internal/scorecards` with Monday generation and Friday closeout flow.
5. **Add AR aging view** — SQL view on `billing_invoices` with 30/60/90/120+ day buckets. Wire to Finance dashboard.
6. **Add 5 critical-path smoke tests** — Auth flow, employee directory load, hub ops daily log, billing invoice creation, reconciliation matching.

### Medium-term (Week 7-12)
7. **Edge function audit** — Tag each function as `active`, `deprecated`, or `unused`. Remove unused functions. Add basic health checks.
8. **Standardize mobile data tables** — Create `ResponsiveDataTable` wrapper that switches between table and card-list based on viewport.
9. **Weekly reconciliation trigger** — Edge function or cron that prompts finance team to run reconciliation if >7 days since last run.
10. **Pipeline stage transition logging** — Record stage changes with timestamps in `deal_stage_transitions` table for conversion analytics.

---

## VALIDATION GATES

| Gate | Description | Verdict | Follow-ups |
|---|---|---|---|
| 0 | Repository Integrity & Build Health | **CONDITIONAL PASS** | Add test coverage; Playwright tests |
| 1 | Vision Map Alignment | **CONDITIONAL PASS** | Build scorecard; AR aging |
| 2 | Internal Portal Route Integrity | **✅ PASS** | None |
| 3 | Security & Access Control | **CONDITIONAL PASS** | Fix 25 RLS-no-policy tables; upgrade Postgres |
| 4 | Data Truth Systems | **CONDITIONAL PASS** | AR aging dashboard; reconciliation cadence |
| 5 | Hub Operations E2E | **✅ PASS** | None |
| 6 | Mobile-First Readiness | **CONDITIONAL PASS** | Standardize table mobile variants |
| 7 | Execution Instrumentation | **❌ FAIL** | Build weekly scorecard system |

---

## Final Verdict: CONDITIONAL GO

**Rationale:** Gates 2 and 5 are fully passed. Infrastructure (routing, access control, data models, audit trails) is mature. The two critical gaps are:
1. **No weekly scorecard system** (Gate 7 FAIL) — directly contradicts retreat's accountability requirement
2. **25 unprotected DB tables** (Gate 3 conditional) — security risk that must be enumerated and prioritized

The system **can ship operationally** for Hub Ops, People & Culture, and Billing today. It **cannot enforce retreat-mandated weekly accountability** until the scorecard system is built. The 25 unprotected tables represent latent data exposure risk that should be closed within 2 weeks.
