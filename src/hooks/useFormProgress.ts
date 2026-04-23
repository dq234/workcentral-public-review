import { useState, useEffect, useCallback } from 'react';

export interface FormProgressData<T = any> {
  formData: T;
  currentStep: number;
  lastSaved: string;
  sessionId: string;
}

export const useFormProgress = <T extends object>(
  storageKey: string,
  initialData: T,
  totalSteps: number
) => {
  const [formData, setFormData] = useState<T>(initialData);
  const [currentStep, setCurrentStep] = useState(0);
  const [sessionId] = useState(() => crypto.randomUUID());
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [autoSaveEnabled, setAutoSaveEnabled] = useState(true);

  // Load saved progress on mount
  useEffect(() => {
    const savedProgress = localStorage.getItem(storageKey);
    if (savedProgress) {
      try {
        const parsed: FormProgressData<T> = JSON.parse(savedProgress);
        setFormData(parsed.formData);
        setCurrentStep(parsed.currentStep);
        setLastSaved(new Date(parsed.lastSaved));
      } catch (error) {
        console.error('Failed to load saved progress:', error);
      }
    }
  }, [storageKey]);

  // Auto-save progress
  const saveProgress = useCallback(() => {
    if (!autoSaveEnabled) return;

    const progressData: FormProgressData<T> = {
      formData,
      currentStep,
      lastSaved: new Date().toISOString(),
      sessionId
    };

    localStorage.setItem(storageKey, JSON.stringify(progressData));
    setLastSaved(new Date());
  }, [formData, currentStep, sessionId, storageKey, autoSaveEnabled]);

  // Auto-save every 30 seconds and on data changes
  useEffect(() => {
    const autoSaveInterval = setInterval(saveProgress, 30000);
    return () => clearInterval(autoSaveInterval);
  }, [saveProgress]);

  // Save on data changes (debounced)
  useEffect(() => {
    const timeoutId = setTimeout(saveProgress, 2000);
    return () => clearTimeout(timeoutId);
  }, [formData, currentStep, saveProgress]);

  const updateFormData = useCallback((updates: Partial<T>) => {
    setFormData(prev => ({ ...prev, ...updates }));
  }, []);

  const nextStep = useCallback(() => {
    if (currentStep < totalSteps - 1) {
      setCurrentStep(prev => prev + 1);
    }
  }, [currentStep, totalSteps]);

  const previousStep = useCallback(() => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  }, [currentStep]);

  const goToStep = useCallback((step: number) => {
    if (step >= 0 && step < totalSteps) {
      setCurrentStep(step);
    }
  }, [totalSteps]);

  const clearProgress = useCallback(() => {
    localStorage.removeItem(storageKey);
    setFormData(initialData);
    setCurrentStep(0);
    setLastSaved(null);
  }, [storageKey, initialData]);

  const getCompletionPercentage = useCallback(() => {
    return Math.round(((currentStep + 1) / totalSteps) * 100);
  }, [currentStep, totalSteps]);

  const getEstimatedTimeRemaining = useCallback(() => {
    const avgTimePerStep = 2; // minutes
    const remainingSteps = totalSteps - currentStep - 1;
    return remainingSteps * avgTimePerStep;
  }, [currentStep, totalSteps]);

  return {
    formData,
    currentStep,
    sessionId,
    lastSaved,
    autoSaveEnabled,
    updateFormData,
    setCurrentStep,
    nextStep,
    previousStep,
    goToStep,
    saveProgress,
    clearProgress,
    setAutoSaveEnabled,
    getCompletionPercentage,
    getEstimatedTimeRemaining,
    isFirstStep: currentStep === 0,
    isLastStep: currentStep === totalSteps - 1,
    hasProgress: lastSaved !== null
  };
};