# VO Parity Fix Pack v2 — Fast Validator (4 Gates)

**Version:** 2.0  
**Date:** 2026-02-23  
**Scope:** VO Add-on purchase → payment → activation pipeline

---

## Discovery Summary

| Artifact | Table / Function | Key Fields |
|---|---|---|
| Invoice | `vo_invoices` | id, invoice_number, subscription_id, customer_id, invoice_type, status, paid_at, amount_paid, metadata (addon_id) |
| Payment | `vo_payments` | id, invoice_id, customer_id, provider_reference (UNIQUE), payment_provider, status |
| Subscription Item | `vo_subscription_items` | id, subscription_id, item_type, item_id, status, activated_at |
| Credit Bucket | `virtual_office_booking_credits` | id, virtual_office_id (=subscription_id), total_credits, used_credits, available_credits, credit_type |
| Credit Ledger | `vo_credit_applications` | id, invoice_id (UNIQUE), customer_id, subscription_id, addon_id, applied_credits |
| Entitlements | `vo_entitlements` | id, subscription_id, customer_id, entitlement_key, source_type, source_id, is_active |
| Addons | `vo_addons` | id, name, slug, addon_type, price_monthly, metadata (meeting_room_minutes) |
| Credit Check RPC | `check_vo_booking_credits` | Reads virtual_office_booking_credits by virtual_office_id |
| Credit Deduct RPC | `deduct_vo_booking_credits` | Decrements available_credits |

**No `vo_addon_purchases` table exists.** Addon purchases are tracked via `vo_subscription_items` (item_type='addon') + `vo_payments` + `vo_invoices` (invoice_type='addon').

---

## GATE 1 — Canonical idempotency constraints exist

**What to check:**

```sql
-- 1a. vo_payments.provider_reference is UNIQUE (prevents double payment records)
SELECT indexname, indexdef FROM pg_indexes
WHERE tablename = 'vo_payments' AND indexdef LIKE '%provider_reference%';
-- Expected: vo_payments_provider_reference_key (UNIQUE)

-- 1b. vo_credit_applications.invoice_id is UNIQUE (prevents double credit application)
SELECT indexname, indexdef FROM pg_indexes
WHERE tablename = 'vo_credit_applications' AND indexdef LIKE '%invoice%';
-- Expected: vo_credit_applications_invoice_uniq (UNIQUE)

-- 1c. vo_entitlements addon source uniqueness
SELECT indexname, indexdef FROM pg_indexes
WHERE tablename = 'vo_entitlements' AND indexdef LIKE '%addon%';
-- Expected: vo_entitlements_addon_source_uniq (partial UNIQUE WHERE source_type='addon')
```

**PASS** if all three unique constraints exist.  
**FAIL** if any constraint is missing.

---

## GATE 2 — Add-on does NOT activate without confirmed payment

**Steps:**

1. Call `vo-purchase-addon` for any active subscription + addon
2. Query DB:

```sql
-- Invoice must be pending
SELECT id, status, paid_at FROM vo_invoices
WHERE invoice_type = 'addon' ORDER BY created_at DESC LIMIT 1;
-- Expected: status='pending', paid_at=NULL

-- Payment must be pending
SELECT id, status, verified_at FROM vo_payments
WHERE provider_reference LIKE 'VO-ADDON-%' ORDER BY created_at DESC LIMIT 1;
-- Expected: status='pending', verified_at=NULL

-- Subscription item must be pending
SELECT id, status, activated_at FROM vo_subscription_items
WHERE item_type = 'addon' ORDER BY created_at DESC LIMIT 1;
-- Expected: status='pending', activated_at=NULL

-- No credit application must exist for this invoice
SELECT count(*) FROM vo_credit_applications
WHERE invoice_id = '<invoice_id>';
-- Expected: 0

-- No addon entitlement must exist yet
SELECT count(*) FROM vo_entitlements
WHERE source_type = 'addon' AND source_id = '<addon_id>';
-- Expected: 0
```

**PASS** if nothing activates before webhook.  
**FAIL** if any row shows 'active', 'paid', or 'successful' status.

---

## GATE 3 — Valid webhook activates exactly once (idempotency)

**Steps:**

1. Send a valid signed Paystack webhook payload (`charge.success`) for the reference from Gate 2
2. Query DB:

```sql
-- Invoice must be paid
SELECT status, paid_at, amount_paid FROM vo_invoices WHERE id = '<invoice_id>';
-- Expected: status='paid', paid_at IS NOT NULL

-- Payment must be successful
SELECT status, verified_at FROM vo_payments WHERE provider_reference = '<reference>';
-- Expected: status='successful', verified_at IS NOT NULL

-- Subscription item activated
SELECT status, activated_at FROM vo_subscription_items
WHERE item_type = 'addon' AND item_id = '<addon_id>';
-- Expected: status='active', activated_at IS NOT NULL

-- Credits applied (if meeting room addon)
SELECT * FROM vo_credit_applications WHERE invoice_id = '<invoice_id>';
-- Expected: exactly 1 row with applied_credits > 0

-- Credit bucket incremented
SELECT total_credits, available_credits FROM virtual_office_booking_credits
WHERE virtual_office_id = '<subscription_id>';
-- Expected: increased by addon credits
```

3. **Send the same webhook again** (replay attack test)
4. Query DB again:

```sql
-- Still exactly 1 credit application row
SELECT count(*) FROM vo_credit_applications WHERE invoice_id = '<invoice_id>';
-- Expected: 1 (NOT 2)

-- Credit bucket NOT double-incremented
-- (compare with step 2 values — must be identical)
```

**PASS** if activation occurs once and replay is harmless.  
**FAIL** if any double-application detected.

---

## GATE 4 — Invalid webhook does nothing (fail-closed)

**Steps:**

1. Create a new addon purchase (fresh invoice in pending state)
2. Send webhook with **invalid signature** (wrong hash)
3. Expected HTTP response: `401`
4. Query DB:

```sql
-- Invoice still pending
SELECT status FROM vo_invoices WHERE id = '<new_invoice_id>';
-- Expected: 'pending'

-- Payment still pending
SELECT status FROM vo_payments WHERE invoice_id = '<new_invoice_id>';
-- Expected: 'pending'

-- No credit applications
SELECT count(*) FROM vo_credit_applications WHERE invoice_id = '<new_invoice_id>';
-- Expected: 0

-- No entitlements
SELECT count(*) FROM vo_entitlements
WHERE source_type = 'addon' AND source_id = '<addon_id>';
-- Expected: 0
```

**PASS** if no DB mutations occurred.  
**FAIL** if any state changed despite invalid signature.

---

## Verdict

| Gate | Description | Result |
|------|-------------|--------|
| G1 | Idempotency constraints | ☐ |
| G2 | No premature activation | ☐ |
| G3 | Exactly-once activation | ☐ |
| G4 | Fail-closed on bad sig | ☐ |

**All 4 PASS → ✅ GO for VO add-on payments**  
**Any FAIL → ❌ NO-GO**
