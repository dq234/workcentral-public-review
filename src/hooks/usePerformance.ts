
import { useEffect, useState } from 'react';
import { initPerformanceSystems } from '@/utils/performance';

export const usePerformance = (sessionId?: string, userId?: string) => {
  const [isInitialized, setIsInitialized] = useState(false);
  const [performanceTools, setPerformanceTools] = useState(null);
  
  useEffect(() => {
    // Initialize performance systems
    const tools = initPerformanceSystems(sessionId, userId);
    setPerformanceTools(tools);
    setIsInitialized(true);
    
    // Clean up function
    return () => {
      // Nothing to clean up currently
    };
  }, [sessionId, userId]);
  
  return {
    isInitialized,
    performanceTools,
    ...performanceTools
  };
};

export default usePerformance;
