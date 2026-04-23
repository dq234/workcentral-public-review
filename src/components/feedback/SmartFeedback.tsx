import React, { useState, useEffect } from 'react';
import { CheckCircle2, AlertCircle, XCircle, Info, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

interface SmartFeedbackProps {
  type?: 'success' | 'error' | 'warning' | 'info' | 'loading';
  title?: string;
  message: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  dismissible?: boolean;
  autoHide?: boolean;
  duration?: number;
  className?: string;
}

const SmartFeedback: React.FC<SmartFeedbackProps> = ({
  type = 'info',
  title,
  message,
  action,
  dismissible = true,
  autoHide = false,
  duration = 5000,
  className
}) => {
  const [isVisible, setIsVisible] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    if (autoHide && duration > 0) {
      const timer = setTimeout(() => {
        setIsVisible(false);
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [autoHide, duration]);

  const icons = {
    success: CheckCircle2,
    error: XCircle,
    warning: AlertCircle,
    info: Info,
    loading: Loader2
  };

  const styles = {
    success: 'bg-success/10 text-success border-success/20',
    error: 'bg-destructive/10 text-destructive border-destructive/20',
    warning: 'bg-warning/10 text-warning border-warning/20',
    info: 'bg-info/10 text-info border-info/20',
    loading: 'bg-muted/50 text-muted-foreground border-muted/20'
  };

  const Icon = icons[type];

  if (!isVisible) return null;

  return (
    <div
      className={cn(
        "flex items-start gap-3 p-4 rounded-lg border transition-all duration-300 ease-in-out",
        styles[type],
        className
      )}
      role="alert"
      aria-live="polite"
    >
      <Icon 
        className={cn(
          "h-5 w-5 flex-shrink-0 mt-0.5",
          type === 'loading' && "animate-spin"
        )} 
      />
      
      <div className="flex-1 min-w-0">
        {title && (
          <h4 className="font-medium text-sm mb-1">
            {title}
          </h4>
        )}
        <p className="text-sm opacity-90">
          {message}
        </p>
        
        {action && (
          <button
            onClick={action.onClick}
            className="mt-2 text-xs font-medium underline underline-offset-2 hover:no-underline transition-all duration-200"
          >
            {action.label}
          </button>
        )}
      </div>
      
      {dismissible && (
        <button
          onClick={() => setIsVisible(false)}
          className="text-current opacity-50 hover:opacity-100 transition-opacity duration-200 p-1 -mr-1"
          aria-label="Dismiss"
        >
          <XCircle className="h-4 w-4" />
        </button>
      )}
    </div>
  );
};

// Toast integration
export const useSmartFeedback = () => {
  const { toast } = useToast();

  const showFeedback = (props: Omit<SmartFeedbackProps, 'className'>) => {
    toast({
      description: (
        <SmartFeedback 
          {...props} 
          dismissible={false}
          className="border-0 bg-transparent p-0"
        />
      ),
    });
  };

  return {
    success: (message: string, title?: string, action?: SmartFeedbackProps['action']) =>
      showFeedback({ type: 'success', message, title, action }),
    
    error: (message: string, title?: string, action?: SmartFeedbackProps['action']) =>
      showFeedback({ type: 'error', message, title, action }),
    
    warning: (message: string, title?: string, action?: SmartFeedbackProps['action']) =>
      showFeedback({ type: 'warning', message, title, action }),
    
    info: (message: string, title?: string, action?: SmartFeedbackProps['action']) =>
      showFeedback({ type: 'info', message, title, action }),
    
    loading: (message: string, title?: string) =>
      showFeedback({ type: 'loading', message, title }),

    custom: showFeedback
  };
};

export default SmartFeedback;