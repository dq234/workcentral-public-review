import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLocation } from 'react-router-dom';

interface WhatsAppFloatingButtonProps {
  phoneNumber?: string;
  defaultMessage?: string;
  position?: 'bottom-right' | 'bottom-left';
  showOnMobile?: boolean;
}

// Service-specific pre-filled messages
const PAGE_MESSAGES: Record<string, string> = {
  '/virtual-office': 'Hi! I\'m interested in your Virtual Office services. Can you tell me more about the available packages?',
  '/coworking': 'Hello! I\'d like to learn more about your Coworking spaces and pricing.',
  '/meeting-rooms': 'Hi! I need to book a meeting room. What options do you have available?',
  '/training': 'Hello! I\'m interested in your training programs. Can you share more details?',
  '/recruitment': 'Hi! I\'m looking for recruitment services. Can we discuss our hiring needs?',
  '/business-setup': 'Hello! I want to register a business in Nigeria. What are the requirements?',
  '/contact': 'Hi! I have a question and would like to speak with someone.',
  '/pricing': 'Hello! I\'m interested in your services. Can you help me choose the right plan?',
  '/services': 'Hi! I\'d like to learn more about your services.',
  '/book': 'Hello! I want to book a workspace. Can you help me?',
  default: 'Hi! I\'m visiting your website and have a question. Can you help?',
};

const QUICK_MESSAGES = [
  { label: 'Virtual Office', message: 'I\'m interested in Virtual Office services' },
  { label: 'Meeting Room', message: 'I need to book a meeting room' },
  { label: 'Coworking', message: 'Tell me about coworking spaces' },
  { label: 'Pricing', message: 'What are your pricing options?' },
];

export const WhatsAppFloatingButton: React.FC<WhatsAppFloatingButtonProps> = ({
  phoneNumber = '2348001234567', // Replace with actual WorkCentral number
  defaultMessage,
  position = 'bottom-right',
  showOnMobile = true,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showPulse, setShowPulse] = useState(true);
  const location = useLocation();

  // Get page-specific message
  const getPageMessage = (): string => {
    if (defaultMessage) return defaultMessage;
    
    const pathKey = Object.keys(PAGE_MESSAGES).find(key => 
      location.pathname.startsWith(key) && key !== 'default'
    );
    
    return PAGE_MESSAGES[pathKey || 'default'];
  };

  // Generate WhatsApp URL
  const getWhatsAppUrl = (message: string): string => {
    const encodedMessage = encodeURIComponent(message);
    return `https://wa.me/${phoneNumber}?text=${encodedMessage}`;
  };

  // Open WhatsApp
  const openWhatsApp = (message?: string) => {
    const finalMessage = message || getPageMessage();
    window.open(getWhatsAppUrl(finalMessage), '_blank', 'noopener,noreferrer');
    setIsExpanded(false);
  };

  // Stop pulse after first interaction
  useEffect(() => {
    const timer = setTimeout(() => setShowPulse(false), 10000);
    return () => clearTimeout(timer);
  }, []);

  const positionClasses = position === 'bottom-right' 
    ? 'right-4 sm:right-6' 
    : 'left-4 sm:left-6';

  return (
    <div className={`fixed bottom-4 sm:bottom-6 ${positionClasses} z-50 ${!showOnMobile ? 'hidden sm:block' : ''}`}>
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            transition={{ duration: 0.2 }}
            className="absolute bottom-16 right-0 w-72 sm:w-80 bg-card border border-border rounded-2xl shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="bg-[#25D366] text-white p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                  <MessageCircle className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-semibold">WorkCentral Support</h3>
                  <p className="text-xs text-white/80">Typically replies within minutes</p>
                </div>
              </div>
            </div>

            {/* Body */}
            <div className="p-4 space-y-4">
              <p className="text-sm text-muted-foreground">
                Hi there! 👋 How can we help you today?
              </p>

              {/* Quick Message Buttons */}
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground font-medium">Quick messages:</p>
                <div className="flex flex-wrap gap-2">
                  {QUICK_MESSAGES.map((item) => (
                    <button
                      key={item.label}
                      onClick={() => openWhatsApp(item.message)}
                      className="text-xs px-3 py-1.5 bg-muted hover:bg-muted/80 rounded-full transition-colors"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Start Chat Button */}
              <Button
                onClick={() => openWhatsApp()}
                className="w-full bg-[#25D366] hover:bg-[#20BD5A] text-white"
              >
                <Send className="h-4 w-4 mr-2" />
                Start Conversation
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Button */}
      <motion.button
        onClick={() => setIsExpanded(!isExpanded)}
        className={`
          relative w-14 h-14 sm:w-16 sm:h-16 rounded-full shadow-lg
          bg-[#25D366] hover:bg-[#20BD5A] text-white
          flex items-center justify-center transition-all duration-300
          ${isExpanded ? 'scale-90' : 'scale-100'}
        `}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        aria-label={isExpanded ? 'Close WhatsApp chat' : 'Open WhatsApp chat'}
      >
        <AnimatePresence mode="wait">
          {isExpanded ? (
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
              key="whatsapp"
              initial={{ rotate: 90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: -90, opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-7 w-7 sm:h-8 sm:w-8"
              >
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
              </svg>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Pulse Animation */}
        {showPulse && !isExpanded && (
          <>
            <span className="absolute inset-0 rounded-full bg-[#25D366] animate-ping opacity-30" />
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center text-[10px] font-bold">
              1
            </span>
          </>
        )}
      </motion.button>

      {/* Tooltip on hover */}
      {!isExpanded && (
        <motion.div
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          className="absolute right-full mr-3 top-1/2 -translate-y-1/2 hidden sm:block"
        >
          <div className="bg-card border border-border px-3 py-2 rounded-lg shadow-lg whitespace-nowrap">
            <p className="text-sm font-medium">Chat with us!</p>
            <p className="text-xs text-muted-foreground">We reply instantly</p>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default WhatsAppFloatingButton;
