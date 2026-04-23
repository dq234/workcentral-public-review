# WorkCentral UAT — Pass/Fail Matrix

> **Version**: 1.0 | **Date**: 2026-03-09  
> **Ref**: `docs/audits/workcentral-uat-test-scenarios.md`  
> **Instructions**: For each scenario, record result after manual execution. Mark date and tester initials.

---

## Status Key

| Symbol | Meaning |
|--------|---------|
| ✅ | PASS — meets acceptance criteria |
| ❌ | FAIL — does not meet criteria (log in Blocker Register) |
| ⏳ | PENDING — not yet tested |
| 🚫 | BLOCKED — cannot test (dependency missing) |
| ⬜ | N/A — not applicable to current scope |

---

## Authentication & RBAC

| ID | Scenario | Module Ref | Status | Tester | Date | Notes |
|----|----------|------------|--------|--------|------|-------|
| UAT-A01 | Unauth redirect to /auth | Settings | ⏳ | | | |
| UAT-A02 | Trial blocked from internal | RBAC | ⏳ | | | |
| UAT-A03 | Member accesses internal | RBAC | ⏳ | | | |
| UAT-A04 | Super admin all-portal access | Super Admin | ⏳ | | | |
| UAT-A05 | Role escalation prevention | Super Admin | ⏳ | | | |

## Workspace Services & Bookings

| ID | Scenario | Module Ref | Status | Tester | Date | Notes |
|----|----------|------------|--------|--------|------|-------|
| UAT-B01 | Room booking creation | Workspace Services | ⏳ | | | |
| UAT-B02 | Booking cancellation | Workspace Services | ⏳ | | | |
| UAT-B03 | Ops booking visibility | Workspace Services | ⏳ | | | |
| UAT-B04 | Coworking booking flow | Workspace Services | ⏳ | | | |

## Finance & Billing

| ID | Scenario | Module Ref | Status | Tester | Date | Notes |
|----|----------|------------|--------|--------|------|-------|
| UAT-F01 | Canonical invoice ledger | Finance | ⏳ | | | |
| UAT-F02 | Invoice generation from booking | Finance | ⏳ | | | |
| UAT-F03 | Client invoice view (own data only) | Finance | ⏳ | | | |
| UAT-F04 | Payment realtime sync | Finance | ⏳ | | | |
| UAT-F05 | Invoice summary RPC accuracy | Finance | ⏳ | | | |

## Kiosk & Reception

| ID | Scenario | Module Ref | Status | Tester | Date | Notes |
|----|----------|------------|--------|--------|------|-------|
| UAT-K01 | Kiosk 4-lane render | Kiosk | ⏳ | | | |
| UAT-K02 | First-time visitor check-in | Kiosk | ⏳ | | | |
| UAT-K03 | No admin leakage on kiosk | Kiosk | ⏳ | | | |
| UAT-K04 | Returning visitor recognition | Kiosk | ⏳ | | | |
| UAT-K05 | Reception realtime updates | Reception | ⏳ | | | |
| UAT-K06 | Mobile/tablet kiosk layout | Kiosk | ⏳ | | | |

## CRM & Sales

| ID | Scenario | Module Ref | Status | Tester | Date | Notes |
|----|----------|------------|--------|--------|------|-------|
| UAT-S01 | Unified customer manager | CRM | ⏳ | | | |
| UAT-S02 | Sales pipeline board | Sales | ⏳ | | | |
| UAT-S03 | Lead scoring display | Sales | ⏳ | | | |
| UAT-S04 | Sales analytics dashboard | Sales | ⏳ | | | |

## HR / ATS

| ID | Scenario | Module Ref | Status | Tester | Date | Notes |
|----|----------|------------|--------|--------|------|-------|
| UAT-H01 | Employee directory | HR | ⏳ | | | |
| UAT-H02 | Recruitment Kanban | HR / ATS | ⏳ | | | |
| UAT-H03 | Public career page | HR / ATS | ⏳ | | | |

## Support

| ID | Scenario | Module Ref | Status | Tester | Date | Notes |
|----|----------|------------|--------|--------|------|-------|
| UAT-T01 | Ticket creation (client) | Support | ⏳ | | | |
| UAT-T02 | Ticket management (staff) | Support | ⏳ | | | |

## AI & Automation

| ID | Scenario | Module Ref | Status | Tester | Date | Notes |
|----|----------|------------|--------|--------|------|-------|
| UAT-AI01 | AI sales intelligence | AI | ⏳ | | | |
| UAT-AI02 | AI memory scoping | AI | ⏳ | | | |

## Settings & Workspace

| ID | Scenario | Module Ref | Status | Tester | Date | Notes |
|----|----------|------------|--------|--------|------|-------|
| UAT-W01 | Workspace switching | Settings | ⏳ | | | |
| UAT-W02 | Profile update | Settings | ⏳ | | | |

## Cross-Portal Realtime

| ID | Scenario | Module Ref | Status | Tester | Date | Notes |
|----|----------|------------|--------|--------|------|-------|
| UAT-RT01 | Booking → multi-portal sync | Realtime | ⏳ | | | |
| UAT-RT02 | Payment → finance sync | Realtime | ⏳ | | | |
| UAT-RT03 | Visitor → reception sync | Realtime | ⏳ | | | |

## Learning / LMS

| ID | Scenario | Module Ref | Status | Tester | Date | Notes |
|----|----------|------------|--------|--------|------|-------|
| UAT-L01 | Course enrollment | Learning | ⏳ | | | |
| UAT-L02 | Assessment completion | Learning | ⏳ | | | |

## Governance

| ID | Scenario | Module Ref | Status | Tester | Date | Notes |
|----|----------|------------|--------|--------|------|-------|
| UAT-G01 | Approval workflow trigger | Governance | ⏳ | | | |
| UAT-G02 | Audit log integrity | Governance | ⏳ | | | |

---

## Summary (auto-fill after testing)

| Category | Total | ✅ | ❌ | ⏳ | 🚫 | Pass Rate |
|----------|-------|-----|-----|-----|-----|-----------|
| Auth & RBAC | 5 | | | 5 | | — |
| Bookings | 4 | | | 4 | | — |
| Finance | 5 | | | 5 | | — |
| Kiosk & Reception | 6 | | | 6 | | — |
| CRM & Sales | 4 | | | 4 | | — |
| HR / ATS | 3 | | | 3 | | — |
| Support | 2 | | | 2 | | — |
| AI | 2 | | | 2 | | — |
| Settings | 2 | | | 2 | | — |
| Realtime | 3 | | | 3 | | — |
| Learning | 2 | | | 2 | | — |
| Governance | 2 | | | 2 | | — |
| **TOTAL** | **40** | | | **40** | | **—** |

> **Launch gate**: All P0 scenarios must be ✅. See Blocker Register for classification.
