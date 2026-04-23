
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { analyticsTracker, EventType } from '@/utils/analytics/analyticsTracker';

interface PredictiveModel {
  id: string;
  name: string;
  type: 'churn_prediction' | 'revenue_forecast' | 'demand_prediction' | 'customer_lifetime_value';
  accuracy: number;
  lastTrained: Date;
  predictions: PredictionResult[];
}

interface PredictionResult {
  id: string;
  targetDate: Date;
  predictedValue: number;
  confidence: number;
  factors: Record<string, number>;
  recommendations: string[];
}

interface CustomerInsight {
  customerId: string;
  churnProbability: number;
  lifetimeValue: number;
  nextBestAction: string;
  riskFactors: string[];
}

export const usePredictiveAnalytics = () => {
  const [models, setModels] = useState<PredictiveModel[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [customerInsights, setCustomerInsights] = useState<CustomerInsight[]>([]);

  const generatePredictions = async (modelType: string, timeRange: string = '30d') => {
    setIsLoading(true);
    
    try {
      const { data: analyticsData } = await supabase
        .from('analytics_events')
        .select('*')
        .gte('created_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString());

      if (!analyticsData) return null;

      const predictions = await processPredictiveModel(modelType, analyticsData);
      
      setModels(prev => {
        const existingModelIndex = prev.findIndex(m => m.type === modelType as any);
        const newModel: PredictiveModel = {
          id: `model_${modelType}_${Date.now()}`,
          name: formatModelName(modelType),
          type: modelType as any,
          accuracy: 0,
          lastTrained: new Date(),
          predictions
        };

        if (existingModelIndex >= 0) {
          const updated = [...prev];
          updated[existingModelIndex] = newModel;
          return updated;
        }
        return [...prev, newModel];
      });

      analyticsTracker.track(EventType.USER_ACTION, {
        action: 'prediction_generated',
        modelType,
        predictionsCount: predictions.length
      });

      return predictions;
    } catch (error) {
      console.error('Error generating predictions:', error);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const processPredictiveModel = async (modelType: string, data: any[]): Promise<PredictionResult[]> => {
    switch (modelType) {
      case 'revenue_forecast':
        return generateRevenueForecast(data);
      case 'churn_prediction':
        return generateChurnPredictions(data);
      case 'demand_prediction':
        return generateDemandPredictions(data);
      case 'customer_lifetime_value':
        return generateCLVPredictions(data);
      default:
        return [];
    }
  };

  const generateRevenueForecast = (data: any[]): PredictionResult[] => {
    const serviceEvents = data.filter(e => e.event_type === 'service_viewed' || e.event_type === 'service_inquiry');
    const conversionRate = 0.15;
    
    return Array.from({ length: 4 }, (_, i) => ({
      id: `revenue_${i}`,
      targetDate: new Date(Date.now() + (i + 1) * 7 * 24 * 60 * 60 * 1000),
      predictedValue: serviceEvents.length * conversionRate * 1000,
      confidence: 0,
      factors: {
        'Service Interest': 0.3,
        'Seasonal Trends': 0.25,
        'Market Conditions': 0.2,
        'Historical Performance': 0.25
      },
      recommendations: [
        'Focus marketing on high-interest services',
        'Optimize pricing for peak demand periods',
        'Improve conversion funnel efficiency'
      ]
    }));
  };

  const generateChurnPredictions = (data: any[]): PredictionResult[] => {
    const userSessions = data.reduce((acc: any, event) => {
      const sessionId = event.session_id;
      if (sessionId) {
        acc[sessionId] = (acc[sessionId] || 0) + 1;
      }
      return acc;
    }, {});

    const sessionCounts = Object.values(userSessions) as number[];
    const avgActivity = sessionCounts.length > 0 
      ? sessionCounts.reduce((a, b) => a + b, 0) / sessionCounts.length 
      : 0;

    return [{
      id: 'churn_main',
      targetDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      predictedValue: Math.max(0.05, Math.min(0.25, 0.15 - (avgActivity / 10))),
      confidence: 0,
      factors: {
        'Activity Level': 0.4,
        'Service Usage': 0.3,
        'Support Interactions': 0.2,
        'Payment History': 0.1
      },
      recommendations: [
        'Implement proactive customer success outreach',
        'Create engagement campaigns for low-activity users',
        'Improve onboarding experience'
      ]
    }];
  };

  const generateDemandPredictions = (data: any[]): PredictionResult[] => {
    const serviceTypes = data.reduce((acc: any, event) => {
      const serviceType = event.event_data?.serviceType;
      if (serviceType) {
        acc[serviceType] = (acc[serviceType] || 0) + 1;
      }
      return acc;
    }, {});

    return Object.entries(serviceTypes).map(([service, count], index) => ({
      id: `demand_${service}`,
      targetDate: new Date(Date.now() + (index + 1) * 7 * 24 * 60 * 60 * 1000),
      predictedValue: (count as number) * 1.1,
      confidence: 0,
      factors: {
        'Historical Demand': 0.35,
        'Seasonal Patterns': 0.25,
        'Market Trends': 0.2,
        'Economic Indicators': 0.2
      },
      recommendations: [
        `Increase ${service} capacity by 20%`,
        'Optimize resource allocation',
        'Consider dynamic pricing strategies'
      ]
    }));
  };

  const generateCLVPredictions = (data: any[]): PredictionResult[] => {
    return [{
      id: 'clv_main',
      targetDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      predictedValue: 0,
      confidence: 0,
      factors: {
        'Service Utilization': 0.3,
        'Engagement Level': 0.25,
        'Payment Behavior': 0.25,
        'Support Satisfaction': 0.2
      },
      recommendations: [
        'Focus on high-value customer segments',
        'Implement loyalty programs',
        'Optimize customer success programs'
      ]
    }];
  };

  const generateCustomerInsights = async () => {
    setIsLoading(true);
    
    try {
      setCustomerInsights([]);
      
      analyticsTracker.track(EventType.USER_ACTION, {
        action: 'customer_insights_generated',
        insightsCount: 0
      });

      return [];
    } catch (error) {
      console.error('Error generating customer insights:', error);
      return [];
    } finally {
      setIsLoading(false);
    }
  };

  const formatModelName = (modelType: string): string => {
    const names: Record<string, string> = {
      'revenue_forecast': 'Revenue Forecasting',
      'churn_prediction': 'Churn Prediction',
      'demand_prediction': 'Demand Forecasting',
      'customer_lifetime_value': 'Customer Lifetime Value'
    };
    return names[modelType] || modelType;
  };

  return {
    models,
    customerInsights,
    isLoading,
    generatePredictions,
    generateCustomerInsights
  };
};
