
import React from "react";
import { Progress } from "@/components/ui/progress";
import { Check } from "lucide-react";

interface VirtualOfficeStepsProps {
  currentStep: number;
  progress: number;
}

const VirtualOfficeSteps: React.FC<VirtualOfficeStepsProps> = ({
  currentStep,
  progress,
}) => {
  const steps = [
    { id: 1, name: "Select Plan" },
    { id: 2, name: "Business Details" },
    { id: 3, name: "Verification" },
    { id: 4, name: "Review" },
  ];

  return (
    <div className="mb-8">
      <Progress value={progress} className="h-2 mb-6" />
      <div className="flex justify-between">
        {steps.map((step) => (
          <div
            key={step.id}
            className={`flex flex-col items-center ${
              currentStep >= step.id ? "text-primary" : "text-muted-foreground"
            }`}
          >
            <div
              className={`flex items-center justify-center h-8 w-8 rounded-full mb-2 ${
                currentStep > step.id
                  ? "bg-primary text-primary-foreground"
                  : currentStep === step.id
                  ? "border-2 border-primary text-primary"
                  : "border border-muted-foreground/30 text-muted-foreground"
              }`}
            >
              {currentStep > step.id ? (
                <Check className="h-4 w-4" />
              ) : (
                step.id
              )}
            </div>
            <span className="text-xs text-center">{step.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default VirtualOfficeSteps;
