
import React, { createContext, useContext, useMemo, useState, useCallback } from 'react';
import { TourStep, TourSet, defaultTours } from './tour/tourData';
import { useTourPersistence } from './tour/useTourPersistence';

type ProductTourContextType = {
  isActive: boolean;
  startTour: (tourId: string) => void;
  endTour: () => void;
  currentStep: number;
  totalSteps: number;
  nextStep: () => void;
  previousStep: () => void;
  skipTour: () => void;
  progress: number;
  currentTourSet: TourSet | null;
  completedTours: string[];
  markTourAsCompleted: (tourId: string) => Promise<void>;
};

const ProductTourContext = createContext<ProductTourContextType | undefined>(undefined);

export const ProductTourProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  console.log('ProductTourProvider: Rendering');
  
  // Initialize state with proper React hooks
  const [isActive, setIsActive] = React.useState(false);
  const [currentTourId, setCurrentTourId] = React.useState<string | null>(null);
  const [currentStep, setCurrentStep] = React.useState(0);
  const [completedTours, setCompletedTours] = React.useState<string[]>([]);

  // Get tours data
  const tours = React.useMemo(() => defaultTours, []);
  
  // Use the persistence hook safely
  const { markTourAsCompleted } = useTourPersistence(completedTours, setCompletedTours);

  // Compute current tour set
  const currentTourSet = React.useMemo(() => {
    if (!currentTourId) return null;
    return tours.find(tour => tour.id === currentTourId) || null;
  }, [currentTourId, tours]);
  
  const totalSteps = currentTourSet ? currentTourSet.steps.length : 0;
  const progress = totalSteps > 0 ? ((currentStep + 1) / totalSteps) * 100 : 0;

  // Tour control functions
  const startTour = React.useCallback((tourId: string) => {
    console.log('Starting tour:', tourId);
    const tour = tours.find(t => t.id === tourId);
    if (!tour) {
      console.error(`Tour with ID ${tourId} not found`);
      return;
    }

    setCurrentTourId(tourId);
    setCurrentStep(0);
    setIsActive(true);
  }, [tours]);

  const endTour = React.useCallback(() => {
    console.log('Ending tour');
    setIsActive(false);
    setCurrentTourId(null);
    setCurrentStep(0);
  }, []);

  const nextStep = React.useCallback(() => {
    if (currentTourSet && currentStep < totalSteps - 1) {
      setCurrentStep(prevStep => prevStep + 1);
    } else {
      if (currentTourId) {
        markTourAsCompleted(currentTourId);
      }
      endTour();
    }
  }, [currentTourSet, currentStep, totalSteps, currentTourId, markTourAsCompleted, endTour]);

  const previousStep = React.useCallback(() => {
    if (currentStep > 0) {
      setCurrentStep(prevStep => prevStep - 1);
    }
  }, [currentStep]);

  const skipTour = React.useCallback(() => {
    console.log('Skipping tour');
    endTour();
  }, [endTour]);

  // Memoize context value to prevent unnecessary re-renders
  const contextValue = React.useMemo(() => ({
    isActive,
    startTour,
    endTour,
    currentStep,
    totalSteps,
    nextStep,
    previousStep,
    skipTour,
    progress,
    currentTourSet,
    completedTours,
    markTourAsCompleted
  }), [
    isActive,
    startTour,
    endTour,
    currentStep,
    totalSteps,
    nextStep,
    previousStep,
    skipTour,
    progress,
    currentTourSet,
    completedTours,
    markTourAsCompleted
  ]);

  console.log('ProductTourProvider: Context value created', contextValue);

  return (
    <ProductTourContext.Provider value={contextValue}>
      {children}
    </ProductTourContext.Provider>
  );
};

export const useProductTour = () => {
  const context = useContext(ProductTourContext);
  if (context === undefined) {
    throw new Error('useProductTour must be used within a ProductTourProvider');
  }
  return context;
};

export type { TourStep, TourSet };
