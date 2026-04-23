
import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Check } from "lucide-react";

interface JourneyStepProps {
  step: number;
  title: string;
  description: string;
  isActive: boolean;
  isCompleted: boolean;
  icon: React.ReactNode;
}

export const JourneyStep: React.FC<JourneyStepProps> = ({
  step,
  title,
  description,
  isActive,
  isCompleted,
  icon
}) => {
  return (
    <div className="relative">
      {/* Connecting line */}
      {step > 1 && (
        <div 
          className={`absolute left-6 -top-4 w-0.5 h-4 ${
            isCompleted ? 'bg-primary' : 'bg-gray-200'
          }`} 
        />
      )}
      
      <Card className={`border ${
        isActive ? 'border-primary ring-1 ring-primary/20' : 
        isCompleted ? 'border-green-500 bg-green-50' : 'border-gray-200'
      }`}>
        <CardContent className="p-4 flex items-start gap-4">
          <div 
            className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center ${
              isActive ? 'bg-primary text-primary-foreground' : 
              isCompleted ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-500'
            }`}
          >
            {isCompleted ? <Check className="h-6 w-6" /> : icon}
          </div>
          
          <div>
            <div className="flex items-center">
              <div className={`text-sm font-semibold ${
                isActive ? 'text-primary' : 
                isCompleted ? 'text-green-700' : 'text-gray-500'
              }`}>
                Step {step}
              </div>
            </div>
            <h3 className={`font-medium ${
              isActive ? 'text-primary' : 
              isCompleted ? 'text-green-700' : 'text-gray-900'
            }`}>
              {title}
            </h3>
            <p className="text-sm text-muted-foreground mt-1">{description}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
