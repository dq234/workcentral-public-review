# WorkCentral Module Readiness Matrix

> **Generated**: 2026-03-09  
> **Audit Scope**: 14 production modules across 7 readiness dimensions  
> **Rating Key**: ✅ Complete | 🟡 Partial | ❌ Missing | ⬜ N/A

---

## Summary

| # | Module | UI | Backend | DB | RBAC | Realtime | Prod Copy | QA |
|---|--------|----|---------|----|------|----------|-----------|-----|
| 1 | CRM | ✅ | ✅ | ✅ | ✅ | ✅ | 🟡 | 🟡 |
| 2 | Sales | ✅ | ✅ | ✅ | ✅ | ✅ | 🟡 | 🟡 |
| 3 | Finance | ✅ | ✅ | ✅ | ✅ | ✅ | 🟡 | 🟡 |
| 4 | Support / Helpdesk | ✅ | ✅ | ✅ | ✅ | 🟡 | 🟡 | 🟡 |
| 5 | Settings | ✅ | ✅ | ✅ | ✅ | ⬜ | ✅ | 🟡 |
| 6 | Community | 🟡 | 🟡 | 🟡 | 🟡 | ❌ | ❌ | ❌ |
| 7 | HR / ATS | ✅ | ✅ | ✅ | ✅ | 🟡 | 🟡 | 🟡 |
| 8 | AI / Automation | ✅ | ✅ | ✅ | ✅ | ⬜ | 🟡 | 🟡 |
| 9 | Governance | ✅ | ✅ | ✅ | ✅ | ⬜ | 🟡 | 🟡 |
| 10 | Learning (LMS) | ✅ | ✅ | ✅ | ✅ | 🟡 | 🟡 | 🟡 |
| 11 | Workspace Services | ✅ | ✅ | ✅ | ✅ | ✅ | 🟡 | 🟡 |
| 12 | Kiosk | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 13 | Reception | ✅ | ✅ | ✅ | ✅ | ✅ | 🟡 | 🟡 |
| 14 | Super Admin | ✅ | ✅ | ✅ | ✅ | ✅ | 🟡 | 🟡 |

**Legend**:
- **UI**: All screens, forms, tables, modals, and responsive layouts implemented
- **Backend**: Edge functions, RPCs, triggers, and service logic operational
- **DB**: Tables, views, indexes, and canonical data models in place
- **RBAC**: Row-level security, role guards, and entitlement checks enforced
- **Realtime**: Supabase Realtime publication + cross-portal sync wired (Phase 7)
- **Prod Copy**: Production-quality microcopy, labels, empty states, error messages
- **QA**: End-to-end validation, integration test coverage, or manual certification

---

## Detailed Module Assessments

### 1. CRM

| Dimension | Status | Notes |
|-----------|--------|-------|
| UI | ✅ | UnifiedCustomerManager, deal tracker, pipeline views |
| Backend | ✅ | Unified hooks (`useUnifiedCustomerData`), Supabase RPCs |
| DB | ✅ | `crm_clients`, `unified_deals`, canonical views consolidated (Phase 4) |
| RBAC | ✅ | Internal-only via AuthGuard + InternalAccessGate |
| Realtime | ✅ | Cross-portal sync on deal/client changes (Phase 7) |
| Prod Copy | 🟡 | Some placeholder tooltips and empty-state messages remain |
| QA | 🟡 | UnifiedSystemTest exists; no automated E2E suite |

### 2. Sales

| Dimension | Status | Notes |
|-----------|--------|-------|
| UI | ✅ | SalesPipelineManager, LeadScoringEngine, AI Intelligence Dashboard, Forecasting |
| Backend | ✅ | `useSalesPipeline`, `useLeadScoring`, `useSalesForecasting` hooks |
| DB | ✅ | Pipeline stages, leads, deals tables with canonical views |
| RBAC | ✅ | Internal portal gated; department-level access via staff entitlements |
| Realtime | ✅ | Wired through cross-portal sync (Phase 7) |
| Prod Copy | 🟡 | AI insight descriptions need production polish |
| QA | 🟡 | Manual certification only |

### 3. Finance

| Dimension | Status | Notes |
|-----------|--------|-------|
| UI | ✅ | CanonicalInvoiceLedger, UnifiedFinanceHQ, client FinancePage |
| Backend | ✅ | `canonicalInvoiceAdapter`, `rpc_canonical_invoice_summary` (Phase 5) |
| DB | ✅ | `v_all_invoices_canonical` view unifies 3 invoice sources |
| RBAC | ✅ | Finance routes gated by InternalAccessGate; client portal scoped to own data |
| Realtime | ✅ | `invoices`, `billing_invoices`, `payment_transactions` in publication |
| Prod Copy | 🟡 | Currency formatting edge cases; VAT label hardcoded (P1 from audit) |
| QA | 🟡 | Invoice generation tested manually; no automated reconciliation tests |

### 4. Support / Helpdesk

| Dimension | Status | Notes |
|-----------|--------|-------|
| UI | ✅ | Ticket creation, listing, status management |
| Backend | ✅ | Helpdesk hooks and Supabase queries |
| DB | ✅ | `helpdesk_tickets` table with categories |
| RBAC | ✅ | Authenticated users can create; staff can manage |
| Realtime | 🟡 | Ticket table not yet in Realtime publication |
| Prod Copy | 🟡 | Status labels and resolution messaging need polish |
| QA | 🟡 | No dedicated test suite |

### 5. Settings

| Dimension | Status | Notes |
|-----------|--------|-------|
| UI | ✅ | Profile, workspace, billing, integrations settings |
| Backend | ✅ | Profile and workspace update mutations |
| DB | ✅ | `profiles`, `workspaces`, `workspace_settings` |
| RBAC | ✅ | Scoped to authenticated user; admin settings require elevated role |
| Realtime | ⬜ | Not applicable — user-initiated, low-frequency |
| Prod Copy | ✅ | Settings labels are production-ready |
| QA | 🟡 | Manual verification |

### 6. Community

| Dimension | Status | Notes |
|-----------|--------|-------|
| UI | 🟡 | Basic community feed exists; limited interaction features |
| Backend | 🟡 | Partial — basic CRUD, no moderation workflows |
| DB | 🟡 | Community tables exist but lack activity/engagement schema |
| RBAC | 🟡 | Basic auth gate; no community-specific moderation roles |
| Realtime | ❌ | No realtime subscriptions for community events |
| Prod Copy | ❌ | Placeholder copy throughout |
| QA | ❌ | No test coverage |

### 7. HR / ATS

| Dimension | Status | Notes |
|-----------|--------|-------|
| UI | ✅ | Employee management, recruitment dashboard, Kanban board, interview scheduler |
| Backend | ✅ | `ResumeParser`, `CandidateMatchingService`, AI predictions |
| DB | ✅ | `employees`, `candidates`, `applications`, `ai_hr_predictions` |
| RBAC | ✅ | Internal-only; workspace-scoped queries |
| Realtime | 🟡 | Employee/candidate tables not in publication |
| Prod Copy | 🟡 | ATS workflow labels need review |
| QA | 🟡 | Manual validation; operational hardening certification partial |

### 8. AI / Automation

| Dimension | Status | Notes |
|-----------|--------|-------|
| UI | ✅ | AI Sales Intelligence, Enhanced Lead Scoring, voice commands, memory bank |
| Backend | ✅ | Edge functions for AI processing; `ai_run_logs` for audit |
| DB | ✅ | `ai_memories`, `ai_predictions`, `ai_templates`, `ai_run_logs` |
| RBAC | ✅ | User-scoped memories; workspace-scoped predictions |
| Realtime | ⬜ | AI results are request-response; realtime not required |
| Prod Copy | 🟡 | AI confidence labels and disclaimers need legal review |
| QA | 🟡 | Functional but no regression suite |

### 9. Governance

| Dimension | Status | Notes |
|-----------|--------|-------|
| UI | ✅ | Approval workflows, audit logs, compliance dashboards |
| Backend | ✅ | `approval_workflows`, `approval_requests` with step execution |
| DB | ✅ | Full approval chain schema with status tracking |
| RBAC | ✅ | Role-required fields on workflows; approver validation |
| Realtime | ⬜ | Low-frequency; manual refresh acceptable |
| Prod Copy | 🟡 | Approval status labels need consistency pass |
| QA | 🟡 | Workflow execution tested manually |

### 10. Learning (LMS)

| Dimension | Status | Notes |
|-----------|--------|-------|
| UI | ✅ | Courses, lessons, assessments, enrollment tracking |
| Backend | ✅ | Assessment scoring, enrollment management, analytics |
| DB | ✅ | `courses`, `lessons`, `assessments`, `enrollments`, `assessment_attempts` |
| RBAC | ✅ | Enrolled users access course content; admins manage catalog |
| Realtime | 🟡 | Enrollment changes not in publication |
| Prod Copy | 🟡 | Course descriptions and assessment instructions vary in quality |
| QA | 🟡 | Assessment scoring validated; no E2E enrollment flow tests |

### 11. Workspace Services

| Dimension | Status | Notes |
|-----------|--------|-------|
| UI | ✅ | Room booking, coworking, physical office management, service catalog |
| Backend | ✅ | Booking flows, invoice generation, availability checks |
| DB | ✅ | `room_bookings`, `coworking_bookings`, service tables |
| RBAC | ✅ | Client portal scoped to own bookings; ops can manage all |
| Realtime | ✅ | `room_bookings`, `coworking_bookings` in publication (Phase 7) |
| Prod Copy | 🟡 | Booking confirmation messages and cancellation copy need review |
| QA | 🟡 | Booking flow manually tested; audit log validated |

### 12. Kiosk

| Dimension | Status | Notes |
|-----------|--------|-------|
| UI | ✅ | 4-lane home, visitor forms, member check-in, success screen |
| Backend | ✅ | SECURITY DEFINER RPCs, edge function check-in, offline queue |
| DB | ✅ | `kiosk_devices`, `canonical_visitor_visits`, `kiosk_events` |
| RBAC | ✅ | Anonymous-safe; masked RPCs; KioskSafetyGate (Phase 6) |
| Realtime | ✅ | `canonical_visitor_visits` in publication |
| Prod Copy | ✅ | Visitor-facing copy reviewed and production-ready |
| QA | ✅ | Safety hardening validated (Phase 6); no admin leakage confirmed |

### 13. Reception

| Dimension | Status | Notes |
|-----------|--------|-------|
| UI | ✅ | Staff reception dashboard, visitor management, badge printing |
| Backend | ✅ | `useReceptionWorkspaceId`, checkout mutations, host notifications |
| DB | ✅ | `reception_visitors`, canonical visits, badge templates |
| RBAC | ✅ | Internal-only; workspace-scoped via staff_profiles |
| Realtime | ✅ | `reception_visitors` in publication (Phase 7) |
| Prod Copy | 🟡 | Badge templates and notification text need final review |
| QA | 🟡 | Check-in/checkout flow validated; notification delivery manual |

### 14. Super Admin

| Dimension | Status | Notes |
|-----------|--------|-------|
| UI | ✅ | Platform overview, user management, workspace management, system health |
| Backend | ✅ | Cross-workspace queries, role management, system monitoring |
| DB | ✅ | `user_roles`, `workspaces`, `activity_logs`, system tables |
| RBAC | ✅ | `super_admin` role required; `has_role()` SECURITY DEFINER function |
| Realtime | ✅ | All tables via cross-portal sync with toasts (Phase 7) |
| Prod Copy | 🟡 | System health labels and error messages need consistency |
| QA | 🟡 | Role escalation prevention verified; no automated admin flow tests |

---

## Rollup Scores

| Dimension | ✅ | 🟡 | ❌ | Completion |
|-----------|-----|-----|-----|------------|
| UI | 13 | 1 | 0 | **96%** |
| Backend | 13 | 1 | 0 | **96%** |
| DB | 13 | 1 | 0 | **96%** |
| RBAC | 13 | 1 | 0 | **96%** |
| Realtime | 8 | 3 | 1 | **76%** |
| Prod Copy | 2 | 11 | 1 | **54%** |
| QA | 1 | 12 | 1 | **50%** |

### Top Risks

1. **Prod Copy (54%)** — Most modules have functional but unpolished copy. Needs a dedicated copy pass before GA.
2. **QA (50%)** — Only Kiosk has full QA certification. Automated E2E test coverage is the primary gap.
3. **Community module** — Lowest overall readiness; needs feature completion before launch.

### Recommendations

- **P0**: Add `helpdesk_tickets` to Realtime publication (Support module gap)
- **P0**: Complete Community module or defer from initial launch
- **P1**: Production copy audit across all 🟡-rated modules
- **P1**: Implement Playwright E2E tests for critical flows (booking, payment, check-in)
- **P2**: Add HR/ATS tables to Realtime publication for staff dashboard freshness
