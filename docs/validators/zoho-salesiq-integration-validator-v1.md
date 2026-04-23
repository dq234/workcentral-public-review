# Zoho SalesIQ Integration Validator — V1 Specification

**Validator ID:** `LSMP_ZOHO_SALESIQ_VALIDATOR_V1`  
**Version:** 1.0  
**Status:** Active  
**Owner:** Platform Engineering  
**Last Updated:** 2026-03-06  

---

## Purpose

This validator ensures the Zoho SalesIQ integration maintains structural integrity, security boundaries, and operational correctness across the WorkCentral platform. It enforces:

1. **Configuration SSOT** — all SalesIQ settings flow from `src/config/engagement.ts`
2. **Widget code hygiene** — no proliferation of hardcoded widget codes
3. **Path exclusion safety** — SalesIQ never loads on internal/authenticated routes
4. **Proactive preload integrity** — silent tracking activates on public pages
5. **Fallback resilience** — WhatsApp fallback triggers when SalesIQ fails
6. **Type safety** — `$zoho` global properly typed

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│  src/config/engagement.ts (SSOT)                            │
│  ├── salesiq.enabled, salesiq.widgetCode                    │
│  ├── whatsapp.phoneNumber, whatsapp.prefillTemplate         │
│  ├── ENGAGEMENT_EXCLUDED_PATHS                              │
│  └── shouldShowEngagement(pathname)                         │
├─────────────────────────────────────────────────────────────┤
│  src/hooks/useSalesIQ.ts (Core Hook)                        │
│  ├── loadSalesIQ()       → lazy script injection            │
│  ├── preloadSalesIQ()    → silent tracking preload          │
│  ├── openChat()          → show chat + WhatsApp fallback    │
│  ├── hideChat()          → hide chat window                 │
│  └── setVisitorInfo()    → visitor context enrichment       │
├─────────────────────────────────────────────────────────────┤
│  src/components/engagement/PublicEngagementLauncher.tsx      │
│  ├── Auto-preloads after 5s on public pages                 │
│  ├── Renders custom launcher (Live Chat + WhatsApp)         │
│  └── Uses shouldShowEngagement() for path filtering         │
├─────────────────────────────────────────────────────────────┤
│  src/components/layout/RootLayoutWrapper.tsx                 │
│  └── CSS: hides Zoho default float button [zsiq_float]      │
├─────────────────────────────────────────────────────────────┤
│  src/types/global.d.ts                                      │
│  └── Window.$zoho type definitions                          │
└─────────────────────────────────────────────────────────────┘
```

---

## CI Gate Definitions (S0–S10)

### S0 — SSOT Configuration File

| Property | Value |
|----------|-------|
| **Rule** | `src/config/engagement.ts` must exist and contain: `salesiq`, `widgetCode`, `whatsapp`, `phoneNumber`, `ENGAGEMENT_EXCLUDED_PATHS`, `shouldShowEngagement` |
| **Severity** | P0 — Fail-closed |
| **Rationale** | All engagement behavior derives from this single config. Missing keys = undefined behavior. |

### S1 — Core File Inventory

| Property | Value |
|----------|-------|
| **Rule** | All core files must exist: `useSalesIQ.ts`, `PublicEngagementLauncher.tsx`, `RootLayoutWrapper.tsx`, `global.d.ts` |
| **Severity** | P0 — Fail-closed |
| **Rationale** | Missing any file breaks the integration chain. |

### S2 — Widget Code Consistency

| Property | Value |
|----------|-------|
| **Rule** | At most 2 distinct `siq[hex40+]` codes across `src/**` (SSOT config + legacy tolerated) |
| **Severity** | P0 — Fail-closed if >2 |
| **Rationale** | Multiple widget codes = tracking split across different Zoho projects. |

### S3 — No Hardcoded Widget Codes Outside SSOT

| Property | Value |
|----------|-------|
| **Rule** | Widget code literals only in: `engagement.ts`, `useZohoSalesIQ.ts`, `ZohoSalesIQ.tsx`, `ZohoSalesIQConfig.tsx` |
| **Severity** | P1 — Warning (future: P0) |
| **Rationale** | Hardcoded codes bypass env-var override capability. |

### S4 — useSalesIQ Hook Completeness

| Property | Value |
|----------|-------|
| **Rule** | `useSalesIQ.ts` must export: `loadSalesIQ`, `preloadSalesIQ`, `openChat`, `hideChat`, `setVisitorInfo`, `isEnabled` |
| **Severity** | P0 — Fail-closed |
| **Rationale** | Missing exports break launcher, preload, or visitor intelligence. |

### S5 — Proactive Preload Wiring

| Property | Value |
|----------|-------|
| **Rule** | `PublicEngagementLauncher.tsx` must reference: `preloadSalesIQ`, `useSalesIQ`, `setTimeout` |
| **Severity** | P0 — Fail-closed |
| **Rationale** | Without proactive preload, visitors are invisible to Zoho dashboard. |

### S6 — Float Button CSS Suppression

| Property | Value |
|----------|-------|
| **Rule** | `RootLayoutWrapper.tsx` must contain `zsiq_float` and `display: none` |
| **Severity** | P0 — Fail-closed |
| **Rationale** | Zoho's default button overlaps the custom launcher, causing UI conflict. |

### S7 — WhatsApp Fallback

| Property | Value |
|----------|-------|
| **Rule** | `useSalesIQ.ts` must reference `wa.me` or `whatsapp` |
| **Severity** | P0 — Fail-closed |
| **Rationale** | If SalesIQ fails to load, users must have a communication path. |

### S8 — Type Definitions

| Property | Value |
|----------|-------|
| **Rule** | `global.d.ts` must define: `$zoho`, `ZohoSalesIQ`, `floatwindow`, `visitor`, `email`, `name` |
| **Severity** | P1 — Warning |
| **Rationale** | Missing types cause unsafe `any` casts and potential runtime errors. |

### S9 — Path Exclusions

| Property | Value |
|----------|-------|
| **Rule** | `ENGAGEMENT_EXCLUDED_PATHS` must include: `/dashboard`, `/admin`, `/settings`, `/auth`, `/app` |
| **Severity** | P0 — Fail-closed |
| **Rationale** | SalesIQ on internal routes leaks authenticated user data to Zoho visitor tracking. |

### S10 — Script Injection Centralization

| Property | Value |
|----------|-------|
| **Rule** | Zoho script URLs (`salesiq.zohopublic.com`, `salesiq.zoho.com`, `widget.salesiq`) only in: `useSalesIQ.ts`, `ZohoSalesIQ.tsx` |
| **Severity** | P0 — Fail-closed |
| **Rationale** | Multiple injection points cause duplicate script loading and widget conflicts. |

---

## Runtime Validation Checks (C1–C10)

| Check | Description | Severity |
|-------|-------------|----------|
| C1 | Master engagement toggle enabled | Warn |
| C2 | SalesIQ toggle enabled | Warn |
| C3 | Widget code matches `siq[hex40+]` format | Fail |
| C4 | Widget code non-empty | Fail |
| C5 | WhatsApp phone matches `\d{10,15}` | Warn |
| C6 | Critical internal paths excluded | Fail |
| C7 | Current page engagement status logged | Info |
| C8 | Browser environment detected | Warn |
| C9 | No duplicate Zoho script injection | Warn |
| C10 | PageSense configuration (optional) | Info |

---

## Acceptance Criteria Checklist

### Pre-Deployment

- [ ] `node scripts/ci/zoho-salesiq-integration-gate.mjs` exits 0
- [ ] All S0–S10 gates PASS
- [ ] Widget code in `engagement.ts` matches Zoho dashboard project
- [ ] `ENGAGEMENT_EXCLUDED_PATHS` covers all authenticated routes

### Runtime Verification

- [ ] `runSalesIQValidation()` returns `isValid: true`
- [ ] SalesIQ script loads silently after 5s on landing page
- [ ] Zoho dashboard shows real-time visitor on public pages
- [ ] "Live Chat" button opens Zoho chat window
- [ ] WhatsApp fallback triggers when SalesIQ fails (disable network to test)
- [ ] Zoho default float button NOT visible (CSS suppression active)
- [ ] No SalesIQ activity on `/dashboard`, `/admin`, `/app` routes

### Behavioral Tests

- [ ] UTM parameters (`utm_source`, `utm_campaign`, `utm_medium`) passed to Zoho visitor info
- [ ] Referrer captured in visitor context
- [ ] Page path captured in visitor context
- [ ] Proactive triggers configurable in Zoho admin panel
- [ ] Visitor session history tracked across page navigations

---

## Files In Scope

| File | Role | Gate |
|------|------|------|
| `src/config/engagement.ts` | SSOT config | S0, S9 |
| `src/hooks/useSalesIQ.ts` | Core hook | S1, S4, S7, S10 |
| `src/components/engagement/PublicEngagementLauncher.tsx` | Auto-preload + UI | S1, S5 |
| `src/components/layout/RootLayoutWrapper.tsx` | CSS suppression | S1, S6 |
| `src/types/global.d.ts` | Type definitions | S1, S8 |
| `src/hooks/useZohoSalesIQ.ts` | Legacy hook (tolerated) | S3 |
| `src/components/chat/ZohoSalesIQ.tsx` | Legacy component (tolerated) | S3, S10 |
| `src/components/chat/ZohoSalesIQConfig.tsx` | Legacy config (tolerated) | S3 |
| `src/lib/validators/salesiqConfigValidator.ts` | Runtime validator | — |
| `scripts/ci/zoho-salesiq-integration-gate.mjs` | CI gate script | S0–S10 |

---

## CI Workflow Integration

Add to `.github/workflows/ux-prompt-spine-gate.yml`:

```yaml
- name: Zoho SalesIQ Integration Gate (fail-closed)
  run: node scripts/ci/zoho-salesiq-integration-gate.mjs
```

Or create a dedicated workflow:

```yaml
name: Zoho SalesIQ Integration Gate
on:
  pull_request:
    paths: ['src/config/engagement.ts', 'src/hooks/useSalesIQ.ts', 'src/components/engagement/**']
jobs:
  salesiq-gate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20' }
      - run: npm ci
      - run: node scripts/ci/zoho-salesiq-integration-gate.mjs
      - uses: actions/upload-artifact@v4
        if: always()
        with:
          name: salesiq-gate-report
          path: artifacts/zoho_salesiq_gate_report.json
```
