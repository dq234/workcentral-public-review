import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface Anomaly {
  id: string;
  type: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  confidence: number;
  detectedAt: string;
  timestamp: string;
  affectedMetric: string;
  expectedValue: number;
  actualValue: number;
}

interface Prediction {
  timestamp: string;
  predicted: number;
  actual: number;
  confidence: number;
}

export const useAnomalyDetection = () => {
  const [anomalies, setAnomalies] = useState<Anomaly[]>([]);
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [alertLevel, setAlertLevel] = useState<'low' | 'medium' | 'high' | 'critical'>('low');
  const [isLoading, setIsLoading] = useState(true);

  const calculateAlertLevel = useCallback((anomalies: Anomaly[]): 'low' | 'medium' | 'high' | 'critical' => {
    const recentAnomalies = anomalies.filter(a => {
      const now = new Date();
      const anomalyTime = new Date(a.detectedAt);
      return now.getTime() - anomalyTime.getTime() < 3600000;
    });

    const criticalCount = recentAnomalies.filter(a => a.severity === 'critical').length;
    const highCount = recentAnomalies.filter(a => a.severity === 'high').length;
    const mediumCount = recentAnomalies.filter(a => a.severity === 'medium').length;

    if (criticalCount > 0) return 'critical';
    if (highCount > 2) return 'high';
    if (highCount > 0 || mediumCount > 3) return 'medium';
    return 'low';
  }, []);

  const detectAnomalies = useCallback(async () => {
    try {
      setIsLoading(true);

      // Try to call anomaly detection edge function
      const { data: anomalyData, error } = await supabase.functions.invoke('anomaly-detection', {
        body: { timeRange: '24h' }
      });

      if (error) {
        console.warn('Anomaly detection service not available:', error);
      }

      // No mock fallback — start with empty until real detection service is connected
      setAnomalies([]);
      setPredictions([]);
      setAlertLevel('low');

    } catch (error) {
      console.error('Error in anomaly detection:', error);
      setAnomalies([]);
      setPredictions([]);
      setAlertLevel('low');
    } finally {
      setIsLoading(false);
    }
  }, [calculateAlertLevel]);

  useEffect(() => {
    detectAnomalies();

    const channel = supabase
      .channel('anomaly-monitoring')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'system_events'
        },
        () => {
          detectAnomalies();
        }
      )
      .subscribe();

    const interval = setInterval(detectAnomalies, 30000);

    return () => {
      clearInterval(interval);
      supabase.removeChannel(channel);
    };
  }, [detectAnomalies]);

  return {
    anomalies,
    predictions,
    alertLevel,
    isLoading,
  };
};
