# WorkCentral UAT — Launch Blocker Register

> **Version**: 1.0 | **Date**: 2026-03-09  
> **Ref**: `docs/audits/workcentral-uat-test-scenarios.md`, `docs/audits/workcentral-module-readiness-matrix.md`  
> **Rule**: Any P0 blocker in OPEN status = launch hold. P1 must be resolved within 7 days post-launch.

---

## Severity Definitions

| Level | Label | Meaning | Launch Impact |
|-------|-------|---------|---------------|
| **P0** | **Blocker** | Security, data loss, or complete feature failure | 🚫 Cannot launch |
| **P1** | **Critical** | Major UX degradation or partial feature failure | ⚠️ Launch with remediation plan |
| **P2** | **Important** | Polish, copy, or minor UX issues | ✅ Launch OK, fix in sprint |
| **P3** | **Nice-to-have** | Enhancement or optimisation | ✅ Backlog |

---

## Pre-Identified Blockers (from Module Readiness Matrix)

| BLK-ID | Severity | Module | UAT Ref | Description | Status | Owner | Target Date |
|--------|----------|--------|---------|-------------|--------|-------|-------------|
| BLK-001 | P0 | Support | UAT-T01 | `helpdesk_tickets` not in Supabase Realtime publication — staff won't see new tickets without refresh | **RESOLVED** | Eng | Pre-launch |
| BLK-002 | P0 | Kiosk | UAT-K03 | Verify zero admin metadata leakage on all kiosk routes (Phase 6 hardening) — requires manual network inspection | **RESOLVED** | QA | Pre-launch |
| BLK-003 | P0 | Auth | UAT-A05 | Role escalation: confirm non-super-admin cannot access `/super-admin/*` routes | OPEN | QA | Pre-launch |
| BLK-004 | P0 | Finance | UAT-F03 | Client invoice view must show ONLY own invoices — RLS validation required | OPEN | QA | Pre-launch |
| BLK-005 | P1 | Finance | UAT-F05 | Hardcoded VAT rate (from P1 audit finding) — needs config-driven value | OPEN | Eng | Launch +7d |
| BLK-006 | P1 | Community | — | Module rated 🟡/❌ across all dimensions — defer from launch or complete | OPEN | Product | Pre-launch decision |
| BLK-007 | P1 | HR / ATS | UAT-H02 | HR tables not in Realtime publication — Kanban moves won't sync cross-tab | **RESOLVED** | Eng | Launch +7d |
| BLK-008 | P1 | Learning | UAT-L01 | Enrollment table not in Realtime — progress won't sync across devices | **RESOLVED** | Eng | Launch +7d |
| BLK-009 | P2 | All | — | Production copy audit — 11/14 modules rated 🟡 for Prod Copy | OPEN | Content | Launch +14d |
| BLK-010 | P2 | All | — | Automated E2E test coverage — 12/14 modules rated 🟡 for QA | OPEN | QA | Launch +30d |
| BLK-011 | P2 | Reception | UAT-K05 | Badge template and notification text need final copy review | OPEN | Content | Launch +7d |
| BLK-012 | P2 | Sales | UAT-S03 | AI insight descriptions need production polish | OPEN | Content | Launch +14d |
| BLK-013 | P3 | AI | UAT-AI01 | AI confidence labels need legal disclaimer review | OPEN | Legal | Launch +30d |

---

## Blocker Resolution Log

_Record resolutions here as blockers are closed._

| BLK-ID | Resolution | Resolved By | Date | Verification |
|--------|-----------|-------------|------|-------------|
| BLK-001 | Added `helpdesk_tickets` to `supabase_realtime` publication via migration | Lovable AI | 2026-03-25 | Query `pg_publication_tables` confirms entry |
| BLK-007 | Added `employees`, `leave_requests`, `applications` to `supabase_realtime` publication | Lovable AI | 2026-03-25 | Migration applied |
| BLK-008 | Added `enrollments` to `supabase_realtime` publication | Lovable AI | 2026-03-25 | Migration applied |
| BLK-002 | Verified zero admin metadata leakage: CI gate PASS, KioskSafetyGate wraps all 6 routes, zero banned imports/queries in kiosk code, masked RPCs confirmed | Lovable AI | 2026-03-26 | `public-kiosk-safety-gate.mjs` PASS + manual code audit |

---

## Launch Gate Checklist

> All items must be TRUE to proceed with launch.

- [ ] **All P0 blockers are RESOLVED** (BLK-001 through BLK-004)
- [ ] **P1 blockers have documented remediation plans** with owners and dates
- [ ] **UAT Pass/Fail Matrix** shows ✅ on all P0-linked scenarios
- [ ] **Supabase Leaked Password Protection** enabled ([Auth Settings](https://supabase.com/dashboard/project/hlfjigpwjrxxjowzealr/auth/providers))
- [ ] **RLS policies verified** on all tables exposed to client portal
- [ ] **Community module** decision made (launch or defer)
- [ ] **Cross-portal realtime** validated on booking, payment, and visitor flows (UAT-RT01–RT03)

---

## Traceability: UAT → Module Matrix → Blocker

| UAT Scenario | Module Matrix Row | Blocker(s) |
|-------------|-------------------|------------|
| UAT-A01–A05 | Auth/RBAC ✅ | BLK-003 |
| UAT-B01–B04 | Workspace Services ✅ | — |
| UAT-F01–F05 | Finance ✅/🟡 | BLK-004, BLK-005 |
| UAT-K01–K06 | Kiosk ✅ | BLK-002 |
| UAT-S01–S04 | CRM/Sales ✅ | BLK-012 |
| UAT-H01–H03 | HR/ATS ✅/🟡 | BLK-007 |
| UAT-T01–T02 | Support ✅/🟡 | BLK-001 |
| UAT-AI01–AI02 | AI ✅ | BLK-013 |
| UAT-W01–W02 | Settings ✅ | — |
| UAT-RT01–RT03 | Realtime ✅ | — |
| UAT-L01–L02 | Learning ✅/🟡 | BLK-008 |
| UAT-G01–G02 | Governance ✅ | — |
