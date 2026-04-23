
import React from "react";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

interface StepNavigationProps {
  currentStep: number;
  onNext: () => void;
  onBack: () => void;
}

const StepNavigation: React.FC<StepNavigationProps> = ({ 
  currentStep, 
  onNext, 
  onBack 
}) => {
  return (
    <div className="flex justify-between p-8">
      <Button
        variant="outline"
        onClick={onBack}
        disabled={currentStep === 1}
        className="flex items-center gap-2"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </Button>
      <Button onClick={onNext}>
        {currentStep === 3 ? "Complete Setup" : "Next"}
      </Button>
    </div>
  );
};

export default StepNavigation;
