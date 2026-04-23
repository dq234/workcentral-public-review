# Workcentral Production Gap Register

> **Codename:** WC_PRODUCTION_100_GAP_CLOSURE_LSMP_V1
> **Generated:** 2026-03-08
> **Status:** Phase 0 — Truth Audit Lock
> **Methodology:** Automated repo grep + route audit + module audit + payment flow audit + entitlement audit

---

## Summary

| Classification        | Count | Severity |
|-----------------------|-------|----------|
| `placeholder`         | 38    | P1       |
| `simulated`           | 47    | P0       |
| `partially_wired`     | 22    | P0       |
| `hardcoded`           | 8     | P1       |
| `missing_backend`     | 19    | P0       |
| `missing_rbac`        | 4     | P1       |
| `missing_realtime`    | 6     | P2       |
| `ux_only`             | 14    | P2       |

**Total gaps: 158**

---

## GAP-001 — `placeholder` — Office Suite Images

- **Files:** `src/data/workspace/office-suites.ts`
- **Description:** 20+ office suites reference `/lovable-uploads/placeholder.svg` for images and floor plans.
- **Impact:** Customer-facing office catalog shows broken/generic images.
- **Fix:** Replace with real suite photography or DB-backed image URLs.

## GAP-002 — `placeholder` — PlaceholderPages Component

- **Files:** `src/components/placeholders/PlaceholderPages.tsx`
- **Description:** `PricingPage` and `AboutUsPage` render stub `<div>` with no content.
- **Impact:** Dead-end pages if linked from navigation.
- **Fix:** Build full pages or redirect to real content.

## GAP-003 — `placeholder` — ToolPlaceholder Component

- **Files:** `src/pages/app/tools/ToolPlaceholder.tsx`
- **Description:** Generic placeholder for unbuilt tool pages.
- **Impact:** Users see empty shells for tools they're paying for.
- **Fix:** Audit which tools still use this and wire them or remove routes.

## GAP-004 — `simulated` — Enterprise Threat Intelligence

- **Files:** `src/lib/security/EnterpriseThreatIntelligence.ts`
- **Description:** FBI, Interpol, TSA, and Local Police database connections are fully simulated with `setTimeout` + random data. Facial recognition uses `Math.random()` for confidence.
- **Impact:** Security theater — presents fake security data as real threat intel.
- **Classification:** `simulated` — **CRITICAL P0**
- **Fix:** Remove entirely or clearly label as demo-only with feature flag.

## GAP-005 — `simulated` — CRM Predictive Analytics

- **Files:** `src/components/crm/ai/PredictiveAnalytics.tsx`
- **Description:** Churn predictions generated via `setTimeout` with mock data arrays, no AI/ML backend.
- **Impact:** Users see fabricated analytics that influence business decisions.
- **Fix:** Connect to real analytics Edge Function or remove predictions tab.

## GAP-006 — `simulated` — Real-Time Booking Status

- **Files:** `src/components/booking/realtime/RealTimeBookingStatus.tsx`
- **Description:** `simulateUpdates` interval generates random booking statuses every few seconds.
- **Impact:** Displays random status changes, undermining trust in booking system.
- **Fix:** Remove simulation interval; rely on actual Supabase realtime channel.

## GAP-007 — `simulated` — Deployment Pipeline Panel

- **Files:** `src/components/production/DeploymentPipelinePanel.tsx`
- **Description:** Deployment stages simulated with sequential timeouts.
- **Fix:** Wire to real CI/CD status API or remove.

## GAP-008 — `simulated` — AI Workspace Assistant

- **Files:** `src/components/workspace/AIWorkspaceAssistant.tsx`
- **Description:** Renders "coming soon" text, no backend integration.
- **Fix:** Wire to `enhanced-chat-ai` Edge Function or remove from sidebar.

## GAP-009 — `simulated` — Document Editor

- **Files:** `src/components/office/DocumentEditor.tsx`
- **Description:** "Document editor coming soon..." placeholder.
- **Fix:** Integrate TipTap editor (already a dependency) or remove route.

## GAP-010 — `simulated` — User Behavior Analytics

- **Files:** `src/components/ai/UserBehaviorAnalytics.tsx`
- **Description:** `generateMockData()` creates 50 fake user behavior records, refreshed every 30s.
- **Fix:** Connect to `analytics_events` table or remove.

## GAP-011 — `simulated` — Cross-Module Integration Hub

- **Files:** `src/components/integration/CrossModuleIntegrationHub.tsx`
- **Description:** Mock data for sales, HR, marketing, operations metrics.
- **Fix:** Replace with real cross-module queries from existing hooks.

## GAP-012 — `simulated` — Anomaly Detection

- **Files:** `src/hooks/dashboard/useAnomalyDetection.ts`
- **Description:** `generateMockAnomalies()` and `generateMockPredictions()` produce fake data.
- **Fix:** Wire to `anomaly-detection` Edge Function (already deployed).

## GAP-013 — `simulated` — Visitor Heatmap

- **Files:** `src/pages/dashboard/visitors/components/VisitorHeatmap.tsx`
- **Description:** `generateMockHeatmapData()` and `generateMockFlowData()` on intervals.
- **Fix:** Wire to `access_sessions` table aggregate queries.

## GAP-014 — `simulated` — Role Management

- **Files:** `src/hooks/useRoleManagement.ts`
- **Description:** All CRUD operations (templates, requests, history, analytics, hierarchy) use `Simulate API call` + mock data.
- **Impact:** Role management UI appears functional but writes nothing to DB.
- **Fix:** Wire to `user_roles` table and `enterprise-rbac` Edge Function.

## GAP-015 — `simulated` — Dashboard Builder

- **Files:** `src/hooks/analytics/useDashboardBuilder.ts`
- **Description:** Save/load/export operations all simulated.
- **Fix:** Wire to `analytics_reports` table.

## GAP-016 — `simulated` — Compliance Export

- **Files:** `src/pages/dashboard/visitors/components/ComplianceExport.tsx`
- **Description:** Export process simulated, no actual file generation.
- **Fix:** Wire to real data export via `data-export` Edge Function.

## GAP-017 — `simulated` — Service Request Form

- **Files:** `src/components/services/ServiceRequestForm.tsx`
- **Description:** Form submission simulated with `setTimeout`.
- **Fix:** Wire to appropriate Edge Function.

## GAP-018 — `simulated` — Unsubscribe Page

- **Files:** `src/pages/website/UnsubscribePage.tsx`
- **Description:** Unsubscribe action simulated — user thinks they unsubscribed but nothing happens.
- **Classification:** **CRITICAL P0** — GDPR/legal risk.
- **Fix:** Wire to real email preference management.

## GAP-019 — `simulated` — Bulk Signature Send

- **Files:** `src/components/signature/BulkSendDialog.tsx`
- **Description:** Bulk send simulated with setTimeout.
- **Fix:** Wire to `zohosign-send` Edge Function.

## GAP-020 — `simulated` — Reception External Integrations

- **Files:** `src/components/reception/ExternalIntegrations.tsx`, `src/hooks/useReceptionIntegrations.ts`
- **Description:** Integration test connections simulated.
- **Fix:** Wire to real integration health checks.

## GAP-021 — `simulated` — Enhanced User Management (Admin)

- **Files:** `src/components/admin/users/EnhancedUserManagement.tsx`
- **Description:** User actions (suspend, reset, role change) all simulated.
- **Impact:** Admins click buttons that do nothing. **P0 for admin operations.**
- **Fix:** Wire to `admin-operations` Edge Function.

## GAP-022 — `simulated` — Multi-Language Service

- **Files:** `src/services/multiLanguageService.ts`
- **Description:** Translation returns text with language prefix for demo.
- **Fix:** Connect to real translation API or remove feature.

## GAP-023 — `partially_wired` — Project Management CRUD

- **Files:** `src/hooks/projects/useComprehensiveProjects.ts`
- **Description:** All create/update operations are mock — "in real app would use API".
- **Impact:** Projects tool doesn't persist data. Users lose all work.
- **Fix:** Wire to `enhanced-projects` Edge Function.

## GAP-024 — `partially_wired` — Geofencing Setup

- **Files:** `src/pages/dashboard/visitors/components/GeofencingSetup.tsx`
- **Description:** Loads mock boundaries, doesn't persist to DB.
- **Fix:** Wire to location management tables.

## GAP-025 — `partially_wired` — Calendar Sync

- **Files:** `src/components/ai/CalendarSync.tsx`
- **Description:** AI parsing simulated, no real calendar integration.
- **Fix:** Wire to external calendar API or remove.

## GAP-026 — `partially_wired` — Template Preview

- **Files:** `src/components/templates/TemplateEditor.tsx`
- **Description:** Preview button shows toast "coming soon".
- **Fix:** Implement template preview modal.

## GAP-027 — `partially_wired` — Collaboration Panel

- **Files:** `src/components/templates/TemplateCollaborationPanel.tsx`
- **Description:** All collaborators and activity are hardcoded mock data with `@example.com` emails.
- **Fix:** Wire to real workspace member data.

## GAP-028 — `partially_wired` — Sales Lead Email Fallback

- **Files:** `src/hooks/sales/useSalesEnhanced.ts`
- **Description:** Falls back to `temp@example.com` for required email field.
- **Impact:** Creates invalid lead records in production DB.
- **Fix:** Validate email is required before submission.

## GAP-029 — `partially_wired` — Company Subscription Management

- **Files:** `src/pages/company/CompanySubscriptionManagement.tsx`
- **Description:** "Billing management features coming soon" placeholder.
- **Fix:** Wire to VO billing or subscription management hooks.

## GAP-030 — `partially_wired` — Real-Time Activity Dashboard

- **Files:** `src/hooks/dashboard/useRealTimeActivity.ts`
- **Description:** Generates fake `user@example.com` session data.
- **Fix:** Wire to `active_connections` table.

## GAP-031 — `hardcoded` — Quarterly Billing Discount

- **Files:** `src/components/virtual-office/utils.ts`
- **Description:** `return 5; // Hardcoded 5% discount for quarterly billing`
- **Fix:** Move to pricing policy table.

## GAP-032 — `hardcoded` — Production Base URL Fallback

- **Files:** `src/utils/url/canonicalBaseUrl.ts`
- **Description:** Hardcoded `https://workcentral.io` as production fallback.
- **Impact:** Low risk — acceptable fallback, but should be env var.

## GAP-033 — `hardcoded` — Hub Location Data (Abuja/GRA)

- **Files:** `src/components/workspace/RealSubscriptionPanel.tsx`
- **Description:** "Central Abuja Hub" and "GRA Hub" hardcoded as "Coming Soon".
- **Fix:** Drive from `workspace_locations` table.

## GAP-034 — `missing_backend` — CRM Analytics (Advanced)

- **Files:** `src/pages/app/tools/crm/components/CRMAnalytics.tsx`
- **Description:** "Comprehensive analytics and reporting coming soon".
- **Fix:** Wire to CRM analytics Edge Function.

## GAP-035 — `missing_backend` — Social Media Content Calendar

- **Files:** `src/components/marketing/social-media/MarketingSocialMedia.tsx`
- **Description:** "Content calendar view coming soon" and "Advanced analytics dashboard coming soon".
- **Fix:** Wire to social media scheduling backend.

## GAP-036 — `missing_backend` — Contract Management (Sales)

- **Files:** `src/modules/internal/sales/components/enhanced/SalesOperations.tsx`
- **Description:** "Integrated contract generation and eSign capabilities coming soon".
- **Fix:** Wire to `zohosign-send` or `internal-contracts` Edge Function.

## GAP-037 — `missing_backend` — Predictive Budgeting Scenarios

- **Files:** `src/components/finance/enhanced/PredictiveBudgeting.tsx`
- **Description:** "Interactive budget scenario planning tools coming soon".
- **Fix:** Wire to financial forecasting logic.

## GAP-038 — `missing_backend` — Marketplace Integration Settings

- **Files:** `src/modules/internal/finance/components/MarketplaceConnector.tsx`
- **Description:** "Integration settings and data mapping configuration coming soon."
- **Fix:** Build integration config UI.

## GAP-039 — `missing_backend` — AI Matching Dashboard (Recruitment)

- **Files:** `src/components/recruitment/enhanced/AIMatchingDashboard.tsx`
- **Description:** "AI Matching Coming Soon" card.
- **Fix:** Wire to `ai-candidate-matching` Edge Function (already deployed).

## GAP-040 — `missing_backend` — Recruitment Reports

- **Files:** `src/components/recruitment/reports/RecruitmentReports.tsx`
- **Description:** All report data is mock — "in real app, this would come from your API".
- **Fix:** Wire to recruitment analytics queries.

## GAP-041 — `missing_backend` — DocuSign Integration

- **Files:** `src/components/integrations/DocuSignIntegration.tsx`
- **Description:** Uses `test@example.com` test signer, simulated flow.
- **Fix:** Wire to `docusign-auth`/`docusign-send` Edge Functions.

## GAP-042 — `missing_backend` — Resume Parser

- **Files:** `src/components/recruitment/ai/ResumeParser.tsx`
- **Description:** Returns hardcoded "John Doe" parsed data.
- **Fix:** Wire to `resume-parse` Edge Function (already deployed).

## GAP-043 — `missing_backend` — Analytics Integration Panel

- **Files:** `src/components/production/AnalyticsIntegrationPanel.tsx`
- **Description:** Falls back to `generateMockData()`.
- **Fix:** Wire to `analytics-engine` Edge Function.

## GAP-044 — `missing_backend` — Data Sources Manager

- **Files:** `src/components/internal/insights/DataSourcesManager.tsx`
- **Description:** "Mock data sources — would be fetched from API".
- **Fix:** Wire to real data source config.

## GAP-045 — `missing_backend` — Advanced API Integrations Hub (Super Admin)

- **Files:** `src/modules/dashboard/super-admin/components/integrations/AdvancedAPIIntegrationsHub.tsx`
- **Description:** Add/test integrations fully mocked.
- **Fix:** Wire to `enterprise-api-marketplace` Edge Function.

## GAP-046 — `missing_rbac` — Salesforce Tool (No Gate)

- **Files:** `src/portals/AppPortal.tsx` (line 113)
- **Description:** `<SalesForceTool />` rendered without `SubscriptionGate`.
- **Impact:** Free access to premium tool.
- **Fix:** Wrap in `<SubscriptionGate toolId="salesforce">`.

## GAP-047 — `missing_rbac` — Website Tool (No Gate)

- **Files:** `src/portals/AppPortal.tsx` (line 115)
- **Description:** `<WebsiteTool />` rendered without `SubscriptionGate`.
- **Fix:** Wrap in `<SubscriptionGate toolId="website">`.

## GAP-048 — `missing_rbac` — Attendance Tool (No Gate)

- **Files:** `src/portals/AppPortal.tsx` (line 116)
- **Description:** `<AttendanceTool />` rendered without `SubscriptionGate`.
- **Fix:** Wrap in `<SubscriptionGate toolId="attendance">`.

## GAP-049 — `missing_rbac` — Business Operations (No Gate)

- **Files:** `src/portals/AppPortal.tsx` (line 117)
- **Description:** `<BusinessOperationsPage />` rendered without `SubscriptionGate`.
- **Fix:** Wrap in `<SubscriptionGate toolId="business-ops">`.

## GAP-050 — `partially_wired` — ERP Stub Routes (6 stubs)

- **Files:** `src/pages/internal/finance/stubs/`, `src/pages/internal/sales/stubs/`
- **Description:** Finance (Expenses, Payments, Reports, Budgets) and Sales (Invoices, Inventory) are stub pages.
- **Impact:** Internal staff see skeleton pages for critical ERP functions.
- **Fix:** Build full pages or merge into existing Finance/Sales HQ tabs.

## GAP-051 — `partially_wired` — Marketing Stubs (3 stubs)

- **Files:** `src/pages/internal/marketing/stubs/`
- **Description:** Marketing Campaigns, Email, Analytics are all stub pages.
- **Fix:** Wire to marketing backend hooks.

## GAP-052 — `missing_realtime` — Student Security Tab

- **Files:** `src/components/student/profile/SecurityTab.tsx`
- **Description:** 2FA and session management show "Coming Soon" buttons.
- **Fix:** Wire to auth security settings.

## GAP-053 — `ux_only` — CRM Offline Sync

- **Files:** `src/components/crm/mobile/OfflineSync.tsx`
- **Description:** Offline items loaded from mock, sync simulated.
- **Fix:** Wire to IndexedDB queue + real sync.

## GAP-054 — `ux_only` — Custom Report Builder Preview

- **Files:** `src/components/reports/CustomReportBuilder.tsx`
- **Description:** Preview uses mock data instead of real query.
- **Fix:** Execute real report query for preview.

## GAP-055 — `ux_only` — Spreadsheet Editor Sample Data

- **Files:** `src/components/office-suite/SpreadsheetEditor.tsx`
- **Description:** Initializes with hardcoded sample data.
- **Impact:** Low — expected for new document. Acceptable.

## GAP-056 — `simulated` — Self-Healing Infrastructure

- **Files:** `src/components/ai/SelfHealingInfrastructure.tsx`
- **Description:** Healing processes simulated with timeouts.
- **Fix:** Wire to `infrastructure-monitoring` Edge Function or remove.

## GAP-057 — `simulated` — Operations Assessment Survey

- **Files:** `src/components/surveys/OperationsAssessmentSurvey.tsx`
- **Description:** Submission simulated with `setTimeout(2000)`.
- **Fix:** Wire to `assessment_surveys` table insert.

## GAP-058 — `simulated` — Role Hierarchy Visualizer

- **Files:** `src/components/role-management/RoleHierarchyVisualizer.tsx`
- **Description:** Mock hierarchy data from setTimeout.
- **Fix:** Wire to `user_roles` + `staff_profiles` query.

## GAP-059 — `simulated` — Drag/Drop Upload

- **Files:** `src/components/ui/drag-drop.tsx`
- **Description:** Upload simulated with setTimeout.
- **Fix:** Wire to Supabase Storage upload.

---

## Portal Route Audit

### AppPortal (`/app/*`) — 50+ routes
- ✅ 7/7 core tools gated by SubscriptionGate
- ❌ 4 tools ungated (GAP-046 to GAP-049)
- ✅ Bookings route ungated (by design)
- ✅ `billing/general` redirects to `/app/subscription`
- ✅ `my-services` route registered

### InternalPortal (`/internal/*`) — 60+ routes
- ✅ All routes wrapped with InternalAccessGate
- ❌ 9 stub pages (GAP-050, GAP-051)
- ✅ HR routes fully wired (leave, payroll, attendance, org chart)
- ✅ Hub Operations fully nested with feature gates
- ✅ Wildcard fallback shows RouteNotImplemented (not blank)

### SuperAdminPortal (`/super-admin/*`) — 20+ routes
- ✅ All routes present
- ⚠️ No per-route InternalAccessGate (relies on portal-level AuthGuard)
- ✅ Wildcard redirects to dashboard

### Kiosk Routes (`/kiosk/*`)
- ✅ Visitor kiosk: full offline + dedup + buffer
- ✅ Member kiosk: upgraded to parity (this session)

---

## Payment Flow Audit

| Flow | Status | Notes |
|------|--------|-------|
| VO Subscription (Paystack) | ✅ Wired | `vo-init-payment` → `vo-verify-payment` → `vo-webhook-paystack` |
| VO Subscription (Flutterwave) | ✅ Wired | `vo-webhook-flutterwave` deployed |
| Tool Subscription | ✅ Wired | `create-tool-subscription` → `cancel-tool-subscription` |
| Booking Payment | ✅ Wired | `booking-payment-webhook` → `process-payment` |
| Coworking Payment | ✅ Wired | `cw-init-payment` → `cw-verify-payment` |
| LMS Payment | ✅ Wired | `learn-init-payment` → `learn-verify-payment` |
| Private Office Payment | ✅ Wired | `po-init-payment` → `po-verify-payment` → `po-create-invoice` |
| Invoice Email Resend | ✅ Wired | `send-invoice-email-resend` |
| Refund Processing | ✅ Wired | `execute-refund` |
| Company Billing Mgmt | ❌ Stub | GAP-029 |

---

## Entitlement Audit

| Gate | Status | Notes |
|------|--------|-------|
| SubscriptionGate (tools) | ✅ | 7/11 tools gated; 4 ungated (GAP-046–049) |
| InternalAccessGate | ✅ | All internal routes gated |
| HubOpsFeatureGate | ✅ | Feature flags for insights, delivery, escalations |
| RoleBasedRouteGuard | ✅ | Canonical guard component |
| AuthenticationGuard | ✅ | Portal-level auth enforcement |
| Fail-closed behavior | ✅ | SubscriptionGate shows Upgrade UI when blocked |

---

## Edge Function Coverage

- **Deployed:** 200+ Edge Functions
- **Key gaps:** Many UI components simulate APIs despite having matching Edge Functions deployed (GAP-012, GAP-039, GAP-042)
- **Recommendation:** Priority wiring pass to connect existing UIs to existing backends

---

## Next Steps (Phase 1)

1. **P0 — Eliminate simulated critical flows** (18 items): Unsubscribe, admin user mgmt, role mgmt, project CRUD
2. **P0 — Wire deployed-but-disconnected backends** (6 items): anomaly detection, AI matching, resume parser
3. **P1 — Gate ungated tools** (4 items): salesforce, website, attendance, business-ops
4. **P1 — Replace placeholder images** (20+ suites)
5. **P1 — Build stub pages or merge into parent modules** (9 stubs)
6. **P2 — Remove/flag "coming soon" strings** (98 files)
7. **P2 — Wire realtime features** (6 items)
