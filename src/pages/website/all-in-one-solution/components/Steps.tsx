
import React from 'react';
import { cn } from '@/lib/utils';
import { CheckCircle2 } from 'lucide-react';

type Step = {
  id: string;
  title: string;
  description: string;
};

interface StepsProps {
  steps: Step[];
  currentStep: string;
  onStepChange: (stepId: string) => void;
}

export const Steps: React.FC<StepsProps> = ({ steps, currentStep, onStepChange }) => {
  const currentStepIndex = steps.findIndex(step => step.id === currentStep);
  
  const isCompleted = (stepId: string) => {
    const stepIndex = steps.findIndex(step => step.id === stepId);
    return stepIndex < currentStepIndex;
  };
  
  const isCurrent = (stepId: string) => stepId === currentStep;
  
  const isClickable = (stepId: string) => {
    const stepIndex = steps.findIndex(step => step.id === stepId);
    return stepIndex <= currentStepIndex;
  };

  return (
    <div className="w-full">
      <div className="hidden md:flex items-center justify-between">
        {steps.map((step, index) => (
          <React.Fragment key={step.id}>
            {/* Step */}
            <div className="flex flex-col items-center relative">
              <button
                onClick={() => isClickable(step.id) && onStepChange(step.id)}
                disabled={!isClickable(step.id)}
                className={cn(
                  "flex items-center justify-center w-10 h-10 rounded-full transition-colors relative z-10",
                  isCompleted(step.id) ? "bg-primary text-primary-foreground" : 
                  isCurrent(step.id) ? "bg-primary text-primary-foreground" : 
                  "bg-muted text-muted-foreground",
                  isClickable(step.id) ? "cursor-pointer hover:bg-primary/90" : "cursor-not-allowed"
                )}
              >
                {isCompleted(step.id) ? (
                  <CheckCircle2 className="h-6 w-6" />
                ) : (
                  <span>{index + 1}</span>
                )}
              </button>
              <div className="mt-2 text-center">
                <div className={cn(
                  "font-medium",
                  isCurrent(step.id) ? "text-foreground" : "text-muted-foreground"
                )}>
                  {step.title}
                </div>
                <div className="text-xs text-muted-foreground max-w-[120px]">
                  {step.description}
                </div>
              </div>
            </div>
            
            {/* Line between steps */}
            {index < steps.length - 1 && (
              <div className={cn(
                "h-0.5 w-full max-w-24 hidden md:block",
                index < currentStepIndex ? "bg-primary" : "bg-muted"
              )} />
            )}
          </React.Fragment>
        ))}
      </div>
      
      {/* Mobile steps */}
      <div className="md:hidden">
        <div className="flex justify-between mb-2">
          <span className="font-medium">Step {currentStepIndex + 1} of {steps.length}</span>
          <span className="text-muted-foreground">{steps[currentStepIndex].title}</span>
        </div>
        <div className="w-full bg-muted h-2 rounded-full overflow-hidden">
          <div 
            className="bg-primary h-full rounded-full transition-all"
            style={{ width: `${((currentStepIndex + 1) / steps.length) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
};
