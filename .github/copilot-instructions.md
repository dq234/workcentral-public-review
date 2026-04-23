# WorkCentral Platform - AI Agent Guidelines

## Project Overview
WorkCentral is a comprehensive business management platform built with React, TypeScript, Vite, and Supabase. It features multiple role-based portals, visitor management, workspace booking, and business operations modules.

## Architecture Patterns

### Portal-Based Multi-Tenant Architecture
The app uses a sophisticated role-based portal system with **domain-aware routing**:

- **Super Admin Portal** (`/super-admin/*`) - System-wide administration
- **Admin Portal** (`/admin/*`) - Organization administration  
- **Internal Portal** (`/internal/*`) - WorkCentral staff operations
- **App Portal** (`/app/*`) - Customer/client dashboard

**Critical**: WorkCentral staff (emails ending in `workcentral.io`, `workcentral.ng`, `workcentral.info`, `workcentral.space`) automatically route to `/internal` regardless of role, except `sadiq@workcentral.io` who goes to super-admin.

### Key Routing Components
- `RoleBasedPortalRouter` - Main routing orchestrator in `/src/components/routing/`
- `useUnifiedRoleAccess` - Central role management hook in `/src/hooks/`
- `AuthenticationGuard` & `InternalAccessGate` - Route protection components

### Module Structure
Modules are organized by business domain in `/src/modules/`:
- `sales/` - CRM, pipeline management, lead scoring
- `internal/` - Business intelligence, marketing, projects
- `hrm/` - Human resources management
- `finance/` - Financial operations
- Each exports unified components via barrel exports (`index.ts`)

## Development Workflows

### Authentication & Role Management
```typescript
// Always use these hooks together for stable auth state
import { useStableAuth } from '@/hooks/useStableAuth';
import { useUnifiedRoleAccess } from '@/hooks/useUnifiedRoleAccess';

// Check role access patterns
const { canAccessRoute, hasRole, hasAnyRole } = useUnifiedRoleAccess();
if (hasAnyRole(['super_admin', 'admin', 'manager'])) { /* ... */ }
```

### Component Protection Patterns
```typescript
// Use InternalAccessGate for internal portal routes
<InternalAccessGate requiredRoles={['super_admin', 'admin', 'manager']}>
  <SensitiveComponent />
</InternalAccessGate>

// Use AuthenticationGuard for general auth requirements
<AuthenticationGuard requiredRole="admin" requiredRoles={['admin', 'manager']}>
  <ProtectedComponent />
</AuthenticationGuard>
```

## Build & Deploy Commands

```bash
# Development
npm run dev                 # Start dev server on port 8080
npm run build              # Production build
npm run build:dev          # Development build
npm run preview            # Preview production build

# Mobile Development (Capacitor)
npx cap run android        # Run on Android
npx cap run ios            # Run on iOS  
npx cap sync               # Sync web assets to native projects
```

## Database & Supabase Integration

### Type Safety
- Generated types in `/src/integrations/supabase/types.ts` (39K+ lines)
- Use Supabase client from `/src/integrations/supabase/client.ts`
- All database operations should use generated TypeScript types

### Key Tables Pattern
Major entities: `access_sessions`, `person_profiles`, `workspace_locations`, `ab_test_variants`
Always use Row/Insert/Update types from generated schema.

## Critical Conventions

### Import Aliases
```typescript
import { Component } from '@/components/ui/component';  // Always use @ alias
import { useHook } from '@/hooks/useHook';
import { ModuleComponent } from '@/modules/module';
```

### File Organization
- **Components**: Domain-grouped in `/src/components/[domain]/`
- **Pages**: Route-specific in `/src/pages/[portal]/` 
- **Hooks**: Business logic in `/src/hooks/use[Feature].ts`
- **Types**: Shared types in `/src/types/[domain].ts`

### State Management
- **React Query** for server state (`@tanstack/react-query`)
- **Context** for global UI state (`UnifiedNotificationProvider`)
- **Local state** with `useState`/`useReducer` for component state

## Common Pitfalls to Avoid

1. **Route Protection**: Never bypass `RoleBasedPortalRouter` - it handles critical domain-based routing logic
2. **Auth State**: Always check both `authLoading` and `roleLoading` before rendering protected content
3. **Portal Navigation**: Use `defaultPortal` from `useUnifiedRoleAccess` rather than hardcoded paths
4. **Type Safety**: Import proper DB types - don't use `any` for Supabase operations
5. **Mobile**: Test Capacitor features locally with `npx cap run` before deployment

## Integration Points

### External Services
- **Supabase**: Primary database, auth, and real-time subscriptions
- **Cloudflare Pages**: Production deployment with edge functions
- **Capacitor**: Mobile app wrapper with native device access
- **Lovable**: Development platform integration (component tagging in dev mode)

### Key Configuration Files
- `capacitor.config.ts` - Mobile app configuration
- `supabase/config.toml` - Local Supabase setup
- `cloudflare-pages.config.json` - Production deployment
- `wrangler.toml` - Cloudflare Workers configuration

When making changes, always consider the multi-portal architecture and ensure role-based access controls are properly implemented across all new features.