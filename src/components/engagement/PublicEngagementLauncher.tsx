/**
 * Public Engagement Launcher
 * Single floating button with WhatsApp + SalesIQ options
 * Designed for public pages only
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, MessageSquare, Loader2, Sparkles } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useLeadCapture } from '@/hooks/useLeadCapture';
import { useSalesIQ } from '@/hooks/useSalesIQ';
import { ENGAGEMENT_CONFIG, shouldShowEngagement } from '@/config/engagement';
import GuidedEnquiryFlow from './GuidedEnquiryFlow';

// WhatsApp icon component
const WhatsAppIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

interface PublicEngagementLauncherProps {
  position?: 'bottom-right' | 'bottom-left';
}

const PublicEngagementLauncher: React.FC<PublicEngagementLauncherProps> = ({
  position = 'bottom-right',
}) => {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [showPulse, setShowPulse] = useState(true);
  const [showGuided, setShowGuided] = useState(false);
  
  const { handleWhatsAppClick } = useLeadCapture();
  const { openChat, preloadSalesIQ, isLoading: salesiqLoading, isEnabled: salesiqEnabled } = useSalesIQ();
  
  // Check if we should show on this page
  const shouldShow = shouldShowEngagement(location.pathname);
  
  // Stop pulse after 10 seconds
  useEffect(() => {
    const timer = setTimeout(() => setShowPulse(false), 10000);
    return () => clearTimeout(timer);
  }, []);
  
  // Proactively preload SalesIQ for visitor tracking after 5s delay
  useEffect(() => {
    if (!shouldShow || !salesiqEnabled) return;
    const timer = setTimeout(() => {
      preloadSalesIQ();
    }, 5000);
    return () => clearTimeout(timer);
  }, [shouldShow, salesiqEnabled, preloadSalesIQ]);
  
  // Don't render if disabled or on excluded path
  if (!ENGAGEMENT_CONFIG.enabled || !shouldShow) {
    return null;
  }
  
  const positionClasses = position === 'bottom-right' 
    ? 'right-4 sm:right-6' 
    : 'left-4 sm:left-6';
  
  const handleWhatsApp = () => {
    handleWhatsAppClick();
    setIsOpen(false);
    setShowGuided(false);
  };

  const handleQuickAnswers = () => {
    setShowGuided(true);
  };
  
  const handleSalesIQ = async () => {
    await openChat();
    setIsOpen(false);
  };
  
  return (
    <div className={`fixed bottom-4 sm:bottom-6 ${positionClasses} z-[9998]`}>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            transition={{ duration: 0.2 }}
            className="absolute bottom-16 right-0 w-72 sm:w-80 bg-card border border-border rounded-2xl shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                  {showGuided ? <Sparkles className="h-5 w-5" /> : <MessageCircle className="h-5 w-5" />}
                </div>
                <div>
                  <h3 className="font-semibold">WorkCentral</h3>
                  <p className="text-xs text-primary-foreground/80">
                    {showGuided ? 'Quick Answers — Instant Info' : 'How can we help you?'}
                  </p>
                </div>
                {showGuided && (
                  <button 
                    onClick={() => setShowGuided(false)} 
                    className="ml-auto text-primary-foreground/70 hover:text-primary-foreground text-xs"
                  >
                    ← Back
                  </button>
                )}
              </div>
            </div>
            
            {showGuided ? (
              <GuidedEnquiryFlow onWhatsApp={handleWhatsApp} />
            ) : (
              /* Options */
              <div className="p-4 space-y-3">
                <p className="text-sm text-muted-foreground mb-4">
                  Choose how you'd like to connect with us:
                </p>

                {/* Quick Answers — self-service */}
                <Button
                  onClick={handleQuickAnswers}
                  className="w-full justify-start gap-3 bg-primary hover:bg-primary/90 text-primary-foreground h-auto py-3"
                >
                  <Sparkles className="h-5 w-5 flex-shrink-0" />
                  <div className="text-left">
                    <div className="font-medium">Quick Answers</div>
                    <div className="text-xs text-primary-foreground/80">Instant pricing, rooms & availability</div>
                  </div>
                </Button>
                
                {/* WhatsApp Option - Always available */}
                <Button
                  onClick={handleWhatsApp}
                  className="w-full justify-start gap-3 bg-[#25D366] hover:bg-[#20BD5A] text-white h-auto py-3"
                >
                  <WhatsAppIcon className="h-5 w-5 flex-shrink-0" />
                  <div className="text-left">
                    <div className="font-medium">WhatsApp</div>
                    <div className="text-xs text-white/80">Quick response via chat</div>
                  </div>
                </Button>
                
                {/* SalesIQ Option - Lazy loaded */}
                {salesiqEnabled && (
                  <Button
                    onClick={handleSalesIQ}
                    disabled={salesiqLoading}
                    variant="outline"
                    className="w-full justify-start gap-3 h-auto py-3"
                  >
                    {salesiqLoading ? (
                      <Loader2 className="h-5 w-5 flex-shrink-0 animate-spin" />
                    ) : (
                      <MessageSquare className="h-5 w-5 flex-shrink-0" />
                    )}
                    <div className="text-left">
                      <div className="font-medium">Live Chat</div>
                      <div className="text-xs text-muted-foreground">
                        {salesiqLoading ? 'Loading...' : 'Chat with our team'}
                      </div>
                    </div>
                  </Button>
                )}
                
                {/* Response time hint */}
                <p className="text-xs text-center text-muted-foreground pt-2">
                  We typically respond within 5 minutes during business hours
                </p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Main Floating Button */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        className={`
          relative w-14 h-14 sm:w-16 sm:h-16 rounded-full shadow-lg
          bg-primary hover:bg-primary/90 text-primary-foreground
          flex items-center justify-center transition-all duration-300
          ${isOpen ? 'scale-90' : 'scale-100'}
        `}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        aria-label={isOpen ? 'Close chat options' : 'Open chat options'}
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div
              key="close"
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <X className="h-6 w-6 sm:h-7 sm:w-7" />
            </motion.div>
          ) : (
            <motion.div
              key="chat"
              initial={{ rotate: 90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: -90, opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <MessageCircle className="h-6 w-6 sm:h-7 sm:w-7" />
            </motion.div>
          )}
        </AnimatePresence>
        
        {/* Pulse Animation */}
        {showPulse && !isOpen && (
          <>
            <span className="absolute inset-0 rounded-full bg-primary animate-ping opacity-30" />
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-destructive rounded-full flex items-center justify-center text-[10px] font-bold text-destructive-foreground">
              1
            </span>
          </>
        )}
      </motion.button>
      
      {/* Tooltip on hover */}
      {!isOpen && (
        <motion.div
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          className="absolute right-full mr-3 top-1/2 -translate-y-1/2 hidden sm:block pointer-events-none"
        >
          <div className="bg-card border border-border px-3 py-2 rounded-lg shadow-lg whitespace-nowrap">
            <p className="text-sm font-medium">Need help?</p>
            <p className="text-xs text-muted-foreground">Chat with us</p>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default PublicEngagementLauncher;
