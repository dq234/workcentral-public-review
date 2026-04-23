
import { useState, useCallback } from 'react';
import { createBaseSystemPrompt, createClarificationPrompt } from '@/utils/chat/systemPrompts';
import { supabase } from '@/integrations/supabase/client';

interface RequirementCheck {
  hasLocation: boolean;
  hasBudget: boolean;
  hasCapacity: boolean;
  hasDuration: boolean;
}

export const useEnhancedPrompting = (sessionId: string) => {
  const [requirementState, setRequirementState] = useState<RequirementCheck>({
    hasLocation: false,
    hasBudget: false,
    hasCapacity: false,
    hasDuration: false
  });

  const analyzeRequirements = useCallback((message: string) => {
    const requirements: RequirementCheck = {
      hasLocation: /\b(in|at|near|location|city|area)\b/i.test(message),
      hasBudget: /\b(budget|cost|price|spend|afford)\b/i.test(message),
      hasCapacity: /\b(people|persons|capacity|seats|accommodate)\b/i.test(message),
      hasDuration: /\b(hours|days|weeks|months|period|duration|long)\b/i.test(message)
    };
    
    setRequirementState(requirements);
    return requirements;
  }, []);

  const getMissingRequirements = useCallback((requirements: RequirementCheck) => {
    const missing: string[] = [];
    if (!requirements.hasLocation) missing.push('location');
    if (!requirements.hasBudget) missing.push('budget');
    if (!requirements.hasCapacity) missing.push('capacity');
    if (!requirements.hasDuration) missing.push('duration');
    return missing;
  }, []);

  const generateContextAwarePrompt = useCallback(async () => {
    try {
      // Get user preferences and history - using try/catch for each query to handle each separately
      let preferences = null;
      try {
        // Use profile data as preferences instead of a non-existent table
        const { data: prefsData, error: prefsError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', (await supabase.auth.getUser()).data.user?.id || '')
          .single();
          
        if (!prefsError) {
          preferences = prefsData;
        }
      } catch (error) {
        console.error('Error fetching user preferences:', error);
      }

      let services = [];
      try {
        // Use workspace_module_settings instead of non-existent active_services
        const { data: servicesData, error: servicesError } = await supabase
          .from('workspace_module_settings')
          .select('module_id')
          .eq('enabled', true);
          
        if (!servicesError && servicesData) {
          services = servicesData;
        }
      } catch (error) {
        console.error('Error fetching active services:', error);
      }

      let messageCount = 0;
      try {
        const { count, error: countError } = await supabase
          .from('chat_messages')
          .select('*', { count: 'exact', head: true })
          .eq('session_id', sessionId);
          
        if (!countError) {
          messageCount = count || 0;
        }
      } catch (error) {
        console.error('Error counting messages:', error);
      }

      return createBaseSystemPrompt({
        userPreferences: preferences || {},
        previousInteractions: messageCount,
        activeServices: services?.map(s => s.module_id) || []
      });
    } catch (error) {
      console.error('Error generating context-aware prompt:', error);
      return createBaseSystemPrompt({});
    }
  }, [sessionId]);

  const getClarifyingQuestions = useCallback((message: string) => {
    const requirements = analyzeRequirements(message);
    const missingInfo = getMissingRequirements(requirements);
    
    if (missingInfo.length > 0) {
      return createClarificationPrompt(message, missingInfo);
    }
    return null;
  }, [analyzeRequirements, getMissingRequirements]);

  return {
    analyzeRequirements,
    getMissingRequirements,
    generateContextAwarePrompt,
    getClarifyingQuestions,
    requirementState
  };
};
