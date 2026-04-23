#!/usr/bin/env node
/**
 * VO E2E Validator — CI-fast repo static gates (v2.0)
 * Exits non-zero on any P0 failure.
 *
 * Gates:
 *   R1 (P0) — No mock email workflows in production paths
 *   R2 (P0) — Required edge functions exist + security guards
 *   R3 (P0) — Portal identity provisioning exists in activation flow
 *   R4 (P0) — Plan change UI is not "coming soon"
 *   R5 (P1) — "Other services" subscription pathways declared
 *   R6 (P0) — Welcome email dedup guard exists
 *   R7 (P0) — Addon webhook idempotency guards exist
 *   R8 (P0) — Internal portal reads canonical VO tables
 */

import { readFileSync, existsSync, readdirSync } from "fs";
import { join } from "path";

const ROOT = process.cwd();
const PASS = "PASS";
const FAIL = "FAIL";
const WARN = "WARN";
const NI = "NOT IMPLEMENTED";

let p0Failures = 0;
let p1Warnings = 0;
const results = [];

function log(gate, level, verdict, evidence) {
  const tag = verdict === PASS ? "✅" : verdict === FAIL ? "❌" : verdict === WARN ? "⚠️" : "ℹ️";
  console.log(`${tag} [${gate}] ${verdict}: ${evidence}`);
  results.push({ gate, level, verdict, evidence });
  if (verdict === FAIL && level === "P0") p0Failures++;
  if ((verdict === FAIL || verdict === WARN || verdict === NI) && level === "P1") p1Warnings++;
}

function fileExists(rel) {
  return existsSync(join(ROOT, rel));
}

function readFile(rel) {
  try {
    return readFileSync(join(ROOT, rel), "utf-8");
  } catch {
    return null;
  }
}

// ─── R1: No mock email workflows in production paths ────────────────────────
function gateR1() {
  const scanDirs = ["supabase/functions"];
  const excludes = ["tests/", "stories/", "mocks/", "__tests__/", ".test.", "_test."];
  const mockPatterns = [
    /console\.(log|info)\s*\(\s*['"`].*email\s*sent/i,
    /\/\/\s*TODO.*send\s*email/i,
    /sendEmail\s*=\s*async.*=>\s*\{?\s*\}/,
  ];

  let found = [];

  function scanDir(dir) {
    if (!existsSync(join(ROOT, dir))) return;
    let entries;
    try {
      entries = readdirSync(join(ROOT, dir), { withFileTypes: true, recursive: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (!entry.isFile()) continue;
      const rel = join(dir, entry.name).replace(/\\/g, "/");
      if (excludes.some((e) => rel.includes(e))) continue;
      if (!rel.endsWith(".ts") && !rel.endsWith(".tsx")) continue;

      const content = readFile(rel);
      if (!content) continue;
      const lines = content.split("\n");
      for (let i = 0; i < lines.length; i++) {
        for (const pat of mockPatterns) {
          if (pat.test(lines[i])) {
            const context = lines.slice(Math.max(0, i - 5), i + 1).join("\n");
            if (
              !context.includes("resend.emails.send") &&
              !context.includes("fetch('https://api.resend.com") &&
              !context.includes('fetch("https://api.resend.com')
            ) {
              found.push(`${rel}:${i + 1}`);
            }
          }
        }
      }
    }
  }

  scanDirs.forEach(scanDir);

  if (found.length === 0) {
    log("R1", "P0", PASS, "No mock email workflows found in production paths");
  } else {
    log("R1", "P0", FAIL, `Mock email patterns in: ${found.join(", ")}`);
  }
}

// ─── R2: Required edge functions exist + security guards ────────────────────
function gateR2() {
  const requiredFunctions = [
    { name: "vo-verify-payment", type: "public" },
    { name: "vo-update-subscription", type: "user" },
    { name: "vo-cancel-subscription", type: "user" },
    { name: "vo-daily-renewals", type: "cron" },
    { name: "vo-purchase-addon", type: "user" },
    { name: "vo-addon-webhook-paystack", type: "webhook" },
    { name: "vo-addon-webhook-flutterwave", type: "webhook" },
  ];

  let allExist = true;
  let securityIssues = [];

  for (const fn of requiredFunctions) {
    const path = `supabase/functions/${fn.name}/index.ts`;
    if (!fileExists(path)) {
      log("R2", "P0", FAIL, `Missing edge function: ${path}`);
      allExist = false;
      continue;
    }

    const content = readFile(path);
    if (!content) continue;

    if (fn.type === "user") {
      const hasAuth =
        content.includes("auth.getUser") ||
        content.includes("auth.getClaims") ||
        content.includes("Authorization");
      if (!hasAuth) {
        securityIssues.push(`${fn.name}: missing JWT validation`);
      }
    }

    if (fn.type === "webhook") {
      const hasSigCheck =
        content.includes("x-paystack-signature") ||
        content.includes("verif-hash") ||
        content.includes("verifySignature") ||
        content.includes("verifyPaystackSignature") ||
        content.includes("createHmac");
      const hasFailClosed =
        content.includes("status: 401") ||
        content.includes("status: 500");
      if (!hasSigCheck) {
        securityIssues.push(`${fn.name}: missing signature verification`);
      }
      if (!hasFailClosed) {
        securityIssues.push(`${fn.name}: missing fail-closed response`);
      }
    }

    if (fn.name.includes("verify") || fn.name.includes("webhook")) {
      const hasIdempotency =
        content.includes("already verified") ||
        content.includes("Already processed") ||
        content.includes("alreadyVerified") ||
        content.includes("idempotent") ||
        content.includes("23505");
      if (!hasIdempotency) {
        securityIssues.push(`${fn.name}: no idempotency guard found`);
      }
    }
  }

  if (allExist && securityIssues.length === 0) {
    log("R2", "P0", PASS, "All required edge functions exist with security guards");
  } else if (!allExist) {
    // Already logged individual FAIL
  } else {
    log("R2", "P0", FAIL, `Security issues: ${securityIssues.join("; ")}`);
  }
}

// ─── R3: Portal identity provisioning in activation flow ────────────────────
function gateR3() {
  const verifyPath = "supabase/functions/vo-verify-payment/index.ts";
  const content = readFile(verifyPath);
  if (!content) {
    log("R3", "P0", FAIL, `Cannot read ${verifyPath}`);
    return;
  }

  const hasProvision = content.includes("provisionPortalIdentity");
  const hasCreateUser =
    content.includes("auth.admin.createUser") ||
    content.includes("auth.admin.generateLink");
  const hasCustomerLink = content.includes("vo_customers") && content.includes("user_id");
  const hasProfileUpsert = content.includes("profiles") && content.includes("upsert");

  if (hasProvision && hasCreateUser && hasCustomerLink && hasProfileUpsert) {
    log("R3", "P0", PASS,
      `Portal identity provisioning complete: provisionPortalIdentity + auth.admin.createUser + vo_customers.user_id + profiles upsert`);
  } else {
    const missing = [];
    if (!hasProvision) missing.push("provisionPortalIdentity call");
    if (!hasCreateUser) missing.push("auth.admin.createUser");
    if (!hasCustomerLink) missing.push("vo_customers.user_id link");
    if (!hasProfileUpsert) missing.push("profiles upsert");
    log("R3", "P0", FAIL, `Missing in ${verifyPath}: ${missing.join(", ")}`);
  }
}

// ─── R4: Plan change UI is not "coming soon" ───────────────────────────────
function gateR4() {
  const tabPath =
    "src/pages/app/services/virtual-office/components/tabs/SubscriptionManagementTab.tsx";
  const content = readFile(tabPath);
  if (!content) {
    log("R4", "P0", FAIL, `Cannot read ${tabPath}`);
    return;
  }

  const hasComingSoon = /coming\s*soon/i.test(content);
  const callsBackend =
    content.includes("vo-update-subscription") ||
    content.includes("vo-change-plan");
  const hasChangePlanUI =
    content.includes("Change Plan") || content.includes("handlePlanChange");

  if (hasComingSoon) {
    log("R4", "P0", FAIL, `"Coming soon" text found in ${tabPath}`);
  } else if (!callsBackend) {
    log("R4", "P0", FAIL, `No backend call for plan change in ${tabPath}`);
  } else if (!hasChangePlanUI) {
    log("R4", "P0", FAIL, `No plan change UI in ${tabPath}`);
  } else {
    log("R4", "P0", PASS,
      `Plan change UI exists, calls vo-update-subscription, no "coming soon"`);
  }
}

// ─── R5: Other services subscription pathways ──────────────────────────────
function gateR5() {
  const poCheckout = fileExists("supabase/functions/po-create-checkout/index.ts");
  const poVerify = fileExists("supabase/functions/po-verify-payment/index.ts");
  const recruitmentProject = fileExists("supabase/functions/create-recruitment-project/index.ts");

  const pathways = [];
  if (poCheckout && poVerify) pathways.push("Private Office (po-create-checkout, po-verify-payment)");
  if (recruitmentProject) pathways.push("Recruitment (create-recruitment-project)");

  const customerPortalPaths = ["src/pages/app/services"];
  const otherServiceUI = [];
  for (const dir of customerPortalPaths) {
    if (existsSync(join(ROOT, dir))) {
      try {
        const entries = readdirSync(join(ROOT, dir), { withFileTypes: true });
        for (const e of entries) {
          if (e.isDirectory() && !e.name.includes("virtual-office")) {
            otherServiceUI.push(`${dir}/${e.name}`);
          }
        }
      } catch {}
    }
  }

  if (pathways.length > 0) {
    log("R5", "P1", PASS,
      `Other service pathways exist: ${pathways.join("; ")}. UI dirs: ${otherServiceUI.join(", ") || "none"}`);
  } else {
    log("R5", "P1", NI,
      "No other service subscription pathways found.");
  }
}

// ─── R6: Welcome email dedup guard ─────────────────────────────────────────
function gateR6() {
  const verifyPath = "supabase/functions/vo-verify-payment/index.ts";
  const sharedEmailPath = "supabase/functions/_shared/email.ts";
  const content = readFile(verifyPath);
  if (!content) {
    log("R6", "P0", FAIL, `Cannot read ${verifyPath}`);
    return;
  }

  // Check both the main file and the shared email utility it imports
  const sharedContent = readFile(sharedEmailPath) || "";
  const combined = content + "\n" + sharedContent;

  const hasDedupCheck =
    content.includes("sendWelcomeEmailIfNotSent") &&
    combined.includes("vo_email_log") &&
    combined.includes("email_type") &&
    combined.includes("welcome");

  if (hasDedupCheck) {
    log("R6", "P0", PASS, "Welcome email dedup guard exists: sendWelcomeEmailIfNotSent delegates to shared email util with vo_email_log check");
  } else {
    log("R6", "P0", FAIL, "No welcome email dedup guard found");
  }
}

// ─── R7: Addon webhook idempotency guards ──────────────────────────────────
function gateR7() {
  const webhooks = [
    "supabase/functions/vo-addon-webhook-paystack/index.ts",
    "supabase/functions/vo-addon-webhook-flutterwave/index.ts",
  ];

  let allPassed = true;
  for (const wh of webhooks) {
    const content = readFile(wh);
    if (!content) {
      log("R7", "P0", FAIL, `Cannot read ${wh}`);
      allPassed = false;
      continue;
    }

    const hasPaymentIdemp = content.includes('payment.status === "successful"') || content.includes("Already processed");
    const hasCreditIdemp = content.includes("23505") || content.includes("already applied");
    const hasInvoiceGuard = content.includes('eq("status", "pending")');

    if (!hasPaymentIdemp || !hasCreditIdemp || !hasInvoiceGuard) {
      const missing = [];
      if (!hasPaymentIdemp) missing.push("payment idempotency");
      if (!hasCreditIdemp) missing.push("credit application idempotency (23505)");
      if (!hasInvoiceGuard) missing.push("invoice status guard (pending→paid only)");
      log("R7", "P0", FAIL, `${wh}: missing ${missing.join(", ")}`);
      allPassed = false;
    }
  }

  if (allPassed) {
    log("R7", "P0", PASS, "Both addon webhooks have idempotency guards: payment status check + credit 23505 + invoice status guard");
  }
}

// ─── R8: Internal portal reads canonical VO tables ─────────────────────────
function gateR8() {
  const dashPath = "src/pages/admin/VOBillingDashboard.tsx";
  const content = readFile(dashPath);
  if (!content) {
    log("R8", "P0", FAIL, `Cannot read ${dashPath}`);
    return;
  }

  const readsCustomers = content.includes("vo_customers");
  const readsSubs = content.includes("vo_subscriptions");
  const readsInvoices = content.includes("vo_invoices");
  const readsPayments = content.includes("vo_payments");

  if (readsCustomers && readsSubs && readsInvoices && readsPayments) {
    log("R8", "P0", PASS, "Internal portal reads canonical VO tables: vo_customers, vo_subscriptions, vo_invoices, vo_payments");
  } else {
    const missing = [];
    if (!readsCustomers) missing.push("vo_customers");
    if (!readsSubs) missing.push("vo_subscriptions");
    if (!readsInvoices) missing.push("vo_invoices");
    if (!readsPayments) missing.push("vo_payments");
    log("R8", "P0", FAIL, `Internal portal missing reads: ${missing.join(", ")}`);
  }

  // Warn about missing secondary data
  const readsEmailLog = content.includes("vo_email_log");
  const readsEntitlements = content.includes("vo_entitlements");
  const readsSubscriptionItems = content.includes("vo_subscription_items");
  const readsCredits = content.includes("virtual_office_booking_credits");

  const missing = [];
  if (!readsEmailLog) missing.push("vo_email_log");
  if (!readsEntitlements) missing.push("vo_entitlements");
  if (!readsSubscriptionItems) missing.push("vo_subscription_items");
  if (!readsCredits) missing.push("virtual_office_booking_credits");

  if (missing.length > 0) {
    log("R8-secondary", "P1", WARN, `Internal portal does not display: ${missing.join(", ")}`);
  }
}

// ─── Run all gates ──────────────────────────────────────────────────────────
console.log("═══ VO E2E Validator — Repo Static Gates (v2.0) ═══\n");

gateR1();
gateR2();
gateR3();
gateR4();
gateR5();
gateR6();
gateR7();
gateR8();

console.log("\n═══ Summary ═══");
console.log(`P0 failures: ${p0Failures}`);
console.log(`P1 warnings: ${p1Warnings}`);

if (p0Failures > 0) {
  console.error(`\n❌ VERDICT: NO-GO — ${p0Failures} P0 gate(s) failed`);
  process.exit(1);
} else if (p1Warnings > 0) {
  console.log(`\n⚠️  VERDICT: CONDITIONAL GO — ${p1Warnings} P1 warning(s)`);
  process.exit(0);
} else {
  console.log("\n✅ VERDICT: GO — All gates passed");
  process.exit(0);
}
