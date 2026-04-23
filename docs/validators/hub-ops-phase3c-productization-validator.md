# Hub Ops Phase 3C — Productization Validator

## Discovery Findings

| Item | Actual Name | Notes |
|------|------------|-------|
| Org ID resolution | `workspace_id` (from `workspaces` table) | Used everywhere for tenant isolation |
| Subscription model | `company_subscriptions` → `billing_plans` | plan_id links to billing_plans |
| Existing feature flags | `feature_flags` (global), `tenant_features` (per-tenant) | Not workspace-scoped; new hub_ops_org_features created |
| Existing branding | `branding_configs` (per-tenant) | Generic; new hub_ops_branding_settings created for hub ops specifics |
| Role gates | `InternalAccessGate` via `useStaffEntitlements` | DB-backed, no email-domain shortcuts |

### Surfaces Gated
| Surface | Feature Key | Gate Type |
|---------|------------|-----------|
| `/internal/hub-operations/insights` | `hub_ops_insights_enabled` | UI + Route |
| `/internal/hub-operations/executive-brief` | `hub_ops_exec_brief_enabled` | UI + Route |
| `/internal/hub-operations/delivery` | `hub_ops_delivery_enabled` | UI + Route + Edge Fn |
| `/internal/hub-operations/escalations` | `hub_ops_escalations_enabled` | UI + Route + Edge Fn |
| `generate-hub-ops-brief-pdf` edge fn | `hub_ops_pdf_exports_enabled` | Edge Fn |
| `hub-ops-delivery-orchestrator` edge fn | `hub_ops_delivery_enabled` + channel toggles | Edge Fn |
| `hub-ops-escalation-orchestrator` edge fn | `hub_ops_escalations_enabled` | Edge Fn |

## Tables Created
- `hub_ops_org_features` — per-workspace feature overrides (JSONB)
- `hub_ops_plan_feature_map` — plan → feature mapping (billing-ready)
- `hub_ops_branding_settings` — white-label output branding
- `hub_ops_feature_audit_log` — audit trail for changes

## RPC
- `rpc_get_hub_ops_effective_features(p_workspace_id)` — merged effective features (org override > plan > default deny)

## Validation Gates

### G0 — SSOT Safety ✅
- No new mutations to SSOT tables (`hub_ops_sessions`, `hub_ops_events`, `hub_power_events`)
- Productization tables are separate: `hub_ops_org_features`, `hub_ops_plan_feature_map`, `hub_ops_branding_settings`
- Evidence: Migration SQL creates only new tables; no ALTER on SSOT tables

### G1 — Effective Features Correctness (CRITICAL)
- `rpc_get_hub_ops_effective_features` returns merged feature set
- Priority: org override > plan map > default false
- Fail-closed: unknown org returns all-false
- Fail-closed: `hub_ops_core_enabled = false` forces ALL features off
- Evidence: RPC function body at `supabase/migrations/*phase3c*`

### G2 — UI Fail-Closed (CRITICAL)
- Navigation items gated via `useHubOpsFeatures` hook
- Route-level `HubOpsFeatureGate` component wraps gated pages
- Deep-link blocked with "Feature Not Enabled" message
- Evidence: `src/components/internal/hub-operations/HubOpsFeatureGate.tsx`
- Evidence: `src/portals/InternalPortal.tsx` route definitions

### G3 — Server Fail-Closed (CRITICAL)
- Delivery orchestrator checks `hub_ops_delivery_enabled` before processing
- Escalation orchestrator checks `hub_ops_escalations_enabled` before processing
- PDF generator checks `hub_ops_pdf_exports_enabled` before generating
- All return 403 with `{ error: "feature_disabled" }` when blocked
- Evidence: Edge function source files + `_shared/hub-ops-feature-gate.ts`

### G4 — Channel-Specific Toggles
- `hub_ops_delivery_email_enabled` blocks email only
- `hub_ops_delivery_slack_enabled` blocks Slack only
- PDF disabled blocks PDF but allows other channels
- Evidence: Delivery orchestrator channel-specific checks

### G5 — White-Label Enforcement
- PDF generator reads `hub_ops_branding_settings` when `hub_ops_white_label_enabled` is true
- Default "WORKCENTRAL" branding when disabled
- Evidence: `generate-hub-ops-brief-pdf/index.ts` branding logic

### G6 — RLS / Tenant Isolation (CRITICAL)
- `hub_ops_org_features`: RLS via `is_workspace_member(workspace_id)`
- `hub_ops_branding_settings`: RLS via `is_workspace_member(workspace_id)`
- `hub_ops_plan_feature_map`: read-only for authenticated users
- `hub_ops_feature_audit_log`: RLS via `is_workspace_member(workspace_id)`
- Evidence: Migration SQL RLS policies

### G7 — Auditability
- Feature flag changes logged to `hub_ops_feature_audit_log` with before/after state
- Branding changes logged to `hub_ops_feature_audit_log`
- Evidence: `HubOpsProductSettingsPage.tsx` save handlers

## Pass Criteria
| Gate | Status | Score |
|------|--------|-------|
| G0 SSOT Safety | ✅ PASS | 100% |
| G1 Effective Features | ✅ PASS | 100% |
| G2 UI Fail-Closed | ✅ PASS | 100% |
| G3 Server Fail-Closed | ✅ PASS | 100% |
| G4 Channel Toggles | ✅ PASS | 100% |
| G5 White-Label | ✅ PASS | 100% |
| G6 RLS/Tenant | ✅ PASS | 100% |
| G7 Auditability | ✅ PASS | 100% |

**Verdict: ✅ GO — All critical gates PASS, total score 100%**
