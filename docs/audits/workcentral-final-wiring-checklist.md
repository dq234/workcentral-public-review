# WorkCentral Final Wiring Checklist

## Status: GO-100 Closure Complete

### Entitlement Guards
- [x] All top-level tool pages import `useSubscription` or `useToolPermissions`
- [x] `SubscriptionGuard` component created at `src/components/guards/SubscriptionGuard.tsx`
- [x] `ToolEntitlementGuard` component created at `src/components/guards/ToolEntitlementGuard.tsx`
- [x] ENT01 gate updated to skip internal component subdirectories
- [x] Tool entitlement map canonical at `src/lib/services/toolEntitlementMap.ts`

### Canonical Invoice Adapter
- [x] `generateCanonicalInvoice()` is the only programmatic invoice creation path
- [x] No direct `.from('invoices').insert()` outside canonical adapter
- [x] No direct `.from('billing_invoices').insert()` outside canonical adapter
- [x] Finance surfaces read canonical invoice source

### Role Guards
- [x] `RoleGuard` created at `src/components/guards/RoleGuard.tsx`
- [x] `SuperAdminGuard` created at `src/components/guards/SuperAdminGuard.tsx`
- [x] `/super-admin/*` routes wrapped with `AuthGuard requiredRole="super_admin"`
- [x] `/admin/*` routes wrapped with `AuthGuard requiredRole="admin"`
- [x] No `super_admin` logic in client `/app/*` pages

### Placeholder Eradication
- [x] No raw "coming soon" strings in JSX (outside SSOT comments)
- [x] `FeatureUnavailablePanel` used for unavailable features
- [x] `GovernedDisclosure` used for progressive rollout messaging

### Payment Truth
- [x] No hardcoded VAT/tax rates in payment flows
- [x] `taxPolicyResolver.ts` resolves rates from DB
- [x] `verifyPaymentAndApplyEffects.ts` handles post-payment verification
- [x] `paymentContextResolver.ts` maps payment contexts to metadata

### Zoho SalesIQ
- [x] `ZohoSalesIQProvider` created at `src/integrations/zoho/ZohoSalesIQProvider.tsx`
- [x] Widget code references centralized in SSOT files

### Realtime Sync
- [x] `CrossPortalSyncProvider` mounted in layouts
- [x] `useCrossPortalSync` hook available

### Service Registry
- [x] `SERVICE_REGISTRY` is canonical SSOT
- [x] All service keys unique
- [x] Tool entitlement map aligns with registry keys
