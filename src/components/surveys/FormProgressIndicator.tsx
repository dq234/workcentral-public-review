import React from 'react';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent } from '@/components/ui/card';
import { Clock, Save, CheckCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface FormProgressIndicatorProps {
  currentStep: number;
  totalSteps: number;
  completionPercentage: number;
  estimatedTimeRemaining: number;
  lastSaved?: Date | null;
  stepTitles: string[];
  className?: string;
}

const FormProgressIndicator: React.FC<FormProgressIndicatorProps> = ({
  currentStep,
  totalSteps,
  completionPercentage,
  estimatedTimeRemaining,
  lastSaved,
  stepTitles,
  className = ""
}) => {
  const formatTimeAgo = (date: Date) => {
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
    
    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return date.toLocaleDateString();
  };

  return (
    <Card className={`bg-gradient-to-r from-primary/5 to-secondary/5 border-primary/20 ${className}`}>
      <CardContent className="p-6">
        <div className="space-y-4">
          {/* Progress Bar */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <h3 className="font-semibold text-foreground">
                Step {currentStep + 1} of {totalSteps}: {stepTitles[currentStep]}
              </h3>
              <Badge variant="secondary" className="bg-primary/10 text-primary">
                {completionPercentage}%
              </Badge>
            </div>
            <Progress value={completionPercentage} className="h-2" />
          </div>

          {/* Step Indicators */}
          <div className="flex justify-between items-center">
            <div className="flex space-x-2">
              {Array.from({ length: totalSteps }, (_, index) => (
                <div
                  key={index}
                  className={`w-3 h-3 rounded-full transition-colors ${
                    index < currentStep
                      ? 'bg-green-500'
                      : index === currentStep
                      ? 'bg-primary'
                      : 'bg-muted'
                  }`}
                />
              ))}
            </div>

            {/* Time & Save Info */}
            <div className="flex items-center space-x-4 text-sm text-muted-foreground">
              {estimatedTimeRemaining > 0 && (
                <div className="flex items-center space-x-1">
                  <Clock className="w-4 h-4" />
                  <span>~{estimatedTimeRemaining}m left</span>
                </div>
              )}
              
              {lastSaved && (
                <div className="flex items-center space-x-1">
                  <Save className="w-4 h-4 text-green-600" />
                  <span>Saved {formatTimeAgo(lastSaved)}</span>
                </div>
              )}
            </div>
          </div>

          {/* Step Completion Status */}
          <div className="flex flex-wrap gap-1">
            {stepTitles.map((title, index) => (
              <Badge
                key={index}
                variant={
                  index < currentStep
                    ? 'default'
                    : index === currentStep
                    ? 'secondary'
                    : 'outline'
                }
                className={`text-xs ${
                  index < currentStep
                    ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                    : index === currentStep
                    ? 'bg-primary/10 text-primary'
                    : ''
                }`}
              >
                {index < currentStep && <CheckCircle className="w-3 h-3 mr-1" />}
                {title}
              </Badge>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default FormProgressIndicator;