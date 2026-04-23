
import React, { createContext, useContext, useEffect } from 'react';
import { abTestingManager, ABTest } from '@/utils/ab-testing/abTestingManager';

interface ABTestContextType {
  getVariant: (testId: string) => string | null;
  getConfig: (testId: string, variantId: string) => Record<string, any>;
  trackConversion: (testId: string, metricValue?: number) => void;
}

const ABTestContext = createContext<ABTestContextType | undefined>(undefined);

interface ABTestProviderProps {
  children: React.ReactNode;
  tests?: ABTest[];
}

export const ABTestProvider: React.FC<ABTestProviderProps> = ({ children, tests = [] }) => {
  useEffect(() => {
    // Initialize tests
    tests.forEach(test => {
      abTestingManager.createTest(test);
    });
  }, [tests]);

  const getVariant = (testId: string) => {
    const userId = sessionStorage.getItem('userId') || 'anonymous';
    return abTestingManager.getUserVariant(testId, userId);
  };

  const getConfig = (testId: string, variantId: string) => {
    return abTestingManager.getVariantConfig(testId, variantId);
  };

  const trackConversion = (testId: string, metricValue?: number) => {
    const userId = sessionStorage.getItem('userId') || 'anonymous';
    abTestingManager.trackConversion(testId, userId, metricValue);
  };

  return (
    <ABTestContext.Provider value={{ getVariant, getConfig, trackConversion }}>
      {children}
    </ABTestContext.Provider>
  );
};

export const useABTestContext = () => {
  const context = useContext(ABTestContext);
  if (!context) {
    throw new Error('useABTestContext must be used within ABTestProvider');
  }
  return context;
};
