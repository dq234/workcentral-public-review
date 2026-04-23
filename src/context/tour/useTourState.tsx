
import { useState } from 'react';

export const useTourState = () => {
  console.log('useTourState: Initializing tour state');
  
  const [isActive, setIsActive] = useState(false);
  const [currentTourId, setCurrentTourId] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [completedTours, setCompletedTours] = useState<string[]>([]);

  console.log('useTourState: State initialized successfully');

  return {
    isActive,
    setIsActive,
    currentTourId,
    setCurrentTourId,
    currentStep,
    setCurrentStep,
    completedTours,
    setCompletedTours
  };
};
