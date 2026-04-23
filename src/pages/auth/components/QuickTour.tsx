
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";

interface QuickTourProps {
  onComplete: () => void;
}

export const QuickTour = ({ onComplete }: QuickTourProps) => {
  const [currentStep, setCurrentStep] = useState(0);
  
  const tourSteps = [
    {
      title: "Dashboard Overview",
      content: "Your dashboard is your command center. Here you'll find all your services, upcoming appointments, and important notifications.",
      image: "/lovable-uploads/14847c98-75eb-4d84-b050-4588135b8935.png"
    },
    {
      title: "Service Management",
      content: "Manage all your services in one place. From virtual offices to business setups, everything is just a click away.",
      image: "/lovable-uploads/1e36b9d0-1c32-49e3-b956-143a24b16bfd.png"
    },
    {
      title: "Workspace Booking",
      content: "Need a physical space? Easily book meeting rooms, offices or coworking spaces directly from your dashboard.",
      image: "/lovable-uploads/f60efdb3-81a3-4c94-b694-934ac4502f70.png"
    },
    {
      title: "Digital Tools",
      content: "Access powerful business tools including CRM, accounting, and marketing to streamline your operations.",
      image: "/lovable-uploads/f32c9788-5f9f-4d01-9edd-2f05fcedbc0c.png"
    },
    {
      title: "Support & Resources",
      content: "Help is always available. Access our knowledge base, submit support tickets or chat with our team anytime.",
      image: "/lovable-uploads/d987f14c-7dac-4660-bd91-fb7f3d5e4cb5.png"
    }
  ];
  
  const handleNext = () => {
    if (currentStep < tourSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete();
    }
  };
  
  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };
  
  const step = tourSteps[currentStep];
  
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-3xl mx-auto animate-fade-in">
        <CardHeader>
          <CardTitle className="text-xl font-bold flex items-center justify-between">
            <span>{step.title}</span>
            <span className="text-sm font-normal text-muted-foreground">
              Step {currentStep + 1} of {tourSteps.length}
            </span>
          </CardTitle>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <div className="aspect-video bg-muted rounded-lg overflow-hidden flex items-center justify-center">
            <img 
              src={step.image} 
              alt={step.title} 
              className="w-full h-full object-cover"
            />
          </div>
          
          <p className="text-muted-foreground">{step.content}</p>
          
          <div className="w-full flex justify-center mt-4">
            {tourSteps.map((_, index) => (
              <button
                key={index}
                type="button"
                className={`h-2 w-2 rounded-full mx-1 ${
                  index === currentStep ? "bg-primary" : "bg-muted-foreground/30"
                }`}
                onClick={() => setCurrentStep(index)}
              />
            ))}
          </div>
        </CardContent>
        
        <CardFooter className="flex justify-between">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={currentStep === 0}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Previous
          </Button>
          
          <Button onClick={onComplete} variant="ghost">
            Skip Tour
          </Button>
          
          <Button onClick={handleNext}>
            {currentStep === tourSteps.length - 1 ? (
              <>
                Complete <Check className="ml-2 h-4 w-4" />
              </>
            ) : (
              <>
                Next <ArrowRight className="ml-2 h-4 w-4" />
              </>
            )}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
};
