// @ts-nocheck
/**
 * Audit Monitoring System for Atomic Visitor Operations
 * Monitors constraint violations, partial states, and operation success rates
 */
import { supabase } from '@/integrations/supabase/client';

interface AuditSummary {
  total_operations: number;
  successful_operations: number;
  failed_operations: number;
  success_rate: number;
  constraint_violations: number;
  checkout_operations: number;
  checkin_operations: number;
  recent_errors: Array<{
    action: string;
    error: string;
    created_at: string;
    metadata: any;
  }>;
}

interface PartialStateIssue {
  visit_id: string;
  visitor_name: string;
  badge_status: 'active' | 'returned' | 'missing';
  visit_status: 'checked_in' | 'checked_out' | 'completed';
  created_at: string;
  issue_type: 'badge_active_visit_out' | 'badge_returned_visit_active' | 'missing_badge';
}

/**
 * Get comprehensive audit summary for atomic operations
 */
export async function getAuditSummary(hours: number = 24): Promise<AuditSummary> {
  const since = new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
  
  try {
    // Get audit log summary
    const { data: auditData, error: auditError } = await supabase
      .from('visit_audit')
      .select('action, metadata, created_at')
      .gte('created_at', since);

    if (auditError) throw auditError;

    const operations = auditData || [];
    
    // Calculate metrics
    const total_operations = operations.length;
    const successful_operations = operations.filter(op => 
      op.action.includes('_atomic') && !op.action.includes('_error')
    ).length;
    const failed_operations = operations.filter(op => 
      op.action.includes('_error')
    ).length;
    const success_rate = total_operations > 0 ? (successful_operations / total_operations) * 100 : 0;
    
    const constraint_violations = operations.filter(op => 
      op.metadata?.error_code === '23505' || op.metadata?.error?.includes('unique')
    ).length;
    
    const checkout_operations = operations.filter(op => 
      op.action.includes('checkout')
    ).length;
    const checkin_operations = operations.filter(op => 
      op.action.includes('checkin')
    ).length;

    // Recent errors (last 10)
    const recent_errors = operations
      .filter(op => op.action.includes('_error'))
      .slice(-10)
      .map(op => ({
        action: op.action,
        error: op.metadata?.error || 'Unknown error',
        created_at: op.created_at,
        metadata: op.metadata
      }));

    return {
      total_operations,
      successful_operations,
      failed_operations,
      success_rate: Math.round(success_rate * 100) / 100,
      constraint_violations,
      checkout_operations,
      checkin_operations,
      recent_errors
    };

  } catch (error) {
    console.error('Error getting audit summary:', error);
    throw error;
  }
}

/**
 * Detect partial state issues where badge and visit status are inconsistent
 */
export async function detectPartialStateIssues(): Promise<PartialStateIssue[]> {
  try {
    const issues: PartialStateIssue[] = [];

    // Check for badges that are active but visits are checked out (reception_visitors)
    const { data: legacyIssues, error: legacyError } = await supabase
      .from('reception_visitors')
      .select(`
        id,
        first_name,
        last_name,
        status,
        check_in_time,
        visitor_badges!inner(id, is_active, badge_number)
      `)
      .eq('status', 'checked_out')
      .eq('visitor_badges.is_active', true);

    if (legacyError) throw legacyError;

    legacyIssues?.forEach(issue => {
      issues.push({
        visit_id: issue.id,
        visitor_name: `${issue.first_name} ${issue.last_name}`,
        badge_status: 'active',
        visit_status: 'checked_out',
        created_at: issue.check_in_time,
        issue_type: 'badge_active_visit_out'
      });
    });

    // Check for visits that are active but badges are returned (reception_visitors)
    const { data: legacyIssues2, error: legacyError2 } = await supabase
      .from('reception_visitors')
      .select(`
        id,
        first_name,
        last_name,
        status,
        check_in_time,
        visitor_badges!inner(id, is_active, badge_number)
      `)
      .eq('status', 'checked_in')
      .eq('visitor_badges.is_active', false);

    if (legacyError2) throw legacyError2;

    legacyIssues2?.forEach(issue => {
      issues.push({
        visit_id: issue.id,
        visitor_name: `${issue.first_name} ${issue.last_name}`,
        badge_status: 'returned',
        visit_status: 'checked_in',
        created_at: issue.check_in_time,
        issue_type: 'badge_returned_visit_active'
      });
    });

    // Check enhanced system issues (visitor_visits)
    const { data: enhancedIssues, error: enhancedError } = await supabase
      .from('visitor_visits')
      .select(`
        id,
        status,
        checked_in_at,
        visitor_profiles!inner(first_name, last_name),
        visitor_badges!inner(id, is_active, badge_number)
      `)
      .eq('status', 'completed')
      .eq('visitor_badges.is_active', true);

    if (enhancedError) throw enhancedError;

    enhancedIssues?.forEach(issue => {
      issues.push({
        visit_id: issue.id,
        visitor_name: `${issue.visitor_profiles.first_name} ${issue.visitor_profiles.last_name}`,
        badge_status: 'active',
        visit_status: 'completed',
        created_at: issue.checked_in_at,
        issue_type: 'badge_active_visit_out'
      });
    });

    return issues;

  } catch (error) {
    console.error('Error detecting partial state issues:', error);
    throw error;
  }
}

/**
 * Monitor constraint violations and send alerts
 */
export async function monitorConstraintViolations(hours: number = 1): Promise<{
  violations: number;
  details: Array<{ timestamp: string; error: string; visitor: string; }>;
}> {
  const since = new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
  
  try {
    const { data: violations, error } = await supabase
      .from('visit_audit')
      .select('created_at, metadata')
      .gte('created_at', since)
      .or('action.eq.checkin_error,action.eq.checkout_error')
      .contains('metadata', { error_code: '23505' });

    if (error) throw error;

    const details = violations?.map(v => ({
      timestamp: v.created_at,
      error: v.metadata?.error || 'Constraint violation',
      visitor: v.metadata?.visitor_name || 'Unknown visitor'
    })) || [];

    return {
      violations: violations?.length || 0,
      details
    };

  } catch (error) {
    console.error('Error monitoring constraint violations:', error);
    throw error;
  }
}

/**
 * Get performance metrics for atomic operations
 */
export async function getPerformanceMetrics(hours: number = 24): Promise<{
  avg_checkin_time: number;
  avg_checkout_time: number;
  peak_hours: Array<{ hour: string; operations: number; }>;
  error_rate_by_hour: Array<{ hour: string; error_rate: number; }>;
}> {
  const since = new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
  
  try {
    // This would require more complex analytics - placeholder implementation
    const { data: operations, error } = await supabase
      .from('visit_audit')
      .select('action, created_at, metadata')
      .gte('created_at', since);

    if (error) throw error;

    // Basic metrics calculation
    const checkinOps = operations?.filter(op => op.action === 'checkin_atomic') || [];
    const checkoutOps = operations?.filter(op => op.action === 'checkout_atomic') || [];
    
    return {
      avg_checkin_time: 0, // Would calculate from metadata timing info
      avg_checkout_time: 0, // Would calculate from metadata timing info  
      peak_hours: [], // Would group by hour and count operations
      error_rate_by_hour: [] // Would calculate error rates by hour
    };

  } catch (error) {
    console.error('Error getting performance metrics:', error);
    throw error;
  }
}

/**
 * Automated cleanup for resolved partial state issues
 */
export async function cleanupPartialStates(): Promise<{ fixed: number; errors: string[]; }> {
  try {
    let fixed = 0;
    const errors: string[] = [];

    // Find and fix badge/visit state mismatches
    const issues = await detectPartialStateIssues();
    
    for (const issue of issues) {
      try {
        if (issue.issue_type === 'badge_active_visit_out') {
          // Visit is checked out but badge is still active - return the badge
          const { error } = await supabase
            .from('visitor_badges')
            .update({ 
              is_active: false, 
              returned_at: new Date().toISOString() 
            })
            .eq('visitor_id', issue.visit_id)
            .eq('is_active', true);
          
          if (error) {
            errors.push(`Failed to return badge for visit ${issue.visit_id}: ${error.message}`);
          } else {
            fixed++;
          }
        }
        
        // Add more cleanup logic as needed
        
      } catch (cleanupError) {
        errors.push(`Cleanup failed for visit ${issue.visit_id}: ${cleanupError}`);
      }
    }

    // Log cleanup actions
    if (fixed > 0 || errors.length > 0) {
      await supabase
        .from('visit_audit')
        .insert({
          action: 'cleanup_partial_states',
          metadata: {
            fixed_count: fixed,
            error_count: errors.length,
            errors: errors.slice(0, 10) // Limit error details
          }
        });
    }

    return { fixed, errors };

  } catch (error) {
    console.error('Error during cleanup:', error);
    throw error;
  }
}

// Export monitoring functions for console use
if (typeof window !== 'undefined') {
  (window as any).auditMonitoring = {
    getAuditSummary,
    detectPartialStateIssues,
    monitorConstraintViolations,
    getPerformanceMetrics,
    cleanupPartialStates
  };
  
  console.log('🔍 Audit monitoring tools available:');
  console.log('  - auditMonitoring.getAuditSummary(24) // Last 24 hours');
  console.log('  - auditMonitoring.detectPartialStateIssues() // Find inconsistencies');
  console.log('  - auditMonitoring.monitorConstraintViolations(1) // Last hour');
  console.log('  - auditMonitoring.cleanupPartialStates() // Auto-fix issues');
}