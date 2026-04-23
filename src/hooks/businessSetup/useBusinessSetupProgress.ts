
import { BusinessSetup } from './types';

/**
 * Get the completion status and progress of a business setup
 */
export const getBusinessSetupCompletionStatus = (
  businessSetup: BusinessSetup | null
): { 
  isComplete: boolean; 
  currentStep?: string; 
  progress: number;
} => {
  if (!businessSetup) {
    return { isComplete: false, progress: 0 };
  }
  
  const isComplete = businessSetup.status === 'completed';
  
  // Calculate progress based on current step
  let progress = 0;
  if (businessSetup.current_step) {
    const stepMap: Record<string, number> = {
      'business-info': 25,
      'services': 50,
      'recommendations': 75,
      'complete': 100
    };
    
    progress = stepMap[businessSetup.current_step] || 0;
  }
  
  return {
    isComplete,
    currentStep: businessSetup.current_step,
    progress
  };
};
