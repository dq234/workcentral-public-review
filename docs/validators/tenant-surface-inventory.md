# Tenant Surface Inventory — Route & Module Map

**Date:** 2026-02-17  
**Source:** Forensic analysis of portal files, route configs, and sidebar navigation

---

## Route Registries

| Registry | File | Purpose |
|---|---|---|
| Portal-level guards | `src/routes/protected-routes.tsx` | Top-level AuthGuard per portal |
| Internal portal routes | `src/portals/InternalPortal.tsx` | All `/internal/**` routes |
| Internal sidebar nav | `src/config/navigation/internal-portal.ts` | Sidebar config for internal |
| Hub ops route constants | `src/config/navigation/hub-operations-routes.ts` | SSOT for hub ops paths |
| App portal routes | `src/portals/AppPortal.tsx` | All `/app/**` routes |
| App sidebar nav | `src/config/navigation/customer-portal.ts` | Sidebar config for customers |
| Admin portal routes | `src/portals/AdminPortal.tsx` | All `/admin/**` routes |
| Super admin portal routes | `src/portals/SuperAdminPortal.tsx` | All `/super-admin/**` routes |
| App sub-route files | `src/routes/app/*.tsx` | CRM, Finance, HRM, etc. tool routes |

---

## A) `/internal/**` Routes (Staff Operations)

| Route | Module | Data Domains | R/W | Guard | SSOT Tables |
|---|---|---|---|---|---|
| `/internal` | Dashboard | Overview | R | AuthGuard(trial) | — |
| `/internal/hub-operations` | Hub Ops | Power, Internet, Water, Ops | R/W | InternalAccessGate(ops+) | `hub_daily_operations`, `hub_power_events` |
| `/internal/hub-operations/today` | Hub Live Control | Real-time events | R/W | InternalAccessGate(ops_admin) | `hub_power_events`, `hub_ops_events` |
| `/internal/hub-operations/history` | Hub History | Past ops logs | R | InternalAccessGate(ops_admin) | `hub_daily_operations` |
| `/internal/hub-operations/analytics` | Hub Analytics | Metrics | R | InternalAccessGate(ops_admin) | `hub_daily_operations` |
| `/internal/hub-operations/anomalies` | Hub Anomalies | Anomaly tracking | R | InternalAccessGate(ops_admin) | `hub_operations_anomalies` |
| `/internal/hub-operations/bookings` | Hub Bookings | Resource bookings | R/W | InternalAccessGate(ops+staff) | `resource_bookings` |
| `/internal/hub-operations/bulk-upload` | Bulk Upload | Batch ops data | W | InternalAccessGate(ops_admin) | `hub_daily_operations` |
| `/internal/hub-operations/reception` | Reception | Visitors | R/W | InternalAccessGate(all+reception) | `visitor_visitors` |
| `/internal/hub-operations/insights` | Insights v2 | AI insights | R | InternalAccessGate + HubOpsFeatureGate | `hub_ops_insights_daily` |
| `/internal/hub-operations/executive-brief` | Exec Brief | Brief view/gen | R/W | InternalAccessGate + HubOpsFeatureGate | `hub_ops_executive_briefs` |
| `/internal/hub-operations/delivery` | Delivery | Brief distribution | R/W | InternalAccessGate + HubOpsFeatureGate | `hub_ops_brief_artifacts` |
| `/internal/hub-operations/escalations` | Escalations | Alert rules | R/W | InternalAccessGate + HubOpsFeatureGate | `hub_ops_escalation_rules`, `hub_ops_alerts` |
| `/internal/hub-operations/product` | Product Settings | Feature flags | R/W | InternalAccessGate(ops_admin) | `hub_ops_org_features`, `hub_ops_branding_settings` |
| `/internal/hub-operations/intelligence-settings` | Intel Settings | Config | R/W | InternalAccessGate(ops_admin) | — |
| `/internal/crm` | CRM | Leads, deals | R/W | InternalAccessGate(sales+) | `leads`, `deals`, `companies` |
| `/internal/sales` | Sales HQ | Pipeline | R/W | InternalAccessGate(sales_team) | `deals`, `invoices` |
| `/internal/sales/pipeline` | Pipeline | Deal stages | R/W | — (ungated drill) | `deals` |
| `/internal/sales/invoices` | Sales Invoices | Invoicing | R/W | InternalAccessGate(sales_team) | `invoices` |
| `/internal/sales/inventory` | Inventory | Products | R/W | InternalAccessGate(sales_team) | — |
| `/internal/finance` | Finance HQ | Accounting | R/W | InternalAccessGate(finance_team) | `invoices`, `payments` |
| `/internal/finance/expenses` | Expenses | Expense tracking | R/W | InternalAccessGate(finance_team) | — |
| `/internal/finance/payments` | Payments | Payment proc. | R/W | InternalAccessGate(finance_team) | `payments` |
| `/internal/finance/reports` | Fin Reports | Reports | R | InternalAccessGate(finance_team) | — |
| `/internal/finance/budgets` | Budgets | Budget planning | R/W | InternalAccessGate(finance_team) | — |
| `/internal/finance/invoices` | Invoices | Invoice mgmt | R/W | — (ungated drill) | `invoices` |
| `/internal/hr` | HR Overview | People & Culture | R/W | InternalAccessGate(hr_team) | `employees` |
| `/internal/hr/employees` | Employee Dir | Directory | R | InternalAccessGate(hr_team) | `employees` |
| `/internal/hr/leave` | Leave Mgmt | Leave requests | R/W | InternalAccessGate(hr+mgr) | `leave_requests`, `leave_balances` |
| `/internal/hr/leave-policies` | Leave Policies | Policy builder | R/W | InternalAccessGate(hr_team) | `leave_policies` |
| `/internal/hr/leave-balances` | Leave Balances | Balance admin | R/W | InternalAccessGate(hr_team) | `leave_balances` |
| `/internal/hr/leave-approvals` | Leave Approvals | Approval inbox | R/W | InternalAccessGate(hr+mgr) | `leave_requests` |
| `/internal/hr/attendance` | Attendance | Tracking | R/W | InternalAccessGate(hr+mgr) | `attendance_records` |
| `/internal/hr/payroll` | Payroll | Compensation | R/W | InternalAccessGate(hr+fin) | `payroll_records` |
| `/internal/hr/org-chart` | Org Chart | Structure | R | InternalAccessGate(hr+mgr) | `employees` |
| `/internal/hr/analytics` | HR Analytics | Metrics | R | InternalAccessGate(hr_team) | — |
| `/internal/hr/onboarding` | Onboarding | New hire flow | R/W | InternalAccessGate(hr_team) | — |
| `/internal/hr/offboarding` | Offboarding | Exit flow | R/W | InternalAccessGate(hr_team) | — |
| `/internal/recruitment/*` | Recruitment | ATS | R/W | InternalAccessGate(hr+recruiter) | `jobs`, `candidates`, `applications` |
| `/internal/placement` | Placement | Cohort mgmt | R/W | InternalAccessGate(hr+recruiter) | — |
| `/internal/legal` | Legal Ops | Contracts | R/W | InternalAccessGate(legal_team) | — |
| `/internal/executive` | Executive | C-suite view | R | InternalAccessGate(executive_team) | — |
| `/internal/projects` | Projects HQ | Project mgmt | R/W | InternalAccessGate(admin+mgr) | `project_tasks` |
| `/internal/marketing` | Marketing | Campaigns | R/W | InternalAccessGate(marketing_team) | — |
| `/internal/collaboration` | Collaboration | Chat, Docs, Files | R/W | InternalAccessGate(admin+mgr) | `collab_*` tables |
| `/internal/bi` | Business Intel | Analytics | R | InternalAccessGate(admin+mgr) | — |
| `/internal/support` | Customer Support | Tickets | R/W | InternalAccessGate(support_team) | `tickets` |
| `/internal/users` | User Mgmt | Admin user list | R/W | InternalAccessGate(admin) | `profiles`, `user_roles` |
| `/internal/teams` | Team Mgmt | Team structure | R/W | InternalAccessGate(admin) | — |
| `/internal/ai-operations` | AI Ops | AI management | R/W | InternalAccessGate(admin+mgr) | `ai_run_logs` |
| `/internal/workflows` | Workflows | Automation | R/W | InternalAccessGate(admin+mgr) | `approval_workflows` |
| `/internal/monitoring` | System Monitor | Health | R | InternalAccessGate(admin+mgr) | — |
| `/internal/analytics` | Revenue Analytics | Revenue data | R | InternalAccessGate(ops+exec) | — |
| `/internal/workspaces` | Workspace Mgmt | Tenant admin | R/W | InternalAccessGate(admin+mgr) | `workspaces` |
| `/internal/reception/*` | Reception Suite | Visitor mgmt | R/W | InternalAccessGate(reception+) | `visitor_visitors`, `visitor_preregistrations` |
| `/internal/scorecards/*` | Scorecards | Accountability | R/W | InternalAccessGate(broad) | `scorecards`, `scorecard_entries` |
| `/internal/staff-onboarding` | Staff Onboard | Invitations | R/W | InternalAccessGate(hr_team) | — |
| `/internal/feedback-management` | Feedback | Customer feedback | R/W | InternalAccessGate(admin+mgr) | — |
| `/internal/ai-whatsapp-assistant` | WhatsApp AI | AI assistant | R/W | InternalAccessGate(admin+mgr) | — |
| `/internal/insights/:id` | Insight Detail | Drill-down | R | — (ungated drill) | — |

---

## B) `/app/**` Routes (Customer Portal)

| Route | Module | Data Domains | R/W | Guard | SSOT Tables |
|---|---|---|---|---|---|
| `/app/dashboard` | Member Dashboard | Overview | R | AuthGuard(trial) | — |
| `/app/workspace` | Workspace Settings | Org settings | R/W | AuthGuard(trial) | `workspaces`, `profiles` |
| `/app/virtual-office` | Virtual Office | VO services | R/W | AuthGuard(trial) | `virtual_office_*` |
| `/app/billing` | Billing | Payments | R/W | AuthGuard(trial) | `booking_payments`, `invoices` |
| `/app/subscription` | Subscription | Plan mgmt | R/W | AuthGuard(trial) | `subscriptions` |
| `/app/settings` | Settings | Preferences | R/W | AuthGuard(trial) | `profiles` |
| `/app/community` | Community | Social | R/W | AuthGuard(trial) | — |
| `/app/tools/*` | Digital Tools | CRM, HR, etc. | R/W | AuthGuard(trial) | Customer-scoped tables |
| `/app/team` | Team | Org members | R | AuthGuard(trial) | `workspace_members` |
| `/app/projects` | Projects | Customer projects | R/W | AuthGuard(trial) | `project_tasks` |
| `/app/calendar` | Calendar | Scheduling | R/W | AuthGuard(trial) | — |
| `/app/chat` | Chat | Messaging | R/W | AuthGuard(trial) | — |
| `/app/analytics` | Analytics | Usage data | R | AuthGuard(trial) | — |
| `/app/support` | Support | Help desk | R/W | AuthGuard(trial) | `tickets` |
| `/app/coworking/*` | Coworking | Space mgmt | R/W | AuthGuard(trial) | `coworking_*` |
| `/app/learn/*` | LMS Student | Courses | R/W | AuthGuard(trial) | `courses`, `enrollments` |
| `/app/office/*` | Office Portal | Lease mgmt | R/W | AuthGuard(trial) | `office_leases` |
| `/app/credits` | Credits | Credit balance | R/W | AuthGuard(trial) | — |
| `/app/maintenance` | Maintenance | Requests | R/W | AuthGuard(trial) | — |
| `/app/cac-tracker` | CAC Tracker | Registration | R/W | AuthGuard(trial) | — |

---

## C) `/admin/**` Routes (Organization Admin)

| Route | Module | Data Domains | R/W | Guard |
|---|---|---|---|---|
| `/admin/dashboard` | Admin Dashboard | Overview | R | AuthGuard(admin) |
| `/admin/users` | User Mgmt | Users | R/W | AuthGuard(admin) |
| `/admin/services` | Service Mgmt | Services | R/W | AuthGuard(admin) |
| `/admin/billing` | Billing Mgmt | Billing | R/W | AuthGuard(admin) |
| `/admin/billing/virtual-office` | VO Billing | VO billing | R/W | AuthGuard(admin) |
| `/admin/billing/coworking` | Coworking Billing | CW billing | R/W | AuthGuard(admin) |
| `/admin/settings` | System Config | Configuration | R/W | AuthGuard(admin) |
| `/admin/analytics` | Analytics | Metrics | R | AuthGuard(admin) |
| `/admin/workspaces` | Workspace Mgmt | Tenants | R/W | AuthGuard(admin) |
| `/admin/bookings` | Booking Mgmt | Reservations | R/W | AuthGuard(admin) |
| `/admin/office-leases` | Office Leases | Lease admin | R/W | AuthGuard(admin) |
| `/admin/coworking-inventory` | CW Inventory | Inventory | R/W | AuthGuard(admin) |
| `/admin/learn/*` | LMS Admin | Course admin | R/W | AuthGuard(admin) |
| `/admin/ai-intelligence` | AI Center | AI config | R/W | AuthGuard(admin) |
| `/admin/global-expansion` | Global Expansion | Expansion | R/W | AuthGuard(admin) |
| `/admin/backend-operations` | Backend Ops | System ops | R/W | AuthGuard(admin) |
| `/admin/production-readiness` | Prod Readiness | Health check | R | AuthGuard(admin) |

---

## D) `/super-admin/**` Routes (Platform Administration)

| Route | Module | Data Domains | R/W | Guard |
|---|---|---|---|---|
| `/super-admin/dashboard` | SA Dashboard | Platform overview | R | AuthGuard(super_admin) |
| `/super-admin/platform-analytics` | Platform Analytics | Cross-tenant metrics | R | AuthGuard(super_admin) |
| `/super-admin/user-management` | User Mgmt | All users | R/W | AuthGuard(super_admin) |
| `/super-admin/staff-access` | Staff Access | Role mgmt | R/W | AuthGuard(super_admin) |
| `/super-admin/workspaces` | Workspace Mgmt | All tenants | R/W | AuthGuard(super_admin) |
| `/super-admin/security` | Security | Audit & policies | R/W | AuthGuard(super_admin) |
| `/super-admin/multi-tenant` | Multi-Tenant Mgr | Tenant config | R/W | AuthGuard(super_admin) |
| `/super-admin/white-label` | White Label | Branding | R/W | AuthGuard(super_admin) |
| `/super-admin/integrations` | API Integrations | External APIs | R/W | AuthGuard(super_admin) |
| `/super-admin/financial` | Financial | Cross-tenant finance | R | AuthGuard(super_admin) |
| `/super-admin/settings` | Settings | Platform config | R/W | AuthGuard(super_admin) |
| `/super-admin/ai-infrastructure` | AI Infrastructure | Self-healing | R/W | AuthGuard(super_admin) |
