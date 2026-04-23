import { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';

export interface EnhancedFormProgressData<T = any> {
  formData: T;
  currentStep: number;
  lastSaved: string;
  sessionId: string;
  completedSteps: boolean[];
  fieldValidationStatus: Record<string, boolean>;
  estimatedTimeRemaining: number;
}

export interface FieldValidation {
  fieldName: string;
  isValid: boolean;
  errorMessage?: string;
}

export const useEnhancedFormProgress = <T extends object>(
  storageKey: string,
  initialData: T,
  totalSteps: number,
  stepValidator?: (step: number, data: T) => boolean
) => {
  const [formData, setFormData] = useState<T>(initialData);
  const [currentStep, setCurrentStep] = useState(0);
  const [sessionId] = useState(() => crypto.randomUUID());
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [autoSaveEnabled, setAutoSaveEnabled] = useState(true);
  const [completedSteps, setCompletedSteps] = useState<boolean[]>(Array(totalSteps).fill(false));
  const [fieldValidationStatus, setFieldValidationStatus] = useState<Record<string, boolean>>({});
  const [estimatedTimeRemaining, setEstimatedTimeRemaining] = useState(0);
  const [isAutoSaving, setIsAutoSaving] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Load saved progress on mount
  useEffect(() => {
    const savedProgress = localStorage.getItem(storageKey);
    if (savedProgress) {
      try {
        const parsed: EnhancedFormProgressData<T> = JSON.parse(savedProgress);
        setFormData(parsed.formData);
        setCurrentStep(parsed.currentStep);
        setLastSaved(new Date(parsed.lastSaved));
        if (parsed.completedSteps) setCompletedSteps(parsed.completedSteps);
        if (parsed.fieldValidationStatus) setFieldValidationStatus(parsed.fieldValidationStatus);
        if (parsed.estimatedTimeRemaining) setEstimatedTimeRemaining(parsed.estimatedTimeRemaining);
        
        // Show recovery notification
        toast.success('Form progress restored', {
          description: `Continuing from where you left off at step ${parsed.currentStep + 1}`
        });
      } catch (error) {
        console.error('Failed to load saved progress:', error);
        localStorage.removeItem(storageKey);
      }
    }
  }, [storageKey]);

  // Auto-save progress
  const saveProgress = useCallback(async () => {
    if (!autoSaveEnabled) return;

    setIsAutoSaving(true);
    try {
      const progressData: EnhancedFormProgressData<T> = {
        formData,
        currentStep,
        lastSaved: new Date().toISOString(),
        sessionId,
        completedSteps,
        fieldValidationStatus,
        estimatedTimeRemaining
      };

      localStorage.setItem(storageKey, JSON.stringify(progressData));
      setLastSaved(new Date());
      setHasUnsavedChanges(false);
      
      toast.success('Progress saved', { duration: 1000 });
    } catch (error) {
      console.error('Failed to save progress:', error);
      toast.error('Failed to save progress');
    } finally {
      setIsAutoSaving(false);
    }
  }, [formData, currentStep, sessionId, storageKey, autoSaveEnabled, completedSteps, fieldValidationStatus, estimatedTimeRemaining]);

  // Auto-save every 30 seconds
  useEffect(() => {
    if (!hasUnsavedChanges) return;
    
    const autoSaveInterval = setInterval(() => {
      if (hasUnsavedChanges) saveProgress();
    }, 30000);
    
    return () => clearInterval(autoSaveInterval);
  }, [saveProgress, hasUnsavedChanges]);

  // Save on data changes (debounced)
  useEffect(() => {
    setHasUnsavedChanges(true);
    const timeoutId = setTimeout(() => {
      if (autoSaveEnabled) saveProgress();
    }, 2000);
    return () => clearTimeout(timeoutId);
  }, [formData, currentStep, saveProgress, autoSaveEnabled]);

  const updateFormData = useCallback((updates: Partial<T>) => {
    setFormData(prev => ({ ...prev, ...updates }));
    setHasUnsavedChanges(true);
  }, []);

  const validateField = useCallback((fieldName: string, value: any, validationRules?: any): FieldValidation => {
    // Basic validation logic - can be extended
    const isValid = value !== null && value !== undefined && 
                    (typeof value === 'string' ? value.trim() !== '' : true);
    
    setFieldValidationStatus(prev => ({ ...prev, [fieldName]: isValid }));
    
    return {
      fieldName,
      isValid,
      errorMessage: isValid ? undefined : `${fieldName} is required`
    };
  }, []);

  const validateStep = useCallback((step: number): boolean => {
    if (stepValidator) {
      const isValid = stepValidator(step, formData);
      setCompletedSteps(prev => {
        const updated = [...prev];
        updated[step] = isValid;
        return updated;
      });
      return isValid;
    }
    return true;
  }, [stepValidator, formData]);

  const nextStep = useCallback(() => {
    const isCurrentStepValid = validateStep(currentStep);
    if (isCurrentStepValid && currentStep < totalSteps - 1) {
      setCurrentStep(prev => prev + 1);
      updateEstimatedTime();
    } else if (!isCurrentStepValid) {
      toast.error('Please complete all required fields before continuing');
    }
  }, [currentStep, totalSteps, validateStep]);

  const previousStep = useCallback(() => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  }, [currentStep]);

  const goToStep = useCallback((step: number) => {
    if (step >= 0 && step < totalSteps) {
      setCurrentStep(step);
      updateEstimatedTime();
    }
  }, [totalSteps]);

  const updateEstimatedTime = useCallback(() => {
    const avgTimePerStep = 2; // minutes
    const remainingSteps = totalSteps - currentStep - 1;
    setEstimatedTimeRemaining(remainingSteps * avgTimePerStep);
  }, [currentStep, totalSteps]);

  const clearProgress = useCallback(() => {
    localStorage.removeItem(storageKey);
    setFormData(initialData);
    setCurrentStep(0);
    setLastSaved(null);
    setCompletedSteps(Array(totalSteps).fill(false));
    setFieldValidationStatus({});
    setEstimatedTimeRemaining(0);
    setHasUnsavedChanges(false);
  }, [storageKey, initialData, totalSteps]);

  const getCompletionPercentage = useCallback(() => {
    return Math.round(((currentStep + 1) / totalSteps) * 100);
  }, [currentStep, totalSteps]);

  const getFieldCompletionCount = useCallback(() => {
    const validFields = Object.values(fieldValidationStatus).filter(Boolean).length;
    const totalFields = Object.keys(fieldValidationStatus).length;
    return { completed: validFields, total: totalFields };
  }, [fieldValidationStatus]);

  return {
    formData,
    currentStep,
    sessionId,
    lastSaved,
    autoSaveEnabled,
    completedSteps,
    fieldValidationStatus,
    estimatedTimeRemaining,
    isAutoSaving,
    hasUnsavedChanges,
    updateFormData,
    setCurrentStep,
    nextStep,
    previousStep,
    goToStep,
    saveProgress,
    clearProgress,
    setAutoSaveEnabled,
    validateField,
    validateStep,
    getCompletionPercentage,
    getFieldCompletionCount,
    updateEstimatedTime,
    isFirstStep: currentStep === 0,
    isLastStep: currentStep === totalSteps - 1,
    hasProgress: lastSaved !== null
  };
};