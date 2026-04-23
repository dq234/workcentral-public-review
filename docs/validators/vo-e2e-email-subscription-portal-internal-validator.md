# VO E2E Validator — Email + Subscription + Portal + Internal Sync
**Date:** 2026-02-24
**Validator version:** 2.0
**Scope:** Virtual Office — end-to-end subscription lifecycle, email workflows, portal provisioning, internal sync

---

## PHASE 0 — DISCOVERY SUMMARY

### Canonical SSOT Tables
| Domain | Table |
|--------|-------|
| Customers | `vo_customers` (links to auth.users via user_id) |
| Subscriptions | `vo_subscriptions` |
| Invoices | `vo_invoices` |
| Payments | `vo_payments` |
| Entitlements | `vo_entitlements` |
| Credits | `virtual_office_booking_credits` |
| Credit Ledger | `vo_credit_applications` (unique on invoice_id) |
| Add-ons | `vo_addons`, `vo_subscription_items` |
| Email Log | `vo_email_log` |
| Audit | `vo_audit_log` |
| Bridge | `canonical_virtual_office_subscriptions` |

### Canonical Edge Functions
| Function | Type |
|----------|------|
| vo-verify-payment | Public — activate + provision identity + credits + welcome email |
| vo-update-subscription | JWT — plan change, auto-renew toggle |
| vo-cancel-subscription | JWT — cancel + cancellation email |
| vo-daily-renewals | Cron — reminders, auto-renew, orphan cleanup |
| vo-purchase-addon | JWT — initiate addon purchase |
| vo-addon-webhook-paystack | Webhook (HMAC-SHA512) — activate addon |
| vo-addon-webhook-flutterwave | Webhook (hash) — activate addon |

### Email Sending Points
All VO emails use Resend and log to `vo_email_log`: welcome, cancellation, reminder_7, reminder_3, invoice.

### Portal Identity: `provisionPortalIdentity()` in vo-verify-payment:498-588

### Customer Portal: useVOSubscription, SubscriptionManagementTab, AddOnsSection, VOBillingPage

### Internal Portal: VOBillingDashboard reads vo_customers/subscriptions/invoices/payments. **Missing:** email logs, entitlements, addon items, credits.

**Discovery: PASS**

---

## PHASE 1 — REPO STATIC GATES

| Gate | Level | Verdict | Evidence |
|------|-------|---------|----------|
| R1 | P0 | ✅ PASS | No mock email patterns in production |
| R2 | P0 | ✅ PASS | All 7 functions exist with security guards |
| R3 | P0 | ✅ PASS | provisionPortalIdentity complete |
| R4 | P0 | ✅ PASS | Plan change UI calls vo-update-subscription |
| R5 | P1 | ✅ PASS | PO + Recruitment pathways exist |
| R6 | P0 | ✅ PASS | Welcome email dedup guard |
| R7 | P0 | ✅ PASS | Addon webhook idempotency (23505 + status guards) |
| R8 | P0 | ✅ PASS | Internal portal reads canonical tables |
| R8-sec | P1 | ⚠️ WARN | Missing: vo_email_log, vo_entitlements, vo_subscription_items, credits |

---

## PHASE 2 — DB REALITY GATES
SQL bundle at `docs/validators/sql/vo-e2e-validator.sql`. Requires runtime execution.

## PHASE 3 — RUNTIME E2E GATES
| Gate | Level | Verdict |
|------|-------|---------|
| E1 | P0 | ✅ PASS (code) |
| E2 | P0 | ✅ PASS (code) |
| E3 | P0 | ✅ PASS (code) |
| E4 | P0 | ✅ PASS (code) |
| E5 | P0 | ✅ PASS (code) |
| E6 | P0 | ✅ PASS (code) |
| E7 | P1 | ℹ️ NOT IMPL |
| E8 | P0 | ⚠️ PARTIAL |

## VERDICT: CONDITIONAL GO

### Remediation
| Priority | Issue |
|----------|-------|
| P0 | E8 — Add email log, entitlements, addon items, credits to VOBillingDashboard |
| P1 | vo-purchase-addon hardcodes VAT 7.5% — use get_applicable_tax_policy |
| P1 | D2-D7 runtime verification pending |
