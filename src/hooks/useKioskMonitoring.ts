import React, { useEffect, useRef } from 'react';
import { kioskAnalytics } from '@/lib/kioskAnalytics';
import { logger } from '@/lib/logger';

interface MonitoringConfig {
  workspaceId: string;
  enabled?: boolean;
}

export const useKioskMonitoring = ({ workspaceId, enabled = true }: MonitoringConfig) => {
  const startTime = useRef<number>(Date.now());
  const currentStep = useRef<number>(0);
  const lastActivityTime = useRef<number>(Date.now());
  const abandonmentTimer = useRef<NodeJS.Timeout | null>(null);
  const warningTimer = useRef<NodeJS.Timeout | null>(null);
  const [showWarning, setShowWarning] = React.useState(false);

  // Track session start
  useEffect(() => {
    if (!enabled) return;
    
    kioskAnalytics.sessionStart(workspaceId);
    logger.info('Kiosk session started', { workspaceId });

    return () => {
      const duration = Date.now() - startTime.current;
      logger.info('Kiosk session ended', { 
        workspaceId, 
        duration,
        step: currentStep.current
      });
    };
  }, [workspaceId, enabled]);

  // Monitor for abandonment (5 minutes of inactivity)
  useEffect(() => {
    if (!enabled) return;

    const resetAbandonmentTimer = () => {
      // Clear existing timers
      if (abandonmentTimer.current) {
        clearTimeout(abandonmentTimer.current);
      }
      if (warningTimer.current) {
        clearTimeout(warningTimer.current);
      }

      // Hide warning if shown
      setShowWarning(false);

      // Set warning timer (4 minutes)
      warningTimer.current = setTimeout(() => {
        setShowWarning(true);
        logger.info('Inactivity warning displayed', {
          step: currentStep.current,
          inactivityDuration: 4 * 60 * 1000
        });
      }, 4 * 60 * 1000); // 4 minutes

      // Set abandonment timer (5 minutes)
      abandonmentTimer.current = setTimeout(() => {
        const duration = Date.now() - startTime.current;
        kioskAnalytics.abandoned(currentStep.current, duration, workspaceId);
        logger.warn('Kiosk session abandoned', {
          step: currentStep.current,
          duration,
          lastActivity: new Date(lastActivityTime.current).toISOString()
        });
      }, 5 * 60 * 1000); // 5 minutes
    };

    // Reset timer on any user activity
    const handleActivity = (eventType: string) => {
      const now = Date.now();
      const timeSinceLastActivity = now - lastActivityTime.current;
      
      lastActivityTime.current = now;
      resetAbandonmentTimer();
      
      // Log activity for debugging (only if more than 1 second since last activity to avoid spam)
      if (timeSinceLastActivity > 1000) {
        logger.debug('User activity detected', { 
          eventType, 
          timeSinceLastActivity,
          currentStep: currentStep.current 
        });
      }
    };

    // Click and touch events
    const handleClick = () => handleActivity('click');
    const handleTouch = () => handleActivity('touch');
    const handleKeydown = () => handleActivity('keydown');
    
    // Form interaction events
    const handleInput = () => handleActivity('input');
    const handleChange = () => handleActivity('change');
    const handleFocus = () => handleActivity('focus');
    
    // Scroll events (throttled to avoid excessive calls)
    let scrollTimeout: NodeJS.Timeout;
    const handleScroll = () => {
      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => handleActivity('scroll'), 150);
    };

    // Mouse movement (throttled, as indicator of user presence)
    let mouseMoveTimeout: NodeJS.Timeout;
    const handleMouseMove = () => {
      clearTimeout(mouseMoveTimeout);
      mouseMoveTimeout = setTimeout(() => handleActivity('mousemove'), 500);
    };

    // Register all event listeners
    window.addEventListener('click', handleClick);
    window.addEventListener('touchstart', handleTouch);
    window.addEventListener('touchmove', handleTouch);
    window.addEventListener('keydown', handleKeydown);
    window.addEventListener('input', handleInput, true); // Use capture phase
    window.addEventListener('change', handleChange, true);
    window.addEventListener('focus', handleFocus, true);
    window.addEventListener('scroll', handleScroll, true);
    window.addEventListener('mousemove', handleMouseMove);

    // Start initial timer
    resetAbandonmentTimer();

    return () => {
      if (abandonmentTimer.current) {
        clearTimeout(abandonmentTimer.current);
      }
      if (warningTimer.current) {
        clearTimeout(warningTimer.current);
      }
      clearTimeout(scrollTimeout);
      clearTimeout(mouseMoveTimeout);
      
      // Remove all event listeners
      window.removeEventListener('click', handleClick);
      window.removeEventListener('touchstart', handleTouch);
      window.removeEventListener('touchmove', handleTouch);
      window.removeEventListener('keydown', handleKeydown);
      window.removeEventListener('input', handleInput, true);
      window.removeEventListener('change', handleChange, true);
      window.removeEventListener('focus', handleFocus, true);
      window.removeEventListener('scroll', handleScroll, true);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [workspaceId, enabled]);

  // Track step changes
  const trackStep = (step: number, data: Record<string, any> = {}) => {
    if (!enabled) return;
    
    currentStep.current = step;
    kioskAnalytics.stepComplete(step, data, workspaceId);
    logger.debug('Kiosk step completed', { step, data });
  };

  // Track completion
  const trackCompletion = (data: {
    visitorType: string;
    hasPhoto: boolean;
  }) => {
    if (!enabled) return;
    
    const duration = Date.now() - startTime.current;
    kioskAnalytics.checkInComplete({
      ...data,
      duration,
      workspaceId
    });
  };

  // Track errors
  const trackError = (error: Error, context: Record<string, any> = {}) => {
    if (!enabled) return;
    
    kioskAnalytics.error(error, {
      ...context,
      step: currentStep.current
    }, workspaceId);
  };

  // Handle warning dismissal
  const dismissWarning = () => {
    setShowWarning(false);
    lastActivityTime.current = Date.now();
    logger.info('Inactivity warning dismissed by user', {
      step: currentStep.current
    });
  };

  return {
    trackStep,
    trackCompletion,
    trackError,
    sessionDuration: () => Date.now() - startTime.current,
    showInactivityWarning: showWarning,
    dismissInactivityWarning: dismissWarning
  };
};
