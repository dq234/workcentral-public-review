
export interface BusinessSetup {
  id: string;
  business_name: string;
  structure: 'startup' | 'small-business' | 'consulting' | 'e-commerce' | 'other';
  industry: 'technology' | 'healthcare' | 'education' | 'finance' | 'retail' | 
            'manufacturing' | 'construction' | 'hospitality' | 'real-estate' | 
            'logistics' | 'professional-services' | 'media' | 'entertainment' | 
            'agriculture' | 'energy' | 'other';
  description?: string;
  status: 'in_progress' | 'completed' | 'pending';
  current_step?: string;
  created_at: string;
  updated_at: string;
  user_id: string;
}

export interface UseBusinessSetupProps {
  skipToast?: boolean;
  onError?: (error: Error) => void;
  autoFetch?: boolean;
}

export interface BusinessSetupHookResult {
  businessSetup: BusinessSetup | null;
  loading: boolean;
  error: Error | null;
  fetchBusinessSetup: () => Promise<BusinessSetup | null>;
  saveBusinessSetup: (setupData: Partial<Omit<BusinessSetup, 'id' | 'created_at' | 'updated_at' | 'user_id'>>) => Promise<BusinessSetup | null>;
  checkBusinessSetupExists: () => Promise<boolean>;
  getCompletionStatus: () => {
    isComplete: boolean;
    currentStep?: string;
    progress: number;
  };
  validateBusinessSetup: (data: Partial<Omit<BusinessSetup, 'id' | 'created_at' | 'updated_at' | 'user_id'>>) => { 
    success: boolean; 
    errors: Record<string, string>; 
  };
}
