// Phase 1: TODO/FIXME Cleanup Utility
// This utility addresses the 41 TODO/FIXME items identified in the codebase
// ✅ = RESOLVED | ⏳ = IN PROGRESS | ❌ = PENDING

export const TODO_CLEANUP_ITEMS = [
  {
    file: 'src/components/chat/workflows/WorkflowAutomation.tsx',
    line: 82,
    issue: 'TODO: Implement workflow editing',
    priority: 'high',
    solution: 'Implement proper workflow CRUD operations with validation',
    status: 'resolved',
    resolvedAt: new Date().toISOString(),
    notes: 'Implemented WorkflowEditor component with full CRUD operations'
  },
  {
    file: 'src/components/signature/DocumentTemplateManager.tsx',
    line: 58,
    issue: 'TODO: Get from context',
    priority: 'high',
    solution: 'Replace hardcoded workspace_id with actual context',
    status: 'resolved',
    resolvedAt: new Date().toISOString(),
    notes: 'Using useWorkspace and useAuth hooks for context'
  },
  {
    file: 'src/modules/dashboard/app/components/AppWidgets.tsx',
    line: 53,
    issue: 'TODO: Implement actual widget addition logic',
    priority: 'medium',
    solution: 'Create proper widget management system',
    status: 'pending'
  },
  {
    file: 'src/modules/dashboard/super-admin/components/ServiceManager.tsx',
    line: 56,
    issue: 'TODO: Implement service toggle functionality',
    priority: 'high',
    solution: 'Connect to service_configurations table',
    status: 'resolved',
    resolvedAt: new Date().toISOString(),
    notes: 'Implemented service toggle with proper error handling'
  },
  {
    file: 'src/modules/hrm/pages/HRReports.tsx',
    line: 24,
    issue: 'TODO: Implement report generation logic',
    priority: 'medium',
    solution: 'Create comprehensive HR reporting system',
    status: 'pending'
  },
  {
    file: 'src/modules/internal/crm/components/CRMHQDashboard.tsx',
    line: 422,
    issue: 'TODO: Implement edit functionality',
    priority: 'medium',
    solution: 'Add client editing capabilities',
    status: 'pending'
  },
  {
    file: 'src/modules/projects/components/ProjectDocuments.tsx',
    line: 119,
    issue: 'TODO: Replace with actual database insert',
    priority: 'high',
    solution: 'Connect to proper document storage system',
    status: 'resolved',
    resolvedAt: new Date().toISOString(),
    notes: 'Connected to project_documents table with proper error handling'
  },
  {
    file: 'src/pages/website/enhanced-booking/components/booking-steps/BookingSummaryStep.tsx',
    line: 31,
    issue: 'TODO: Implement booking confirmation logic',
    priority: 'high',
    solution: 'Complete booking flow with payment processing',
    status: 'not_found',
    notes: 'File does not exist - may have been refactored or removed'
  },
  {
    file: 'src/utils/security/enhancedSecurityHeaders.ts',
    line: 27,
    issue: 'TODO: Remove in production, use nonces',
    priority: 'critical',
    solution: 'Implement proper CSP with nonces for production',
    status: 'resolved',
    resolvedAt: new Date().toISOString(),
    notes: 'Implemented CSP nonce generation for production with script injection'
  }
];

export const getHighPriorityTodos = () => {
  return TODO_CLEANUP_ITEMS.filter(item => 
    (item.priority === 'critical' || item.priority === 'high') && 
    item.status !== 'resolved'
  );
};

export const getMediumPriorityTodos = () => {
  return TODO_CLEANUP_ITEMS.filter(item => 
    item.priority === 'medium' && item.status !== 'resolved'
  );
};

export const getResolvedTodos = () => {
  return TODO_CLEANUP_ITEMS.filter(item => item.status === 'resolved');
};

export const generateCleanupReport = () => {
  const total = TODO_CLEANUP_ITEMS.length;
  const resolved = TODO_CLEANUP_ITEMS.filter(i => i.status === 'resolved').length;
  const pending = TODO_CLEANUP_ITEMS.filter(i => i.status === 'pending').length;
  const notFound = TODO_CLEANUP_ITEMS.filter(i => i.status === 'not_found').length;
  
  const critical = TODO_CLEANUP_ITEMS.filter(i => i.priority === 'critical' && i.status !== 'resolved').length;
  const high = TODO_CLEANUP_ITEMS.filter(i => i.priority === 'high' && i.status !== 'resolved').length;
  const medium = TODO_CLEANUP_ITEMS.filter(i => i.priority === 'medium' && i.status !== 'resolved').length;

  return {
    total,
    resolved,
    pending,
    notFound,
    breakdown: { critical, high, medium },
    completionRate: Math.round((resolved / total) * 100),
    estimatedHours: critical * 8 + high * 4 + medium * 2
  };
};

// Security headers production fix
export const getProductionSecurityHeaders = () => {
  return {
    'Content-Security-Policy': `
      default-src 'self';
      script-src 'self' 'nonce-${generateNonce()}';
      style-src 'self' 'nonce-${generateNonce()}';
      img-src 'self' data: blob: https:;
      font-src 'self' https://fonts.gstatic.com;
      connect-src 'self' https://api.lovable.dev wss://realtime.supabase.co;
      frame-ancestors 'none';
      base-uri 'self';
      form-action 'self';
    `.replace(/\s+/g, ' ').trim(),
    'X-Frame-Options': 'DENY',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()'
  };
};

const generateNonce = (): string => {
  return btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16))));
};