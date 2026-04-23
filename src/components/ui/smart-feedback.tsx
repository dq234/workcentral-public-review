import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { CheckCircle, AlertCircle, Info, XCircle, Loader2 } from 'lucide-react';

// Smart Loading States
interface SmartLoadingProps {
  loading?: boolean;
  children: React.ReactNode;
  skeleton?: boolean;
  skeletonLines?: number;
  className?: string;
}

export const SmartLoading: React.FC<SmartLoadingProps> = ({
  loading = false,
  children,
  skeleton = false,
  skeletonLines = 3,
  className
}) => {
  if (loading && skeleton) {
    return (
      <div className={cn("animate-pulse space-y-3", className)}>
        {Array.from({ length: skeletonLines }).map((_, i) => (
          <div
            key={i}
            className={cn(
              "h-4 bg-muted rounded",
              i === skeletonLines - 1 ? "w-3/4" : "w-full"
            )}
          />
        ))}
      </div>
    );
  }

  if (loading) {
    return (
      <div className={cn("flex items-center justify-center p-4", className)}>
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
        <span className="ml-2 text-muted-foreground">Loading...</span>
      </div>
    );
  }

  return <>{children}</>;
};

// Progress Indicator with smooth animations
interface SmartProgressProps {
  value: number;
  max?: number;
  showPercentage?: boolean;
  className?: string;
  animated?: boolean;
  gradient?: boolean;
}

export const SmartProgress: React.FC<SmartProgressProps> = ({
  value,
  max = 100,
  showPercentage = true,
  className,
  animated = true,
  gradient = false
}) => {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);

  return (
    <div className={cn("space-y-2", className)}>
      {showPercentage && (
        <div className="flex justify-between items-center text-sm">
          <span className="text-muted-foreground">Progress</span>
          <motion.span
            key={percentage}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="font-medium"
          >
            {Math.round(percentage)}%
          </motion.span>
        </div>
      )}
      <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
        <motion.div
          className={cn(
            "h-full rounded-full",
            gradient 
              ? "bg-gradient-to-r from-primary to-secondary" 
              : "bg-primary"
          )}
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ 
            duration: animated ? 0.8 : 0,
            ease: "easeOut"
          }}
        />
      </div>
    </div>
  );
};

// Toast Notification System
type ToastType = 'success' | 'error' | 'warning' | 'info';

interface Toast {
  id: string;
  type: ToastType;
  message: string;
  duration?: number;
}

interface SmartToastProps extends Toast {
  onClose: (id: string) => void;
}

const SmartToast: React.FC<SmartToastProps> = ({
  id,
  type,
  message,
  duration = 5000,
  onClose
}) => {
  useEffect(() => {
    const timer = setTimeout(() => onClose(id), duration);
    return () => clearTimeout(timer);
  }, [id, duration, onClose]);

  const icons = {
    success: CheckCircle,
    error: XCircle,
    warning: AlertCircle,
    info: Info
  };

  const styles = {
    success: "bg-green-50 text-green-800 border-green-200",
    error: "bg-red-50 text-red-800 border-red-200",
    warning: "bg-yellow-50 text-yellow-800 border-yellow-200",
    info: "bg-blue-50 text-blue-800 border-blue-200"
  };

  const Icon = icons[type];

  return (
    <motion.div
      initial={{ opacity: 0, x: 300 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 300 }}
      className={cn(
        "flex items-center gap-3 p-4 rounded-lg border shadow-lg max-w-sm",
        styles[type]
      )}
    >
      <Icon className="w-5 h-5 flex-shrink-0" />
      <p className="flex-1 text-sm font-medium">{message}</p>
      <button
        onClick={() => onClose(id)}
        className="flex-shrink-0 opacity-70 hover:opacity-100 transition-opacity"
      >
        <XCircle className="w-4 h-4" />
      </button>
    </motion.div>
  );
};

// Toast Provider
interface ToastContextType {
  showToast: (type: ToastType, message: string, duration?: number) => void;
}

const ToastContext = React.createContext<ToastContextType | null>(null);

export const useToast = () => {
  const context = React.useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return context;
};

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = (type: ToastType, message: string, duration?: number) => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts(prev => [...prev, { id, type, message, duration }]);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed top-4 right-4 z-50 space-y-2">
        <AnimatePresence>
          {toasts.map(toast => (
            <SmartToast
              key={toast.id}
              {...toast}
              onClose={removeToast}
            />
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
};

// Real-time Status Indicator
interface StatusIndicatorProps {
  status: 'online' | 'offline' | 'away' | 'busy';
  animated?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const StatusIndicator: React.FC<StatusIndicatorProps> = ({
  status,
  animated = true,
  size = 'md',
  className
}) => {
  const sizes = {
    sm: 'w-2 h-2',
    md: 'w-3 h-3',
    lg: 'w-4 h-4'
  };

  const colors = {
    online: 'bg-green-500',
    offline: 'bg-gray-400',
    away: 'bg-yellow-500',
    busy: 'bg-red-500'
  };

  return (
    <motion.div
      className={cn(
        "rounded-full border-2 border-background",
        sizes[size],
        colors[status],
        className
      )}
      animate={animated && status === 'online' ? { scale: [1, 1.2, 1] } : {}}
      transition={{ repeat: Infinity, duration: 2 }}
    />
  );
};

// Smart Error Boundary with recovery
interface SmartErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  onRetry?: () => void;
}

export const SmartErrorBoundary: React.FC<SmartErrorBoundaryProps> = ({
  children,
  fallback,
  onRetry
}) => {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const handleError = () => setHasError(true);
    window.addEventListener('error', handleError);
    return () => window.removeEventListener('error', handleError);
  }, []);

  if (hasError) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center justify-center p-8 text-center"
      >
        {fallback || (
          <>
            <XCircle className="w-12 h-12 text-destructive mb-4" />
            <h3 className="text-lg font-semibold mb-2">Something went wrong</h3>
            <p className="text-muted-foreground mb-4">
              We encountered an error while loading this content.
            </p>
            {onRetry && (
              <button
                onClick={() => {
                  setHasError(false);
                  onRetry();
                }}
                className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
              >
                Try Again
              </button>
            )}
          </>
        )}
      </motion.div>
    );
  }

  return <>{children}</>;
};