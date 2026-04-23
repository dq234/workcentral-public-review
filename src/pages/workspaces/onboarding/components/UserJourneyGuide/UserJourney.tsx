
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { JourneyStep } from './JourneyStep';
import { 
  Search, 
  CheckCircle, 
  Calendar, 
  Settings, 
  BarChart4,
  Users
} from 'lucide-react';

interface UserJourneyProps {
  currentStep: number;
}

export const UserJourney: React.FC<UserJourneyProps> = ({
  currentStep = 1
}) => {
  const steps = [
    {
      title: "Needs Assessment",
      description: "Complete the questionnaire to help us understand your business needs",
      icon: <Search className="h-6 w-6" />
    },
    {
      title: "Service Selection",
      description: "Choose the recommended services that align with your goals",
      icon: <CheckCircle className="h-6 w-6" />
    },
    {
      title: "Implementation Timeline",
      description: "Review your personalized implementation plan",
      icon: <Calendar className="h-6 w-6" />
    },
    {
      title: "Service Setup",
      description: "Configure each service for your specific business needs",
      icon: <Settings className="h-6 w-6" />
    },
    {
      title: "Team Onboarding",
      description: "Invite team members and assign access permissions",
      icon: <Users className="h-6 w-6" />
    },
    {
      title: "Growth Monitoring",
      description: "Track performance metrics and adapt as your business grows",
      icon: <BarChart4 className="h-6 w-6" />
    }
  ];

  return (
    <Card className="w-full mb-6">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg">Your Business Journey</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Follow these steps to set up and grow your business with our integrated services
        </p>
        <div className="space-y-4 pt-2">
          {steps.map((step, index) => (
            <JourneyStep 
              key={index}
              step={index + 1}
              title={step.title}
              description={step.description}
              isActive={index + 1 === currentStep}
              isCompleted={index + 1 < currentStep}
              icon={step.icon}
            />
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
