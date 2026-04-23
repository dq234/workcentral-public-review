
import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { TourStep } from "@/context/ProductTourContext";

interface TourTooltipProps {
  step: TourStep;
  onNext: () => void;
  onPrevious: () => void;
  onSkip: () => void;
  currentStep: number;
  totalSteps: number;
  progress: number;
  isFirstStep: boolean;
  isLastStep: boolean;
}

export const TourTooltip: React.FC<TourTooltipProps> = ({
  step,
  onNext,
  onPrevious,
  onSkip,
  currentStep,
  totalSteps,
  progress,
  isFirstStep,
  isLastStep,
}) => {
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const [arrowPosition, setArrowPosition] = useState("");

  useEffect(() => {
    const positionTooltip = () => {
      const targetElement = document.getElementById(step.targetElementId);
      
      if (!targetElement) return;
      
      const rect = targetElement.getBoundingClientRect();
      const tooltipWidth = 320; // Fixed width for tooltip
      const tooltipHeight = 240; // Approximate height for tooltip
      const windowWidth = window.innerWidth;
      const windowHeight = window.innerHeight;
      
      let newPosition = { top: 0, left: 0 };
      let newArrowPosition = "";
      
      // Calculate position based on specified direction or auto-detect
      const pos = step.position || autoDetectPosition(rect, windowWidth, windowHeight, tooltipWidth, tooltipHeight);
      
      switch (pos) {
        case "top":
          newPosition = {
            top: rect.top - tooltipHeight - 10,
            left: rect.left + rect.width / 2 - tooltipWidth / 2,
          };
          newArrowPosition = "bottom";
          break;
        case "right":
          newPosition = {
            top: rect.top + rect.height / 2 - tooltipHeight / 2,
            left: rect.right + 10,
          };
          newArrowPosition = "left";
          break;
        case "bottom":
          newPosition = {
            top: rect.bottom + 10,
            left: rect.left + rect.width / 2 - tooltipWidth / 2,
          };
          newArrowPosition = "top";
          break;
        case "left":
          newPosition = {
            top: rect.top + rect.height / 2 - tooltipHeight / 2,
            left: rect.left - tooltipWidth - 10,
          };
          newArrowPosition = "right";
          break;
      }
      
      // Ensure tooltip stays within viewport
      if (newPosition.left < 10) newPosition.left = 10;
      if (newPosition.left + tooltipWidth > windowWidth - 10) {
        newPosition.left = windowWidth - tooltipWidth - 10;
      }
      
      if (newPosition.top < 10) newPosition.top = 10;
      if (newPosition.top + tooltipHeight > windowHeight - 10) {
        newPosition.top = windowHeight - tooltipHeight - 10;
      }
      
      setPosition(newPosition);
      setArrowPosition(newArrowPosition);
    };
    
    const autoDetectPosition = (
      rect: DOMRect, 
      windowWidth: number, 
      windowHeight: number,
      tooltipWidth: number,
      tooltipHeight: number
    ): 'top' | 'right' | 'bottom' | 'left' => {
      // Calculate available space in each direction
      const spaceTop = rect.top;
      const spaceRight = windowWidth - rect.right;
      const spaceBottom = windowHeight - rect.bottom;
      const spaceLeft = rect.left;
      
      // Find the direction with most space
      const spaces = [
        { direction: 'bottom', space: spaceBottom },
        { direction: 'right', space: spaceRight },
        { direction: 'left', space: spaceLeft },
        { direction: 'top', space: spaceTop }
      ];
      
      spaces.sort((a, b) => b.space - a.space);
      
      // Return the direction with most space
      return spaces[0].direction as 'top' | 'right' | 'bottom' | 'left';
    };
    
    positionTooltip();
    
    // Reposition when window resizes
    window.addEventListener('resize', positionTooltip);
    return () => window.removeEventListener('resize', positionTooltip);
  }, [step]);
  
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        transition={{ duration: 0.2 }}
        className="fixed z-50 w-80 bg-card rounded-lg shadow-lg border border-border overflow-hidden"
        style={{
          top: `${position.top}px`,
          left: `${position.left}px`,
        }}
      >
        {/* Arrow */}
        <div
          className={`absolute w-3 h-3 bg-card border-t border-l border-border transform rotate-45 ${
            arrowPosition === "top"
              ? "top-[-6px] left-1/2 ml-[-6px] border-b-0 border-r-0"
              : arrowPosition === "right"
              ? "right-[-6px] top-1/2 mt-[-6px] border-b-0 border-l-0"
              : arrowPosition === "bottom"
              ? "bottom-[-6px] left-1/2 ml-[-6px] border-t-0 border-r-0"
              : "left-[-6px] top-1/2 mt-[-6px] border-t-0 border-r-0"
          }`}
        />
        
        <div className="p-4">
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-lg font-semibold">{step.title}</h3>
            <Button
              variant="ghost"
              size="icon"
              onClick={onSkip}
              className="h-6 w-6"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          
          <div className="mb-4">
            <Progress value={progress} className="h-1" />
            <p className="text-xs text-muted-foreground text-right mt-1">
              Step {currentStep + 1} of {totalSteps}
            </p>
          </div>
          
          <p className="text-sm text-muted-foreground mb-6">
            {step.description}
          </p>
          
          <div className="flex justify-between">
            <Button
              variant="outline"
              size="sm"
              onClick={onPrevious}
              disabled={isFirstStep}
              className={isFirstStep ? "opacity-0" : ""}
            >
              <ArrowLeft className="h-4 w-4 mr-1" /> Previous
            </Button>
            
            <Button size="sm" onClick={onNext}>
              {isLastStep ? "Finish" : "Next"} <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
