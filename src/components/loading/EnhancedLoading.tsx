import React from 'react';
import { Loader2, Zap, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LoadingProps {
  variant?: 'default' | 'skeleton' | 'pulse' | 'dots' | 'progress';
  size?: 'sm' | 'md' | 'lg';
  message?: string;
  progress?: number;
  className?: string;
  fullScreen?: boolean;
}

export const EnhancedLoading: React.FC<LoadingProps> = ({
  variant = 'default',
  size = 'md',
  message,
  progress,
  className,
  fullScreen = false
}) => {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8'
  };

  const containerClasses = cn(
    'flex items-center justify-center',
    fullScreen && 'min-h-screen bg-background/80 backdrop-blur-sm',
    className
  );

  const LoadingSpinner = () => (
    <div className="flex flex-col items-center gap-3 animate-fade-in">
      <Loader2 className={cn(sizeClasses[size], 'animate-spin text-primary')} />
      {message && (
        <p className="text-sm text-muted-foreground animate-pulse" role="status" aria-live="polite">
          {message}
        </p>
      )}
    </div>
  );

  const SkeletonLoader = () => (
    <div className="space-y-3 animate-fade-in" role="status" aria-label="Loading content">
      <div className="h-4 bg-muted rounded animate-pulse" />
      <div className="h-4 bg-muted rounded animate-pulse w-3/4" />
      <div className="h-4 bg-muted rounded animate-pulse w-1/2" />
      {message && (
        <p className="text-xs text-muted-foreground mt-2">{message}</p>
      )}
    </div>
  );

  const PulseLoader = () => (
    <div className="flex flex-col items-center gap-3 animate-fade-in">
      <div className={cn(
        sizeClasses[size],
        'rounded-full bg-primary animate-pulse'
      )} />
      {message && (
        <p className="text-sm text-muted-foreground" role="status" aria-live="polite">
          {message}
        </p>
      )}
    </div>
  );

  const DotsLoader = () => (
    <div className="flex flex-col items-center gap-3 animate-fade-in">
      <div className="flex space-x-1">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className={cn(
              'rounded-full bg-primary',
              size === 'sm' ? 'w-1 h-1' : size === 'md' ? 'w-2 h-2' : 'w-3 h-3'
            )}
            style={{
              animation: `pulse 1.4s ease-in-out ${i * 0.2}s infinite`
            }}
          />
        ))}
      </div>
      {message && (
        <p className="text-sm text-muted-foreground" role="status" aria-live="polite">
          {message}
        </p>
      )}
    </div>
  );

  const ProgressLoader = () => (
    <div className="flex flex-col items-center gap-3 animate-fade-in w-full max-w-xs">
      <div className="flex items-center gap-2">
        <Zap className={cn(sizeClasses[size], 'text-primary animate-pulse')} />
        {progress !== undefined && (
          <span className="text-sm font-medium">{Math.round(progress)}%</span>
        )}
      </div>
      
      <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
        <div 
          className="h-full bg-gradient-to-r from-primary to-primary-foreground transition-all duration-300 ease-out"
          style={{ 
            width: progress !== undefined ? `${progress}%` : '30%',
            animation: progress === undefined ? 'pulse 2s ease-in-out infinite' : undefined
          }}
        />
      </div>
      
      {message && (
        <p className="text-sm text-muted-foreground text-center" role="status" aria-live="polite">
          {message}
        </p>
      )}
    </div>
  );

  const renderLoader = () => {
    switch (variant) {
      case 'skeleton':
        return <SkeletonLoader />;
      case 'pulse':
        return <PulseLoader />;
      case 'dots':
        return <DotsLoader />;
      case 'progress':
        return <ProgressLoader />;
      default:
        return <LoadingSpinner />;
    }
  };

  return (
    <div className={containerClasses}>
      {renderLoader()}
    </div>
  );
};

// Specific loading components for common use cases
export const PageLoading: React.FC<{ message?: string }> = ({ message = "Loading page..." }) => (
  <EnhancedLoading 
    variant="default" 
    size="lg" 
    message={message} 
    fullScreen 
    className="fixed inset-0 z-50"
  />
);

export const ComponentLoading: React.FC<{ message?: string }> = ({ message }) => (
  <EnhancedLoading 
    variant="dots" 
    size="sm" 
    message={message}
    className="py-8"
  />
);

export const FormLoading: React.FC<{ progress?: number }> = ({ progress }) => (
  <EnhancedLoading 
    variant="progress" 
    size="md" 
    progress={progress}
    message={progress !== undefined ? "Processing..." : "Submitting..."}
    className="py-4"
  />
);

export const ContentLoading: React.FC = () => (
  <EnhancedLoading 
    variant="skeleton" 
    className="p-4"
  />
);