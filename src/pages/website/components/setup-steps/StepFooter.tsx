
import React from 'react';
import { Button } from "@/components/ui/button";
import { CardFooter } from "@/components/ui/card";
import { ArrowRight, ChevronRight } from 'lucide-react';

interface StepFooterProps {
  onNextStep: () => void;
  isFinalStep: boolean;
  currentStepId?: string;
  isLoading?: boolean;
  buttonText?: string;
}

const StepFooter: React.FC<StepFooterProps> = ({ 
  onNextStep, 
  isFinalStep, 
  currentStepId,
  isLoading = false,
  buttonText
}) => {
  const isDigitalStep = currentStepId === "digital-setup";
  
  const getButtonText = () => {
    if (buttonText) return buttonText;
    if (isFinalStep) return 'Complete Setup';
    return 'Continue';
  };

  return (
    <CardFooter className="flex justify-between border-t p-4">
      {isDigitalStep && (
        <Button variant="outline" onClick={onNextStep} disabled={isLoading}>
          Skip this step
        </Button>
      )}
      <div className={`${isDigitalStep ? '' : 'ml-auto'}`}>
        <Button onClick={onNextStep} disabled={isLoading} className="gap-2">
          {isLoading ? 'Processing...' : getButtonText()} 
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </CardFooter>
  );
};

export default StepFooter;
