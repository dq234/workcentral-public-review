
import React, { useState } from 'react';
import ExitIntentPopup from './ExitIntentPopup';
import UrgencyIndicator from './UrgencyIndicators';
import { useAdvancedAnalytics } from '@/hooks/useAdvancedAnalytics';

interface ConversionOptimizerProps {
  children: React.ReactNode;
  enableExitIntent?: boolean;
  enableUrgencyIndicators?: boolean;
}

const ConversionOptimizer: React.FC<ConversionOptimizerProps> = ({ 
  children, 
  enableExitIntent = true,
  enableUrgencyIndicators = true 
}) => {
  const [showExitIntent, setShowExitIntent] = useState(false);
  const { runAnalysis } = useAdvancedAnalytics();

  const handleExitIntentClose = () => {
    setShowExitIntent(false);
    runAnalysis({
      workspaceId: 'current-workspace',
      analysisType: 'realtime',
      metrics: ['exit_intent_dismissed']
    });
  };

  const handleExitIntentBooking = () => {
    runAnalysis({
      workspaceId: 'current-workspace', 
      analysisType: 'realtime',
      metrics: ['exit_intent_conversion']
    });
    // Redirect to booking page
    window.location.href = '/book';
  };

  return (
    <div className="relative">
      {children}
      
      {enableUrgencyIndicators && (
        <div className="fixed bottom-4 right-4 space-y-2 z-40">
          <UrgencyIndicator type="recent-bookings" />
          <UrgencyIndicator type="limited-spots" />
        </div>
      )}
      
      {enableExitIntent && (
        <ExitIntentPopup 
          onClose={handleExitIntentClose}
          onBooking={handleExitIntentBooking}
        />
      )}
    </div>
  );
};

export default ConversionOptimizer;
