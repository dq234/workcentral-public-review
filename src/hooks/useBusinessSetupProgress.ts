
import { useState, useEffect } from 'react';
import { BusinessFormData, VirtualOfficeData, DigitalToolsData, CompanyRegistrationStatus } from '@/pages/website/types/business-setup';

interface BusinessSetupProgress {
  currentStep: string;
  completedSteps: string[];
  formData: BusinessFormData;
  virtualOfficeData: VirtualOfficeData;
  digitalToolsData: DigitalToolsData;
  registrationStatus: CompanyRegistrationStatus;
  documentStatus: Record<string, boolean>;
}

const STORAGE_KEY = 'business-setup-progress';

export const useBusinessSetupProgress = () => {
  const [progress, setProgress] = useState<BusinessSetupProgress>({
    currentStep: 'registration-check',
    completedSteps: [],
    formData: {
      businessName: '',
      industry: '',
      structure: '',
      description: '',
      country: 'Nigeria'
    },
    virtualOfficeData: {
      plan: '',
      address: '',
      mailHandling: false,
      phoneService: false,
      receptionService: false
    },
    digitalToolsData: {
      email: false,
      website: false,
      crm: false,
      accounting: false,
      marketingTools: false
    },
    registrationStatus: {
      isRegistered: false
    },
    documentStatus: {}
  });

  // Load progress from localStorage on mount
  useEffect(() => {
    const savedProgress = localStorage.getItem(STORAGE_KEY);
    if (savedProgress) {
      try {
        const parsed = JSON.parse(savedProgress);
        setProgress(parsed);
      } catch (error) {
        console.error('Error loading saved progress:', error);
      }
    }
  }, []);

  // Save progress to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  }, [progress]);

  const updateProgress = (updates: Partial<BusinessSetupProgress>) => {
    setProgress(prev => ({ ...prev, ...updates }));
  };

  const markStepCompleted = (stepId: string) => {
    setProgress(prev => ({
      ...prev,
      completedSteps: [...new Set([...prev.completedSteps, stepId])]
    }));
  };

  const clearProgress = () => {
    localStorage.removeItem(STORAGE_KEY);
    setProgress({
      currentStep: 'registration-check',
      completedSteps: [],
      formData: {
        businessName: '',
        industry: '',
        structure: '',
        description: '',
        country: 'Nigeria'
      },
      virtualOfficeData: {
        plan: '',
        address: '',
        mailHandling: false,
        phoneService: false,
        receptionService: false
      },
      digitalToolsData: {
        email: false,
        website: false,
        crm: false,
        accounting: false,
        marketingTools: false
      },
      registrationStatus: {
        isRegistered: false
      },
      documentStatus: {}
    });
  };

  return {
    progress,
    updateProgress,
    markStepCompleted,
    clearProgress
  };
};
