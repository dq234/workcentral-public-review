
import { useCallback } from 'react';
import { toast } from "sonner";
import { TourSet } from './tourData';

export const useTourActions = (
  tours: TourSet[],
  setCurrentTourId: React.Dispatch<React.SetStateAction<string | null>>,
  setCurrentStep: React.Dispatch<React.SetStateAction<number>>,
  setIsActive: React.Dispatch<React.SetStateAction<boolean>>,
  currentTourSet: TourSet | null,
  currentStep: number,
  totalSteps: number,
  currentTourId: string | null,
  markTourAsCompleted: (tourId: string) => Promise<void>
) => {
  const startTour = useCallback((tourId: string) => {
    const tour = tours.find(t => t.id === tourId);
    if (!tour) {
      console.error(`Tour with ID ${tourId} not found`);
      return;
    }

    setCurrentTourId(tourId);
    setCurrentStep(0);
    setIsActive(true);
    
    toast.info(`Starting ${tour.name}`, {
      description: "Follow along to learn about key features"
    });
  }, [tours, setCurrentTourId, setCurrentStep, setIsActive]);

  const endTour = useCallback(() => {
    setIsActive(false);
    setCurrentTourId(null);
    setCurrentStep(0);
  }, [setIsActive, setCurrentTourId, setCurrentStep]);

  const nextStep = useCallback(() => {
    if (currentTourSet && currentStep < totalSteps - 1) {
      setCurrentStep(prevStep => prevStep + 1);
    } else {
      if (currentTourId) {
        markTourAsCompleted(currentTourId);
      }
      endTour();
      toast.success("Tour completed!");
    }
  }, [currentTourSet, currentStep, totalSteps, currentTourId, markTourAsCompleted, endTour, setCurrentStep]);

  const previousStep = useCallback(() => {
    if (currentStep > 0) {
      setCurrentStep(prevStep => prevStep - 1);
    }
  }, [currentStep, setCurrentStep]);

  const skipTour = useCallback(() => {
    endTour();
    toast.info("Tour skipped", {
      description: "You can restart the tour anytime from the help menu"
    });
  }, [endTour]);

  return {
    startTour,
    endTour,
    nextStep,
    previousStep,
    skipTour
  };
};
