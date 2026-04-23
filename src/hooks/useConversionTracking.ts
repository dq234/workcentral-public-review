import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface ConversionTrackingProps {
  surveyId?: string;
  sessionId?: string;
  currentStep?: number;
  stepName?: string;
  utmData?: {
    utm_source?: string;
    utm_medium?: string;
    utm_campaign?: string;
  };
}

export const useConversionTracking = ({
  surveyId,
  sessionId,
  currentStep,
  stepName,
  utmData = {}
}: ConversionTrackingProps) => {
  const [isTracking, setIsTracking] = useState(false);

  // Track step start
  const trackStepStart = async (step: number, name: string) => {
    if (isTracking) return;
    
    setIsTracking(true);
    try {
      await supabase.functions.invoke('conversion-tracking', {
        body: {
          eventType: 'step_started',
          eventData: { step, name },
          surveyId,
          sessionId,
          stepNumber: step,
          stepName: name,
          utmData
        }
      });
    } catch (error) {
      console.error('Error tracking step start:', error);
    } finally {
      setIsTracking(false);
    }
  };

  // Track step completion
  const trackStepComplete = async (step: number, name: string, timeSpent?: number) => {
    if (isTracking) return;
    
    setIsTracking(true);
    try {
      await supabase.functions.invoke('conversion-tracking', {
        body: {
          eventType: 'step_completed',
          eventData: { step, name, timeSpent },
          surveyId,
          sessionId,
          stepNumber: step,
          stepName: name,
          utmData
        }
      });
    } catch (error) {
      console.error('Error tracking step completion:', error);
    } finally {
      setIsTracking(false);
    }
  };

  // Track form submission
  const trackFormSubmission = async (formData: any) => {
    if (isTracking) return;
    
    setIsTracking(true);
    try {
      // First track the submission event
      await supabase.functions.invoke('conversion-tracking', {
        body: {
          eventType: 'form_submitted',
          eventData: {
            formData: {
              companyName: formData.companyName,
              industry: formData.industry,
              positionTitle: formData.positionTitle,
              urgency: formData.urgency,
              companySize: formData.companySize
            }
          },
          surveyId,
          sessionId,
          utmData
        }
      });

      // Then trigger lead scoring
      if (surveyId) {
        await supabase.functions.invoke('lead-scoring', {
          body: {
            surveyData: formData,
            surveyId,
            utmData
          }
        });
      }
    } catch (error) {
      console.error('Error tracking form submission:', error);
    } finally {
      setIsTracking(false);
    }
  };

  // Track email interactions
  const trackEmailOpen = async (emailId: string) => {
    try {
      await supabase.functions.invoke('conversion-tracking', {
        body: {
          eventType: 'email_opened',
          eventData: { emailId },
          utmData
        }
      });
    } catch (error) {
      console.error('Error tracking email open:', error);
    }
  };

  const trackLinkClick = async (linkType: string, destination: string) => {
    try {
      await supabase.functions.invoke('conversion-tracking', {
        body: {
          eventType: 'link_clicked',
          eventData: { linkType, destination },
          surveyId,
          sessionId,
          utmData
        }
      });
    } catch (error) {
      console.error('Error tracking link click:', error);
    }
  };

  const trackMeetingScheduled = async (meetingData: any) => {
    try {
      await supabase.functions.invoke('conversion-tracking', {
        body: {
          eventType: 'meeting_scheduled',
          eventData: meetingData,
          surveyId,
          sessionId,
          utmData
        }
      });
    } catch (error) {
      console.error('Error tracking meeting scheduled:', error);
    }
  };

  // Auto-track step start when component mounts or step changes
  useEffect(() => {
    if (currentStep !== undefined && stepName) {
      trackStepStart(currentStep, stepName);
    }
  }, [currentStep, stepName]);

  return {
    trackStepStart,
    trackStepComplete,
    trackFormSubmission,
    trackEmailOpen,
    trackLinkClick,
    trackMeetingScheduled,
    isTracking
  };
};

// Higher-order component for automatic tracking
export const withConversionTracking = <P extends object>(
  Component: React.ComponentType<P>
) => {
  return (props: P & ConversionTrackingProps) => {
    const tracking = useConversionTracking(props);
    
    return React.createElement(Component, { ...props, conversionTracking: tracking });
  };
};

// Hook for getting conversion metrics
export const useConversionMetrics = () => {
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const fetchMetrics = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('conversion-tracking', {
        body: { eventType: 'get_metrics' }
      });

      if (error) throw error;
      setMetrics(data.metrics);
    } catch (error) {
      console.error('Error fetching conversion metrics:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMetrics();
  }, []);

  return {
    metrics,
    loading,
    refetch: fetchMetrics
  };
};