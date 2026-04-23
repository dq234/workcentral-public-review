
import React from "react";
import { TourTooltip } from "./TourTooltip";
import { HighlightOverlay } from "./HighlightOverlay";
import { useProductTour } from "@/context/ProductTourContext";

export const TourController: React.FC = () => {
  // Use the hook at the top level of the component
  const tourContext = useProductTour();
  
  const { 
    isActive, 
    currentTourSet, 
    currentStep, 
    totalSteps, 
    nextStep, 
    previousStep, 
    skipTour, 
    progress 
  } = tourContext;

  if (!isActive || !currentTourSet) return null;

  const currentTourStep = currentTourSet.steps[currentStep];
  
  if (!currentTourStep) return null;

  return (
    <>
      <HighlightOverlay 
        targetElementId={currentTourStep.targetElementId} 
        isActive={isActive && !!currentTourStep.highlight} 
      />
      
      <TourTooltip
        step={currentTourStep}
        onNext={nextStep}
        onPrevious={previousStep}
        onSkip={skipTour}
        currentStep={currentStep}
        totalSteps={totalSteps}
        progress={progress}
        isFirstStep={currentStep === 0}
        isLastStep={currentStep === totalSteps - 1}
      />
    </>
  );
};
