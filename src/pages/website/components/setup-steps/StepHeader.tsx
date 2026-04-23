
import React from 'react';
import { CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Check } from 'lucide-react';
import { SetupStep } from '../../types/business-setup';

interface StepHeaderProps {
  step: SetupStep;
  stepIndex: number;
}

const StepHeader: React.FC<StepHeaderProps> = ({ step, stepIndex }) => {
  return (
    <CardHeader className="bg-muted/30">
      <div className="flex items-center gap-4">
        <div className={`w-8 h-8 rounded-full flex items-center justify-center 
          ${step.completed ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
          {step.completed ? <Check className="h-4 w-4" /> : stepIndex + 1}
        </div>
        <div>
          <CardTitle>{step.title || "Untitled Step"}</CardTitle>
          <CardDescription>{step.description || ""}</CardDescription>
        </div>
      </div>
    </CardHeader>
  );
};

export default StepHeader;
