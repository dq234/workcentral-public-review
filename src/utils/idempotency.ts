/**
 * Deterministic idempotency key generator for Hub Ops events.
 * 
 * Generates a key from:
 * - hubId (location/coworking space)
 * - eventType
 * - actorId
 * - normalized payload hash
 * - 30-second time bucket (allows legitimate repeat actions later)
 */

const TIME_BUCKET_MS = 30_000; // 30 seconds

/**
 * Normalize a payload for hashing: trim/lowercase strings, sort keys, omit volatile fields.
 */
function normalizePayload(payload: Record<string, unknown>): string {
  const VOLATILE_KEYS = new Set(['event_ts', 'created_at', 'updated_at', 'recorded_by']);
  
  const sorted = Object.keys(payload)
    .filter(k => !VOLATILE_KEYS.has(k))
    .sort()
    .reduce<Record<string, unknown>>((acc, key) => {
      let val = payload[key];
      if (typeof val === 'string') {
        val = val.trim().toLowerCase();
      }
      if (val !== null && val !== undefined) {
        acc[key] = val;
      }
      return acc;
    }, {});

  return JSON.stringify(sorted);
}

/**
 * Simple string hash (djb2 variant) — not cryptographic, but sufficient for idempotency dedup.
 */
function hashString(str: string): string {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) + hash + str.charCodeAt(i)) | 0;
  }
  return Math.abs(hash).toString(36);
}

/**
 * Generate a deterministic idempotency key.
 * Same inputs within the same 30-second window → same key.
 */
export function makeIdempotencyKey(
  hubId: string,
  eventType: string,
  actorId: string,
  payload: Record<string, unknown> = {}
): string {
  const timeBucket = Math.floor(Date.now() / TIME_BUCKET_MS);
  const normalizedPayload = normalizePayload(payload);
  const raw = `${hubId}|${eventType}|${actorId}|${normalizedPayload}|${timeBucket}`;
  return `${eventType}:${hashString(raw)}`;
}
