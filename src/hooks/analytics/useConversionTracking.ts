
import { useState, useCallback } from 'react';
import { ConversionMetrics } from './types';

export const useConversionTracking = () => {
  const [conversionData, setConversionData] = useState<ConversionMetrics>({
    ctaClicks: 0,
    formStarts: 0,
    formCompletions: 0,
    serviceInterest: [],
    conversionRate: 0,
    averageOrderValue: 0,
  });

  const trackConversion = useCallback((type: keyof ConversionMetrics, data?: any) => {
    setConversionData(prev => {
      const updated = { ...prev };
      
      switch (type) {
        case 'ctaClicks':
          updated.ctaClicks = prev.ctaClicks + 1;
          break;
        case 'formStarts':
          updated.formStarts = prev.formStarts + 1;
          break;
        case 'formCompletions':
          updated.formCompletions = prev.formCompletions + 1;
          break;
        case 'serviceInterest':
          if (data && !prev.serviceInterest.includes(data)) {
            updated.serviceInterest = [...prev.serviceInterest, data];
          }
          break;
      }
      
      // Calculate conversion rate
      updated.conversionRate = updated.formStarts > 0 
        ? (updated.formCompletions / updated.formStarts) * 100 
        : 0;
      
      return updated;
    });
  }, []);

  return {
    conversionData,
    trackConversion,
  };
};
