import React from 'react';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, Clock, Save, Wifi, WifiOff } from 'lucide-react';
import { cn } from '@/lib/utils';

interface EnhancedProgressProps {
  currentStep: number;
  totalSteps: number;
  completedSteps: boolean[];
  stepNames: string[];
  estimatedTimeRemaining: number;
  lastSaved?: Date | null;
  isAutoSaving?: boolean;
  hasUnsavedChanges?: boolean;
  className?: string;
  onStepClick?: (step: number) => void;
}

export const EnhancedProgress: React.FC<EnhancedProgressProps> = ({
  currentStep,
  totalSteps,
  completedSteps,
  stepNames,
  estimatedTimeRemaining,
  lastSaved,
  isAutoSaving = false,
  hasUnsavedChanges = false,
  className,
  onStepClick
}) => {
  const overallProgress = ((currentStep + 1) / totalSteps) * 100;
  const completedCount = completedSteps.filter(Boolean).length;

  const formatTimeRemaining = (minutes: number): string => {
    if (minutes < 1) return '< 1 min';
    if (minutes < 60) return `${Math.round(minutes)} min`;
    const hours = Math.floor(minutes / 60);
    const mins = Math.round(minutes % 60);
    return `${hours}h ${mins}m`;
  };

  const formatLastSaved = (date: Date): string => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (minutes < 1440) return `${Math.floor(minutes / 60)}h ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className={cn("space-y-6", className)}>
      {/* Header with Status Indicators */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-1">
          <h3 className="text-lg font-semibold">
            Step {currentStep + 1} of {totalSteps}: {stepNames[currentStep]}
          </h3>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <CheckCircle2 className="h-4 w-4" />
              {completedCount} of {totalSteps} completed
            </span>
            {estimatedTimeRemaining > 0 && (
              <span className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                {formatTimeRemaining(estimatedTimeRemaining)} remaining
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Auto-save Status */}
          <div className="flex items-center gap-1 text-xs">
            {isAutoSaving ? (
              <>
                <Save className="h-3 w-3 animate-pulse" />
                <span className="text-blue-600">Saving...</span>
              </>
            ) : hasUnsavedChanges ? (
              <>
                <WifiOff className="h-3 w-3" />
                <span className="text-amber-600">Unsaved changes</span>
              </>
            ) : lastSaved ? (
              <>
                <Wifi className="h-3 w-3" />
                <span className="text-green-600">Saved {formatLastSaved(lastSaved)}</span>
              </>
            ) : null}
          </div>

          {/* Overall Progress Badge */}
          <Badge variant="secondary" className="text-xs">
            {Math.round(overallProgress)}% Complete
          </Badge>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="space-y-2">
        <Progress value={overallProgress} className="h-2" />
        <div className="text-xs text-muted-foreground text-center">
          {Math.round(overallProgress)}% of form completed
        </div>
      </div>

      {/* Step Navigation */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
        {stepNames.map((name, index) => {
          const isCompleted = completedSteps[index];
          const isCurrent = index === currentStep;
          const isAccessible = index <= currentStep || isCompleted;

          return (
            <button
              key={index}
              onClick={() => onStepClick && isAccessible && onStepClick(index)}
              disabled={!isAccessible || !onStepClick}
              className={cn(
                "p-2 text-xs rounded-md border transition-all duration-200",
                "flex flex-col items-center gap-1 min-h-[60px]",
                isCurrent && "border-primary bg-primary/5 text-primary",
                isCompleted && !isCurrent && "border-green-200 bg-green-50 text-green-700",
                !isCompleted && !isCurrent && "border-muted-foreground/20 bg-muted/30 text-muted-foreground",
                isAccessible && onStepClick && "hover:border-primary/50 cursor-pointer",
                !isAccessible && "opacity-50 cursor-not-allowed"
              )}
            >
              <div className={cn(
                "w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium",
                isCurrent && "bg-primary text-primary-foreground",
                isCompleted && !isCurrent && "bg-green-500 text-white",
                !isCompleted && !isCurrent && "bg-muted-foreground/20"
              )}>
                {isCompleted ? (
                  <CheckCircle2 className="h-3 w-3" />
                ) : (
                  index + 1
                )}
              </div>
              <span className="text-center leading-tight">{name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};