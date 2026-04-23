
import { useState, useCallback } from 'react';

interface ConversationContext {
  businessType?: string;
  industry?: string;
  location?: string;
  serviceInterests?: string[];
  budget?: string;
  timeline?: string;
  companySize?: string;
}

export const useConversationContext = () => {
  const [context, setContext] = useState<ConversationContext>({});

  const extractContextFromMessage = useCallback((message: string) => {
    const lowerMessage = message.toLowerCase();
    
    // Extract business type
    if (lowerMessage.includes('startup') || lowerMessage.includes('new business')) {
      setContext(prev => ({ ...prev, businessType: 'startup' }));
    } else if (lowerMessage.includes('corporation') || lowerMessage.includes('company')) {
      setContext(prev => ({ ...prev, businessType: 'corporation' }));
    }

    // Extract location
    if (lowerMessage.includes('lagos')) {
      setContext(prev => ({ ...prev, location: 'Lagos' }));
    } else if (lowerMessage.includes('abuja')) {
      setContext(prev => ({ ...prev, location: 'Abuja' }));
    }

    // Extract service interests
    const services = [];
    if (lowerMessage.includes('virtual office')) services.push('virtual_office');
    if (lowerMessage.includes('meeting room')) services.push('meeting_room');
    if (lowerMessage.includes('registration')) services.push('business_registration');
    
    if (services.length > 0) {
      setContext(prev => ({ ...prev, serviceInterests: services }));
    }
  }, []);

  const getContextualPrompt = useCallback(() => {
    const items = [];
    if (context.businessType) items.push(`Business type: ${context.businessType}`);
    if (context.location) items.push(`Location: ${context.location}`);
    if (context.serviceInterests) items.push(`Interested in: ${context.serviceInterests.join(', ')}`);
    
    return items.length > 0 ? items.join(', ') : '';
  }, [context]);

  return {
    context,
    extractContextFromMessage,
    getContextualPrompt
  };
};
