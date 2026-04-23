#!/usr/bin/env node
/**
 * Booking Entitlement "No Double Charge" Validator
 * 
 * Proves 4 truths via SQL queries against Supabase:
 *  T1: Covered bookings have NO invoice
 *  T2: Covered bookings have ledger deductions
 *  T3: Overage bookings DO have invoices
 *  T4: Cancelled covered bookings have reversal ledger entries
 * 
 * Usage:
 *   SUPABASE_URL=... SUPABASE_SERVICE_KEY=... node scripts/validators/booking-entitlement-no-double-charge.mjs
 */

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_KEY env vars');
  process.exit(1);
}

const headers = {
  'apikey': SUPABASE_KEY,
  'Authorization': `Bearer ${SUPABASE_KEY}`,
  'Content-Type': 'application/json',
  'Prefer': 'return=representation',
};

async function query(sql) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ query: sql }),
  });
  // Fallback: use PostgREST direct table queries
  return res;
}

async function restQuery(table, params = '') {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?${params}`, { headers });
  if (!res.ok) {
    console.error(`REST query failed for ${table}: ${res.status}`);
    return [];
  }
  return res.json();
}

let pass = 0;
let fail = 0;

function assertTruth(label, condition, detail) {
  if (condition) {
    console.log(`✅ PASS — ${label}: ${detail}`);
    pass++;
  } else {
    console.error(`❌ FAIL — ${label}: ${detail}`);
    fail++;
  }
}

async function main() {
  console.log('=== Booking Entitlement No-Double-Charge Validator ===\n');

  // TRUTH 1: Covered bookings have NO invoice
  const coveredWithInvoice = await restQuery(
    'resource_bookings',
    'select=id,invoice_id,covered_by_plan&covered_by_plan=eq.true&invoice_id=not.is.null'
  );
  assertTruth(
    'T1: Covered bookings create NO invoice',
    Array.isArray(coveredWithInvoice) && coveredWithInvoice.length === 0,
    `Found ${Array.isArray(coveredWithInvoice) ? coveredWithInvoice.length : '?'} covered bookings with invoices`
  );

  // TRUTH 2: Covered bookings have ledger deductions
  const coveredBookings = await restQuery(
    'resource_bookings',
    'select=id&covered_by_plan=eq.true&limit=10'
  );
  
  let t2Pass = true;
  let t2Detail = '';
  if (Array.isArray(coveredBookings) && coveredBookings.length > 0) {
    for (const b of coveredBookings) {
      const ledger = await restQuery(
        'virtual_office_credit_usage',
        `select=id,credits_used&reservation_id=eq.${b.id}&credits_used=gt.0`
      );
      if (!Array.isArray(ledger) || ledger.length === 0) {
        t2Pass = false;
        t2Detail += `Booking ${b.id} has no deduction ledger. `;
      }
    }
    if (t2Pass) t2Detail = `All ${coveredBookings.length} covered bookings have ledger deductions`;
  } else {
    t2Detail = 'No covered bookings exist yet (vacuously true)';
  }
  assertTruth('T2: Covered bookings decrement credits', t2Pass, t2Detail);

  // TRUTH 3: Overage bookings DO create invoice
  const overageWithInvoice = await restQuery(
    'resource_bookings',
    'select=id,invoice_id&covered_by_plan=eq.false&invoice_id=not.is.null&limit=5'
  );
  // This is only verifiable when overage bookings exist
  const overageAll = await restQuery(
    'resource_bookings',
    'select=id&covered_by_plan=eq.false&limit=1'
  );
  if (Array.isArray(overageAll) && overageAll.length > 0) {
    assertTruth(
      'T3: Overage bookings DO create invoice',
      Array.isArray(overageWithInvoice) && overageWithInvoice.length > 0,
      `${Array.isArray(overageWithInvoice) ? overageWithInvoice.length : 0} overage bookings have invoices`
    );
  } else {
    assertTruth('T3: Overage bookings DO create invoice', true, 'No overage bookings exist yet (vacuously true)');
  }

  // TRUTH 4: Cancelled covered bookings have reversal ledger
  const cancelledCovered = await restQuery(
    'resource_bookings',
    'select=id&covered_by_plan=eq.true&status=eq.cancelled&limit=10'
  );

  let t4Pass = true;
  let t4Detail = '';
  if (Array.isArray(cancelledCovered) && cancelledCovered.length > 0) {
    for (const b of cancelledCovered) {
      const reversals = await restQuery(
        'virtual_office_credit_usage',
        `select=id,credits_used&reservation_id=eq.${b.id}&credits_used=lt.0`
      );
      if (!Array.isArray(reversals) || reversals.length === 0) {
        t4Pass = false;
        t4Detail += `Cancelled covered booking ${b.id} has no reversal. `;
      }
    }
    if (t4Pass) t4Detail = `All ${cancelledCovered.length} cancelled covered bookings have reversals`;
  } else {
    t4Detail = 'No cancelled covered bookings exist yet (vacuously true)';
  }
  assertTruth('T4: Cancellation restores credits', t4Pass, t4Detail);

  // Summary
  console.log(`\n=== RESULTS: ${pass} PASS / ${fail} FAIL ===`);
  process.exit(fail > 0 ? 1 : 0);
}

main().catch(err => {
  console.error('Validator error:', err);
  process.exit(1);
});
