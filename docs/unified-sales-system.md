# Unified Sales & CRM System Documentation

## Overview
The Unified Sales & CRM System consolidates all customer management, sales pipeline, and CRM functionality into a single, cohesive module located at `/src/modules/sales/`.

## Key Components

### Core Components
- **UnifiedSalesHQ** (`/src/modules/sales/pages/UnifiedSalesHQ.tsx`) - Main dashboard and entry point
- **UnifiedCustomerManager** - Centralized customer management
- **UnifiedAnalyticsDashboard** - Comprehensive sales analytics
- **SalesPipelineManager** - Pipeline management and tracking
- **LeadScoringEngine** - Automated lead qualification
- **DealTracker** - Deal progression monitoring

### Data Hooks
- **useUnifiedCustomerData** - Primary hook for customer data management
- **useSalesLeads** - Lead management and qualification
- **useSalesPipeline** - Pipeline operations
- **useSalesAutomation** - Automated workflows

## Migration from Legacy CRM
All legacy CRM components have been consolidated:
- `/src/components/crm/` → Moved to `/src/modules/sales/components/`
- `/src/hooks/crm/` → Merged into `/src/modules/sales/hooks/`
- Duplicate functionality eliminated
- Consistent data structures across all components

## Integration Points

### Internal Portal
Access through `/internal/sales` route in the internal portal.

### Finance Module
Finance components now use unified customer data:
- `ClientManager` uses `useUnifiedCustomerData`
- `InvoiceManager` integrates with unified customer records
- Shared customer database prevents data duplication

### Authentication
All components require proper authentication through `AuthenticationGuard`.

## API Endpoints
- Customer data: Unified through Supabase integration
- Lead management: Centralized lead processing
- Pipeline tracking: Real-time updates via React Query

## Testing
- **UnifiedSystemTest** - Comprehensive integration testing
- **SystemHealthCheck** - Real-time monitoring dashboard
- End-to-end workflow validation

## Performance Optimizations
- React Query for data caching
- Lazy loading of heavy components
- Debounced search and filtering
- Optimistic UI updates

## Security
- Row-level security (RLS) policies
- Role-based access control
- Data validation and sanitization
- Audit logging for sensitive operations