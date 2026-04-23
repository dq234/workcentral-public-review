import { useRealSubscription } from './useRealSubscription';
import { toolDefinitions, type ToolId, type PlanTier } from '@/config/customerApp';

export const useToolAccess = () => {
  const { subscription, getCurrentPlan } = useRealSubscription();
  
  const getCurrentPlanTier = (): PlanTier => {
    const currentPlan = getCurrentPlan();
    if (!currentPlan) return 'basic';
    
    // Map Supabase plan names to our tier system
    const planName = currentPlan.name?.toLowerCase();
    if (planName?.includes('enterprise') || planName?.includes('professional')) return 'premium';
    if (planName?.includes('starter') || planName?.includes('standard')) return 'standard';
    return 'basic';
  };

  const hasToolAccess = (toolId: ToolId): boolean => {
    const tool = toolDefinitions[toolId];
    if (!tool) return false;

    const userPlanTier = getCurrentPlanTier();
    const planHierarchy: PlanTier[] = ['basic', 'standard', 'premium'];
    
    const userPlanIndex = planHierarchy.indexOf(userPlanTier);
    const requiredPlanIndex = planHierarchy.indexOf(tool.requiredPlan as PlanTier);
    
    return userPlanIndex >= requiredPlanIndex;
  };

  const getToolLimits = (toolId: ToolId) => {
    const tool = toolDefinitions[toolId];
    const userPlanTier = getCurrentPlanTier();
    
    return tool?.limits?.[userPlanTier] || {};
  };

  const checkUsageLimit = (toolId: ToolId, limitType: string, currentUsage: number): boolean => {
    const limits = getToolLimits(toolId);
    const limit = limits[limitType];
    
    if (limit === 'unlimited') return true;
    if (typeof limit === 'number') return currentUsage < limit;
    
    return false;
  };

  return {
    subscription,
    currentPlan: getCurrentPlan(),
    planTier: getCurrentPlanTier(),
    hasToolAccess,
    getToolLimits,
    checkUsageLimit
  };
};