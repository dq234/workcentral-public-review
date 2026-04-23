// Import global Zoho type declarations
import '@/types/global.d';
import { useAuth } from './useAuth';
import { useMemo } from 'react';

export const useZohoSalesIQ = () => {
  const { user } = useAuth();

  const config = useMemo(() => {
    const customVariables: Record<string, string> = {
      platform: 'WorkCentral',
      source: 'website',
      timestamp: new Date().toISOString()
    };

    // Add user information if available
    if (user) {
      customVariables.user_id = user.id;
      customVariables.user_email = user.email || 'unknown';
      customVariables.user_type = 'authenticated';
      customVariables.user_role = user.user_metadata?.role || 'user';
    } else {
      customVariables.user_type = 'visitor';
    }

    // Add page context safely
    if (typeof window !== 'undefined') {
      customVariables.current_page = window.location.pathname;
      customVariables.referrer = document.referrer || 'direct';
      customVariables.user_agent = navigator.userAgent;
    }

    return {
      enabled: process.env.NODE_ENV === 'production' || process.env.REACT_APP_ENABLE_ZOHO_SALESIQ === 'true',
      widgetCode: 'siqb89bed37224d812d74728ac7ee7af8a41405e7a0d46f2303a8c30af6eaee13d2',
      department: 'Sales', // Default department
      customVariables
    };
  }, [user]);

  const isZohoReady = () => {
    try {
      return !!(
        typeof window !== 'undefined' &&
        window.$zoho &&
        window.$zoho.salesiq &&
        window.$zoho.salesiq.visitor &&
        typeof window.$zoho.salesiq.visitor.info === 'function'
      );
    } catch (error) {
      console.warn('Zoho SalesIQ: Error checking readiness', error);
      return false;
    }
  };

  const safeZohoCall = (action: () => void, actionName: string) => {
    try {
      if (!isZohoReady()) {
        console.log(`Zoho SalesIQ: Skipping ${actionName}, widget not ready`);
        return false;
      }
      action();
      return true;
    } catch (error) {
      console.error(`Zoho SalesIQ: Error in ${actionName}`, error);
      return false;
    }
  };

  const trackEvent = (eventName: string, properties?: Record<string, string>) => {
    safeZohoCall(() => {
      window.$zoho.salesiq.visitor.info(`event_${eventName}`, JSON.stringify(properties || {}));
      console.log(`Zoho SalesIQ: Tracked event - ${eventName}`, properties);
    }, 'trackEvent');
  };

  const updateVisitorInfo = (info: Record<string, string>) => {
    safeZohoCall(() => {
      Object.entries(info).forEach(([key, value]) => {
        window.$zoho.salesiq.visitor.info(key, value);
      });
      console.log('Zoho SalesIQ: Updated visitor info', info);
    }, 'updateVisitorInfo');
  };

  const showChat = () => {
    safeZohoCall(() => {
      window.$zoho.salesiq.floatwindow.visible('show');
      console.log('Zoho SalesIQ: Chat widget shown');
    }, 'showChat');
  };

  const hideChat = () => {
    safeZohoCall(() => {
      window.$zoho.salesiq.floatwindow.visible('hide');
      console.log('Zoho SalesIQ: Chat widget hidden');
    }, 'hideChat');
  };

  const setDepartment = (dept: string) => {
    safeZohoCall(() => {
      window.$zoho.salesiq.chat.department(dept);
    }, 'setDepartment');
  };

  const triggerChat = () => {
    safeZohoCall(() => {
      // Set context that this is an AI escalation
      window.$zoho.salesiq.visitor.info('escalation_source', 'ai_chat');
      window.$zoho.salesiq.visitor.info('escalation_time', new Date().toISOString());
      
      // Show and start the chat
      window.$zoho.salesiq.floatwindow.visible('show');
      window.$zoho.salesiq.chat.start();
      console.log('Zoho SalesIQ: AI escalation triggered');
    }, 'triggerChat');
  };

  // New method to handle AI escalation with context
  const escalateToHuman = (context?: { 
    reason?: string; 
    lastAIMessage?: string; 
    userQuery?: string;
  }) => {
    safeZohoCall(() => {
      // Set escalation context
      if (context) {
        window.$zoho.salesiq.visitor.info('escalation_reason', context.reason || 'ai_limitation');
        if (context.lastAIMessage) {
          window.$zoho.salesiq.visitor.info('last_ai_response', context.lastAIMessage);
        }
        if (context.userQuery) {
          window.$zoho.salesiq.visitor.info('user_query', context.userQuery);
        }
      }
      
      // Show widget and start chat
      window.$zoho.salesiq.floatwindow.visible('show');
      window.$zoho.salesiq.chat.start();
      console.log('Zoho SalesIQ: Escalated to human agent with context', context);
    }, 'escalateToHuman');
  };

  return {
    config,
    trackEvent,
    updateVisitorInfo,
    showChat,
    hideChat,
    setDepartment,
    triggerChat,
    escalateToHuman,
    isZohoReady
  };
};
