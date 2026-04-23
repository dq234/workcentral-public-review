# P0 Hardening Pack — Postfix Evidence
**Generated:** 2026-02-15 (Re-audit)

---

## Evidence A1: Idempotency Helper Source

**File:** `src/utils/idempotency.ts`

```typescript
const TIME_BUCKET_MS = 30_000; // 30 seconds

function normalizePayload(payload: Record<string, unknown>): string {
  const VOLATILE_KEYS = new Set(['event_ts', 'created_at', 'updated_at', 'recorded_by']);
  const sorted = Object.keys(payload)
    .filter(k => !VOLATILE_KEYS.has(k)).sort()
    .reduce<Record<string, unknown>>((acc, key) => {
      let val = payload[key];
      if (typeof val === 'string') val = val.trim().toLowerCase();
      if (val !== null && val !== undefined) acc[key] = val;
      return acc;
    }, {});
  return JSON.stringify(sorted);
}

function hashString(str: string): string {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) + hash + str.charCodeAt(i)) | 0;
  }
  return Math.abs(hash).toString(36);
}

export function makeIdempotencyKey(
  hubId: string, eventType: string, actorId: string,
  payload: Record<string, unknown> = {}
): string {
  const timeBucket = Math.floor(Date.now() / TIME_BUCKET_MS);
  const normalizedPayload = normalizePayload(payload);
  const raw = `${hubId}|${eventType}|${actorId}|${normalizedPayload}|${timeBucket}`;
  return `${eventType}:${hashString(raw)}`;
}
```

**Assessment:** `Date.now()` divided by 30,000 and floored = deterministic 30s bucket, not raw timestamp. ✅

---

## Evidence A2: Hook Integration

**File:** `src/hooks/internal/useHubPowerEvents.ts`

```typescript
import { makeIdempotencyKey } from '@/utils/idempotency';   // line 6

const inflightKeys = useRef(new Set<string>());              // line 92

const generateIdempotencyKey = useCallback((payload) => {    // line 93
  return makeIdempotencyKey(
    payload.coworking_space_id, payload.event_type,
    user?.id || 'unknown',
    { power_source: payload.power_source || 'none',
      reason_code: payload.reason_code || '',
      notes: payload.notes || '' }
  );
}, [user?.id]);

// Guard (line 110-112):
if (inflightKeys.current.has(idempotencyKey)) {
  throw new Error('Duplicate submission detected');
}
inflightKeys.current.add(idempotencyKey);

// Insert with key (line 122):
idempotency_key: idempotencyKey,

// Cleanup (line 130):
setTimeout(() => inflightKeys.current.delete(idempotencyKey), 2000);
```

---

## Evidence A3: DB Unique Index

```sql
SELECT indexname, indexdef FROM pg_indexes WHERE tablename = 'hub_power_events';
```

| indexname | indexdef |
|-----------|---------|
| `hub_power_events_pkey` | `CREATE UNIQUE INDEX ... USING btree (id)` |
| `idx_hub_power_events_idempotency` | `CREATE UNIQUE INDEX ... USING btree (idempotency_key) WHERE (idempotency_key IS NOT NULL)` |
| `idx_hub_power_events_active` | `CREATE INDEX ... (coworking_space_id, event_ts DESC) WHERE (is_deleted = false)` |
| `idx_hub_power_events_space_date` | `CREATE INDEX ... (coworking_space_id, event_date)` |

---

## Evidence B1: Invoice Number Generation

```sql
SELECT generate_invoice_number();
-- Result: WC-INV-2026-001003
```

**Migration:** `supabase/migrations/20260215060449_0cd0aba4-3fe3-48a1-b51a-75dabb695eb0.sql`

```sql
CREATE SEQUENCE IF NOT EXISTS public.invoice_number_seq START WITH 1000;
CREATE OR REPLACE FUNCTION public.generate_invoice_number() RETURNS text ...
```

**Trigger:** `auto_generate_invoice_number()` → BEFORE INSERT ON invoices

**Edge function:** `supabase/functions/payment-webhook/index.ts:210`
```typescript
const invoiceNumber = invoiceNumData || `WC-INV-${new Date().getFullYear()}-FALLBACK`;
```

---

## Evidence B2: Tax Policy Table + RPC

```sql
SELECT * FROM billing_tax_policies;
```

| country_code | vat_rate | effective_from | is_tax_exempt | priority |
|-------------|----------|---------------|--------------|----------|
| NG | 0.075 | 2020-01-01 | false | 0 |

```sql
-- RPC source:
SELECT proname, prosrc FROM pg_proc WHERE proname = 'get_applicable_tax_policy';
```

```sql
RETURN QUERY SELECT btp.vat_rate, btp.is_tax_exempt, btp.id as policy_id
FROM public.billing_tax_policies btp
WHERE btp.effective_from <= p_date
  AND (btp.effective_to IS NULL OR btp.effective_to >= p_date)
  AND (btp.location_id IS NULL OR btp.location_id = p_location_id)
  AND (btp.service_category IS NULL OR btp.service_category = p_service_category)
  AND (btp.country_code = 'NG')
ORDER BY btp.priority DESC, btp.effective_from DESC LIMIT 1;
```

**Edge function wiring:** `payment-webhook/index.ts:213`
```typescript
const { data: taxPolicy } = await supabase.rpc('get_applicable_tax_policy', {
  p_location_id: resource?.location_id || null,
  p_service_category: resource?.service_category || null,
});
const vatRate = taxPolicy?.[0]?.vat_rate ?? 0.075; // safe fallback
```

---

## Evidence C1: Legacy Table References (grep)

```
rg "biz_reservations|biz_rooms|room_bookings|seat_bookings|unified_bookings" src/ --files-with-matches
```

**Active legacy references (14 files, 246 matches):**

| File | Table | Notes |
|------|-------|-------|
| `src/services/workspace/virtualOffice/VirtualOfficeService.ts` | `unified_bookings` | Active INSERT+SELECT |
| `src/services/workspace/booking/seatBookingService.ts` | `seat_bookings` | @deprecated header present |
| `src/services/workspace/booking/roomBookingService.ts` | `room_bookings` | @deprecated header present |
| `src/services/meetingRoomsApi.ts` | `room_bookings` | Active |
| `src/services/workspace/booking/smartBookingService.ts` | `unified_bookings` | Active SELECT |
| `src/components/booking/steps/ServiceSelectionStep.tsx` | `biz_rooms` | Active SELECT |
| `src/components/booking/ResourceBookingWizard.tsx` | `biz_rooms` | Fallback lookup |

**Successfully migrated to SSOT:**
- `src/services/workspace/booking/availabilityService.ts` → `resource_bookings` ✅
- `src/services/workspace/booking/enhancedConflictService.ts` → `resource_bookings` ✅

## Evidence C2: No Automated Drift Guard Script

No `pnpm check:legacy-drift` script found in `package.json`. System map doc exists at `docs/validators/p0-hardening-pack-system-map.md` but is manual-only.
