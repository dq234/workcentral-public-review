import React from 'react';
import { cn } from '@/lib/utils';
import { CheckCircle, Circle, Clock, ArrowRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export interface NextStep {
  id: string;
  label: string;
  description?: string;
  icon?: React.ReactNode;
  status: 'complete' | 'current' | 'upcoming';
  estimatedTime?: string;
}

interface NextStepsPanelProps {
  title?: string;
  steps: NextStep[];
  variant?: 'default' | 'compact' | 'timeline';
  className?: string;
}

// UX-JOURNEY: shared | meeting_room | private_office | virtual_office
// Added: NextStepsPanel - shows clear progression and what happens next

export const NextStepsPanel: React.FC<NextStepsPanelProps> = ({
  title = "What happens next?",
  steps,
  variant = 'default',
  className
}) => {
  const getStatusIcon = (status: NextStep['status']) => {
    switch (status) {
      case 'complete':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'current':
        return <Circle className="h-5 w-5 text-primary fill-primary/20" />;
      case 'upcoming':
        return <Circle className="h-5 w-5 text-muted-foreground" />;
    }
  };

  if (variant === 'compact') {
    return (
      <div className={cn("space-y-2", className)}>
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
        <div className="flex items-center gap-2 flex-wrap">
          {steps.map((step, index) => (
            <React.Fragment key={step.id}>
              <div className={cn(
                "flex items-center gap-1.5 text-sm px-2 py-1 rounded-md",
                step.status === 'complete' && "bg-green-50 text-green-700 dark:bg-green-900/20",
                step.status === 'current' && "bg-primary/10 text-primary font-medium",
                step.status === 'upcoming' && "text-muted-foreground"
              )}>
                {getStatusIcon(step.status)}
                <span>{step.label}</span>
              </div>
              {index < steps.length - 1 && (
                <ArrowRight className="h-4 w-4 text-muted-foreground/50" />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>
    );
  }

  if (variant === 'timeline') {
    return (
      <Card className={className}>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative">
            {/* Vertical line */}
            <div className="absolute left-[11px] top-0 bottom-0 w-0.5 bg-border" />
            
            <div className="space-y-4">
              {steps.map((step, index) => (
                <div key={step.id} className="relative flex gap-4">
                  <div className="relative z-10 bg-background">
                    {getStatusIcon(step.status)}
                  </div>
                  <div className="flex-1 pb-4">
                    <div className="flex items-center gap-2">
                      <p className={cn(
                        "font-medium text-sm",
                        step.status === 'complete' && "text-green-700 dark:text-green-400",
                        step.status === 'current' && "text-primary",
                        step.status === 'upcoming' && "text-muted-foreground"
                      )}>
                        {step.label}
                      </p>
                      {step.estimatedTime && (
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          {step.estimatedTime}
                        </span>
                      )}
                    </div>
                    {step.description && (
                      <p className="text-sm text-muted-foreground mt-0.5">{step.description}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Default - numbered list
  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Clock className="h-4 w-4 text-muted-foreground" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ol className="space-y-3">
          {steps.map((step, index) => (
            <li key={step.id} className="flex items-start gap-3">
              <div className={cn(
                "flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium",
                step.status === 'complete' && "bg-green-100 text-green-700 dark:bg-green-900/30",
                step.status === 'current' && "bg-primary text-primary-foreground",
                step.status === 'upcoming' && "bg-muted text-muted-foreground"
              )}>
                {step.status === 'complete' ? '✓' : index + 1}
              </div>
              <div className="flex-1 min-w-0">
                <p className={cn(
                  "text-sm",
                  step.status === 'complete' && "text-muted-foreground line-through",
                  step.status === 'current' && "font-medium",
                  step.status === 'upcoming' && "text-muted-foreground"
                )}>
                  {step.label}
                </p>
                {step.description && step.status !== 'complete' && (
                  <p className="text-xs text-muted-foreground mt-0.5">{step.description}</p>
                )}
              </div>
            </li>
          ))}
        </ol>
      </CardContent>
    </Card>
  );
};

export default NextStepsPanel;
