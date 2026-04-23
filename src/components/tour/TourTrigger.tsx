
import React from "react";
import { Button } from "@/components/ui/button";
import { HelpCircle } from "lucide-react";
import { 
  Popover,
  PopoverContent,
  PopoverTrigger 
} from "@/components/ui/popover";
import { useProductTour } from "@/context/ProductTourContext";

interface TourTriggerProps {
  tourId: string;
  buttonText?: string;
  icon?: React.ReactNode;
  variant?: "default" | "outline" | "ghost";
  size?: "sm" | "default" | "lg";
}

export const TourTrigger: React.FC<TourTriggerProps> = ({
  tourId,
  buttonText = "Start Tour",
  icon = <HelpCircle className="h-4 w-4" />,
  variant = "outline",
  size = "sm"
}) => {
  const { startTour, completedTours } = useProductTour();
  const hasCompletedTour = completedTours.includes(tourId);

  return (
    <Button 
      variant={variant} 
      size={size} 
      onClick={() => startTour(tourId)}
      className={`gap-2 ${hasCompletedTour ? "" : "animate-pulse"}`}
    >
      {icon}
      {buttonText}
      {!hasCompletedTour && (
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
        </span>
      )}
    </Button>
  );
};

export const TourHelpMenu: React.FC = () => {
  const { startTour, completedTours } = useProductTour();
  
  const availableTours = [
    { id: 'dashboard-tour', name: 'Dashboard Tour' },
    { id: 'workspace-tour', name: 'Workspace Tour' }
  ];

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon">
          <HelpCircle className="h-5 w-5" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-56 p-2">
        <div className="space-y-1">
          <h4 className="text-sm font-medium px-2 py-1.5">Interactive Tours</h4>
          {availableTours.map(tour => (
            <Button
              key={tour.id}
              variant="ghost"
              size="sm"
              className="w-full justify-start gap-2 relative"
              onClick={() => startTour(tour.id)}
            >
              <span>{tour.name}</span>
              {!completedTours.includes(tour.id) && (
                <span className="absolute right-2 top-1/2 -translate-y-1/2 flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                </span>
              )}
            </Button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
};
