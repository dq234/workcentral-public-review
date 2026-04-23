/**
 * AI Entitlement Context Helper
 * 
 * Exposes service entitlement data for AI recommendations and cross-sell.
 * Addresses Gap #6: AI layer has no entitlement awareness.
 */

import React from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { UnifiedServiceEntitlement, ServiceType } from '@/types/serviceEntitlements';

export interface AIEntitlementContext {
  userId: string;
  activeServices: ServiceType[];
  missingServices: ServiceType[];
  expiringServices: Array<{ type: ServiceType; expiresAt: string }>;
  crossSellOpportunities: CrossSellOpportunity[];
  totalActiveValue: number;
  customerSegment: 'new' | 'basic' | 'growth' | 'enterprise';
}

export interface CrossSellOpportunity {
  fromService: ServiceType;
  toService: ServiceType;
  reason: string;
  priority: 'high' | 'medium' | 'low';
}

const ALL_SERVICE_TYPES: ServiceType[] = [
  'virtual_office',
  'private_office',
  'coworking',
  'resource_booking',
];

const CROSS_SELL_RULES: Array<{
  hasService: ServiceType;
  suggestService: ServiceType;
  reason: string;
  priority: 'high' | 'medium' | 'low';
}> = [
  {
    hasService: 'virtual_office',
    suggestService: 'coworking',
    reason: 'VO customers often need occasional desk access',
    priority: 'high',
  },
  {
    hasService: 'virtual_office',
    suggestService: 'resource_booking',
    reason: 'Meeting rooms for client presentations',
    priority: 'medium',
  },
  {
    hasService: 'coworking',
    suggestService: 'private_office',
    reason: 'Heavy coworking users may need dedicated space',
    priority: 'medium',
  },
  {
    hasService: 'coworking',
    suggestService: 'virtual_office',
    reason: 'Business address for professional image',
    priority: 'low',
  },
  {
    hasService: 'resource_booking',
    suggestService: 'coworking',
    reason: 'Frequent bookers may benefit from membership',
    priority: 'medium',
  },
  {
    hasService: 'private_office',
    suggestService: 'resource_booking',
    reason: 'Additional meeting rooms for team growth',
    priority: 'low',
  },
];

/**
 * Fetch entitlement context for AI processing.
 * Use this in AI prompts, recommendation engines, or cross-sell triggers.
 */
export async function getAIEntitlementContext(userId: string): Promise<AIEntitlementContext | null> {
  try {
    const { data, error } = await supabase
      .from('v_unified_service_entitlements' as any)
      .select('*')
      .eq('user_id', userId);

    if (error) {
      console.error('[AI Entitlement Context] Query error:', error);
      return null;
    }

    const entitlements = (data || []) as unknown as UnifiedServiceEntitlement[];
    const now = new Date();
    const soon = new Date();
    soon.setDate(soon.getDate() + 30);

    // Active services (normalized - merge private_office variants)
    const activeEntitlements = entitlements.filter(
      e => e.status === 'active' || e.status === 'confirmed'
    );
    
    const activeServicesRaw = [...new Set(activeEntitlements.map(e => e.service_type))];
    const activeServices = activeServicesRaw.map(s => 
      s === 'private_office_canonical' ? 'private_office' : s
    ) as ServiceType[];
    const activeServicesSet = new Set(activeServices);

    // Missing services
    const missingServices = ALL_SERVICE_TYPES.filter(s => !activeServicesSet.has(s));

    // Expiring soon
    const expiringServices = activeEntitlements
      .filter(e => {
        if (!e.period_end) return false;
        const end = new Date(e.period_end);
        return end > now && end <= soon;
      })
      .map(e => ({
        type: (e.service_type === 'private_office_canonical' ? 'private_office' : e.service_type) as ServiceType,
        expiresAt: e.period_end!,
      }));

    // Cross-sell opportunities
    const crossSellOpportunities: CrossSellOpportunity[] = [];
    for (const rule of CROSS_SELL_RULES) {
      if (activeServicesSet.has(rule.hasService) && !activeServicesSet.has(rule.suggestService)) {
        crossSellOpportunities.push({
          fromService: rule.hasService,
          toService: rule.suggestService,
          reason: rule.reason,
          priority: rule.priority,
        });
      }
    }

    // Sort by priority
    crossSellOpportunities.sort((a, b) => {
      const order = { high: 0, medium: 1, low: 2 };
      return order[a.priority] - order[b.priority];
    });

    // Estimate total value (sum of monthly amounts where available)
    const totalActiveValue = activeEntitlements.reduce((sum, e) => {
      const monthly = e.details?.monthly_amount || e.details?.rent_amount || 0;
      return sum + Number(monthly);
    }, 0);

    // Customer segment
    let customerSegment: AIEntitlementContext['customerSegment'] = 'new';
    if (activeServices.length === 0) {
      customerSegment = 'new';
    } else if (activeServices.length === 1) {
      customerSegment = 'basic';
    } else if (activeServices.length <= 3) {
      customerSegment = 'growth';
    } else {
      customerSegment = 'enterprise';
    }

    return {
      userId,
      activeServices,
      missingServices,
      expiringServices,
      crossSellOpportunities,
      totalActiveValue,
      customerSegment,
    };
  } catch (err) {
    console.error('[AI Entitlement Context] Error:', err);
    return null;
  }
}

/**
 * Generate a prompt snippet for AI models with entitlement context.
 */
export function formatEntitlementContextForPrompt(context: AIEntitlementContext): string {
  const lines: string[] = [
    `Customer Segment: ${context.customerSegment}`,
    `Active Services: ${context.activeServices.length > 0 ? context.activeServices.join(', ') : 'None'}`,
  ];

  if (context.expiringServices.length > 0) {
    lines.push(`Services Expiring Soon: ${context.expiringServices.map(s => s.type).join(', ')}`);
  }

  if (context.crossSellOpportunities.length > 0) {
    const topOps = context.crossSellOpportunities.slice(0, 3);
    lines.push(`Cross-sell Opportunities:`);
    topOps.forEach(op => {
      lines.push(`  - Suggest ${op.toService} (${op.reason}) [${op.priority} priority]`);
    });
  }

  if (context.totalActiveValue > 0) {
    lines.push(`Estimated Monthly Value: ₦${context.totalActiveValue.toLocaleString()}`);
  }

  return lines.join('\n');
}

/**
 * React hook wrapper for AI entitlement context.
 */
export function useAIEntitlementContext(userId: string | undefined) {
  const [context, setContext] = React.useState<AIEntitlementContext | null>(null);
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    if (!userId) {
      setContext(null);
      return;
    }

    setLoading(true);
    getAIEntitlementContext(userId)
      .then(setContext)
      .finally(() => setLoading(false));
  }, [userId]);

  return { context, loading };
}
