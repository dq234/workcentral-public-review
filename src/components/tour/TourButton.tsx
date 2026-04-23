
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { 
  Popover,
  PopoverContent,
  PopoverTrigger 
} from "@/components/ui/popover";
import { HelpCircle, PlayCircle } from "lucide-react";
import { PlaygroundModal } from "./PlaygroundModal";

// Safely get the tour context
const getTourContext = () => {
  try {
    // Use dynamic import instead of require for better ES module compatibility
    return null; // Temporarily disable tour functionality
  } catch (error) {
    return null;
  }
};

export const TourButton: React.FC = () => {
  const [isPlaygroundOpen, setIsPlaygroundOpen] = useState(false);
  const tourContext = getTourContext();
  
  // If context is not available, show a simplified help button
  if (!tourContext) {
    return (
      <Button variant="outline" size="sm" className="gap-2">
        <HelpCircle className="h-4 w-4" />
        Help
      </Button>
    );
  }
  
  const { startTour, completedTours } = tourContext;
  
  const availableTours = [
    { id: 'dashboard-tour', name: 'Dashboard Tour', description: 'Learn the basics of navigating the dashboard' },
    { id: 'workspace-tour', name: 'Workspace Tour', description: 'Discover workspace collaboration features' }
  ];

  return (
    <>
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" size="sm" className="gap-2">
            <HelpCircle className="h-4 w-4" />
            Help & Tours
            {completedTours.length < availableTours.length && (
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-80">
          <div className="space-y-4">
            <div>
              <h3 className="font-medium text-sm">Interactive Tours</h3>
              <p className="text-xs text-muted-foreground mb-2">
                Guided walkthroughs of key features
              </p>
              <div className="space-y-2">
                {availableTours.map(tour => (
                  <div 
                    key={tour.id} 
                    className="flex justify-between items-center gap-2 p-2 rounded-md hover:bg-muted"
                  >
                    <div>
                      <h4 className="text-sm font-medium">{tour.name}</h4>
                      <p className="text-xs text-muted-foreground">{tour.description}</p>
                    </div>
                    <Button 
                      size="sm" 
                      variant={completedTours.includes(tour.id) ? "outline" : "default"}
                      onClick={() => startTour(tour.id)}
                    >
                      {completedTours.includes(tour.id) ? "Restart" : "Start"}
                    </Button>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="pt-2 border-t">
              <h3 className="font-medium text-sm mb-2">Feature Playground</h3>
              <Button 
                variant="outline" 
                className="w-full gap-2" 
                onClick={() => setIsPlaygroundOpen(true)}
              >
                <PlayCircle className="h-4 w-4" />
                Open Playground
              </Button>
            </div>
          </div>
        </PopoverContent>
      </Popover>
      
      <PlaygroundModal 
        isOpen={isPlaygroundOpen} 
        onClose={() => setIsPlaygroundOpen(false)} 
      />
    </>
  );
};
