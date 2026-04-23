import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import EnhancedServiceFeedback from '@/components/feedback/enhanced/EnhancedServiceFeedback';
import ConversationalFeedbackChat from '@/components/feedback/ConversationalFeedbackChat';
import FeedbackMethodSelector from '@/components/feedback/FeedbackMethodSelector';
import { RouteErrorBoundary } from '@/components/error/RouteErrorBoundary';
import { trackEvent } from '@/lib/analytics';
import { Header } from '@/components/website/Header';

const ServiceFeedbackPage = () => {
  const [searchParams] = useSearchParams();
  const [feedbackMethod, setFeedbackMethod] = useState<'form' | 'chat' | null>(null);
  
  const serviceType = searchParams.get('service') as any || 'workspace_booking';
  const serviceId = searchParams.get('serviceId') || undefined;
  const locationId = searchParams.get('location') || undefined;
  const stage = searchParams.get('stage') as any || 'post_service';
  const rating = searchParams.get('rating');
  const complaint = searchParams.get('complaint') === 'true';

  // Determine if chat should be recommended
  const shouldRecommendChat = 
    (rating && parseInt(rating) <= 2) || 
    complaint || 
    stage === 'complaint_resolution';

  const recommendReason = 
    complaint || stage === 'complaint_resolution'
      ? "We'd like to have a detailed conversation to address your concerns properly"
      : rating && parseInt(rating) <= 2
      ? "A conversation will help us understand and address your concerns better"
      : undefined;

  useEffect(() => {
    // Track page view
    trackEvent('feedback_page_viewed', {
      serviceType,
      stage,
      shouldRecommendChat,
      hasRating: !!rating
    });
  }, []);

  const handleMethodSelect = (method: 'form' | 'chat') => {
    setFeedbackMethod(method);
    
    // Track method selection
    trackEvent('feedback_method_selected', {
      method,
      serviceType,
      stage,
      wasRecommended: shouldRecommendChat && method === 'chat'
    });
  };

  if (!feedbackMethod) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <RouteErrorBoundary fallbackMessage="Unable to load feedback options. Please try again.">
          <FeedbackMethodSelector
            onSelectMethod={handleMethodSelect}
            recommendChat={shouldRecommendChat}
            reason={recommendReason}
          />
        </RouteErrorBoundary>
      </div>
    );
  }

  if (feedbackMethod === 'chat') {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <RouteErrorBoundary fallbackMessage="Unable to load chat interface. Please try again.">
          <ConversationalFeedbackChat />
        </RouteErrorBoundary>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <RouteErrorBoundary fallbackMessage="Unable to load feedback form. Please try again.">
        <div className="w-full pt-24 pb-16">
          <EnhancedServiceFeedback
            serviceType={serviceType}
            serviceId={serviceId}
            locationId={locationId}
            feedbackStage={stage}
          />
        </div>
      </RouteErrorBoundary>
    </div>
  );
};

export default ServiceFeedbackPage;