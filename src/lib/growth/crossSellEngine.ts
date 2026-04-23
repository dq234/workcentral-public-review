/**
 * Cross-Sell Engine
 * 
 * Recommends services based on user's current entitlements,
 * usage patterns, and service relationships from the registry.
 * 
 * AI reads entitlement state but does NOT mutate domain truth.
 */

import { getCrossSellCandidates, getActiveServices, type ServiceDefinition } from '@/lib/services/serviceRegistry';

export interface CrossSellRecommendation {
  service: ServiceDefinition;
  reason: string;
  confidence: number; // 0-1
  priority: 'high' | 'medium' | 'low';
}

interface UserEntitlementSnapshot {
  activeServiceKeys: string[];
  recentBookingCategories: string[];
  subscriptionTier?: string;
  totalSpend?: number;
}

/**
 * Generate cross-sell recommendations based on user's current services.
 */
export function generateCrossSellRecommendations(
  snapshot: UserEntitlementSnapshot
): CrossSellRecommendation[] {
  const recommendations: CrossSellRecommendation[] = [];
  const activeKeys = new Set(snapshot.activeServiceKeys);

  // For each active service, check cross-sell candidates
  for (const key of snapshot.activeServiceKeys) {
    const candidates = getCrossSellCandidates(key);
    for (const candidate of candidates) {
      // Skip if user already has this service
      if (activeKeys.has(candidate.key)) continue;

      // Skip if already recommended
      if (recommendations.some(r => r.service.key === candidate.key)) continue;

      const rec = scoreRecommendation(candidate, snapshot, key);
      if (rec.confidence >= 0.3) {
        recommendations.push(rec);
      }
    }
  }

  // If user has no services, recommend top services
  if (snapshot.activeServiceKeys.length === 0) {
    const topServices = getActiveServices()
      .filter(s => s.category === 'workspace')
      .slice(0, 3);
    
    for (const service of topServices) {
      recommendations.push({
        service,
        reason: `Explore ${service.label} to get started with your workspace`,
        confidence: 0.5,
        priority: 'medium',
      });
    }
  }

  // Sort by confidence descending
  return recommendations.sort((a, b) => b.confidence - a.confidence);
}

function scoreRecommendation(
  candidate: ServiceDefinition,
  snapshot: UserEntitlementSnapshot,
  sourceKey: string
): CrossSellRecommendation {
  let confidence = 0.4;
  let reason = '';

  // Higher confidence for workspace services when user books frequently
  if (candidate.category === 'workspace' && snapshot.recentBookingCategories.length > 2) {
    confidence += 0.2;
    reason = `Based on your booking activity, ${candidate.label} could enhance your workspace experience`;
  }
  // Virtual office upsell for active workspace users
  else if (candidate.key === 'virtual-office' && snapshot.activeServiceKeys.length >= 2) {
    confidence += 0.3;
    reason = `Consolidate your workspace services with a ${candidate.label} subscription`;
  }
  // Default
  else {
    reason = `${candidate.label} pairs well with your ${sourceKey.replace(/-/g, ' ')} usage`;
  }

  const priority: 'high' | 'medium' | 'low' =
    confidence >= 0.7 ? 'high' : confidence >= 0.5 ? 'medium' : 'low';

  return { service: candidate, reason, confidence: Math.min(confidence, 1), priority };
}
