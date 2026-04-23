import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { HelpCircle, X, ChevronRight, Lightbulb, BookOpen, MessageCircle } from 'lucide-react';

// Smart Tooltip with contextual information
interface SmartTooltipProps {
  content: string | React.ReactNode;
  children: React.ReactNode;
  position?: 'top' | 'bottom' | 'left' | 'right';
  trigger?: 'hover' | 'click' | 'focus';
  disabled?: boolean;
  className?: string;
}

export const SmartTooltip: React.FC<SmartTooltipProps> = ({
  content,
  children,
  position = 'top',
  trigger = 'hover',
  disabled = false,
  className
}) => {
  const [isVisible, setIsVisible] = useState(false);

  if (disabled) return <>{children}</>;

  const positions = {
    top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
    bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
    left: 'right-full top-1/2 -translate-y-1/2 mr-2',
    right: 'left-full top-1/2 -translate-y-1/2 ml-2'
  };

  const handleToggle = () => {
    if (trigger === 'click') {
      setIsVisible(!isVisible);
    }
  };

  const handleMouseEnter = () => {
    if (trigger === 'hover') {
      setIsVisible(true);
    }
  };

  const handleMouseLeave = () => {
    if (trigger === 'hover') {
      setIsVisible(false);
    }
  };

  const handleFocus = () => {
    if (trigger === 'focus') {
      setIsVisible(true);
    }
  };

  const handleBlur = () => {
    if (trigger === 'focus') {
      setIsVisible(false);
    }
  };

  return (
    <div 
      className="relative inline-block"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onFocus={handleFocus}
      onBlur={handleBlur}
      onClick={handleToggle}
    >
      {children}
      <AnimatePresence>
        {isVisible && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.15 }}
            className={cn(
              "absolute z-50 px-3 py-2 text-sm bg-popover text-popover-foreground",
              "border rounded-lg shadow-lg max-w-xs",
              positions[position],
              className
            )}
          >
            {content}
            <div 
              className={cn(
                "absolute w-2 h-2 bg-popover border rotate-45",
                {
                  'top-full left-1/2 -translate-x-1/2 -mt-1 border-r-0 border-b-0': position === 'top',
                  'bottom-full left-1/2 -translate-x-1/2 -mb-1 border-l-0 border-t-0': position === 'bottom',
                  'top-1/2 left-full -translate-y-1/2 -ml-1 border-r-0 border-t-0': position === 'left',
                  'top-1/2 right-full -translate-y-1/2 -mr-1 border-l-0 border-b-0': position === 'right'
                }
              )}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Guided Tour Component
interface TourStep {
  id: string;
  title: string;
  content: string;
  target: string; // CSS selector
  position?: 'top' | 'bottom' | 'left' | 'right';
}

interface GuidedTourProps {
  steps: TourStep[];
  isActive: boolean;
  onComplete: () => void;
  onSkip: () => void;
}

export const GuidedTour: React.FC<GuidedTourProps> = ({
  steps,
  isActive,
  onComplete,
  onSkip
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [targetElement, setTargetElement] = useState<HTMLElement | null>(null);

  useEffect(() => {
    if (isActive && steps[currentStep]) {
      const element = document.querySelector(steps[currentStep].target) as HTMLElement;
      setTargetElement(element);
      
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [currentStep, isActive, steps]);

  if (!isActive || !targetElement || !steps[currentStep]) return null;

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete();
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const step = steps[currentStep];

  return (
    <>
      {/* Overlay */}
      <div className="fixed inset-0 bg-black/50 z-40" onClick={onSkip} />
      
      {/* Tour Content */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="fixed z-50 bg-popover border rounded-lg shadow-xl p-6 max-w-sm"
        style={{
          top: targetElement.offsetTop + targetElement.offsetHeight + 10,
          left: targetElement.offsetLeft
        }}
      >
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-lg">{step.title}</h3>
          <button
            onClick={onSkip}
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        
        <p className="text-muted-foreground mb-4">{step.content}</p>
        
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">
            {currentStep + 1} of {steps.length}
          </span>
          
          <div className="flex gap-2">
            <button
              onClick={handlePrevious}
              disabled={currentStep === 0}
              className="px-3 py-1 text-sm border rounded hover:bg-accent disabled:opacity-50"
            >
              Previous
            </button>
            <button
              onClick={handleNext}
              className="px-3 py-1 text-sm bg-primary text-primary-foreground rounded hover:bg-primary/90"
            >
              {currentStep === steps.length - 1 ? 'Finish' : 'Next'}
            </button>
          </div>
        </div>
        
        {/* Progress bar */}
        <div className="mt-4 w-full bg-muted rounded-full h-1">
          <div 
            className="h-1 bg-primary rounded-full transition-all duration-300"
            style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
          />
        </div>
      </motion.div>
    </>
  );
};

// Help Widget
interface HelpWidgetProps {
  className?: string;
}

export const HelpWidget: React.FC<HelpWidgetProps> = ({ className }) => {
  const [isOpen, setIsOpen] = useState(false);

  const helpOptions = [
    {
      icon: BookOpen,
      title: 'Documentation',
      description: 'Browse our comprehensive guides',
      action: () => window.open('/docs', '_blank')
    },
    {
      icon: MessageCircle,
      title: 'Live Chat',
      description: 'Get instant help from our team',
      action: () => setIsOpen(false) // Would integrate with chat system
    },
    {
      icon: Lightbulb,
      title: 'Quick Tips',
      description: 'Learn helpful shortcuts and features',
      action: () => setIsOpen(false) // Would show tips modal
    }
  ];

  return (
    <>
      <motion.button
        className={cn(
          "fixed bottom-6 left-6 z-40 w-12 h-12 bg-primary text-primary-foreground",
          "rounded-full shadow-lg hover:shadow-xl flex items-center justify-center",
          "transition-all duration-300 touch-target",
          className
        )}
        onClick={() => setIsOpen(!isOpen)}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
      >
        <HelpCircle className="w-6 h-6" />
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <>
            <div 
              className="fixed inset-0 z-30" 
              onClick={() => setIsOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="fixed bottom-20 left-6 z-50 bg-popover border rounded-lg shadow-xl p-4 w-80"
            >
              <h3 className="font-semibold mb-3">How can we help?</h3>
              
              <div className="space-y-2">
                {helpOptions.map((option, index) => (
                  <motion.button
                    key={option.title}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    onClick={option.action}
                    className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-accent text-left transition-colors"
                  >
                    <option.icon className="w-5 h-5 text-primary flex-shrink-0" />
                    <div>
                      <div className="font-medium">{option.title}</div>
                      <div className="text-sm text-muted-foreground">{option.description}</div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-muted-foreground ml-auto" />
                  </motion.button>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

// Contextual Hints
interface ContextualHintProps {
  hint: string;
  show: boolean;
  target?: string;
  onDismiss: () => void;
}

export const ContextualHint: React.FC<ContextualHintProps> = ({
  hint,
  show,
  target,
  onDismiss
}) => {
  const [position, setPosition] = useState({ top: 0, left: 0 });

  useEffect(() => {
    if (show && target) {
      const element = document.querySelector(target) as HTMLElement;
      if (element) {
        const rect = element.getBoundingClientRect();
        setPosition({
          top: rect.bottom + 10,
          left: rect.left
        });
      }
    }
  }, [show, target]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="fixed z-50 bg-info text-info-foreground border rounded-lg shadow-lg p-3 max-w-xs"
          style={{ top: position.top, left: position.left }}
        >
          <div className="flex items-start gap-2">
            <Lightbulb className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <p className="text-sm">{hint}</p>
            </div>
            <button
              onClick={onDismiss}
              className="text-info-foreground/70 hover:text-info-foreground"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};