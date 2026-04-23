
import React from 'react';
import { CheckCircle, Circle, Clock } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

interface JourneyStep {
  id: number;
  title: string;
  description: string;
  status: 'completed' | 'current' | 'upcoming';
  link: string;
}

interface BusinessJourneyMapProps {
  currentStep?: number;
  size?: 'sm' | 'md' | 'lg';
  showDescriptions?: boolean;
  horizontal?: boolean;
}

const BusinessJourneyMap: React.FC<BusinessJourneyMapProps> = ({
  currentStep = 1,
  size = 'md',
  showDescriptions = true,
  horizontal = false
}) => {
  const { user } = useAuth();
  
  const steps: JourneyStep[] = [
    {
      id: 1,
      title: "Business Registration",
      description: "Register your company with all legal requirements",
      status: currentStep > 1 ? 'completed' : currentStep === 1 ? 'current' : 'upcoming',
      link: user ? "/app/services/business-setup" : "/business-setup"
    },
    {
      id: 2,
      title: "Virtual Office Setup",
      description: "Establish your business address and mail services",
      status: currentStep > 2 ? 'completed' : currentStep === 2 ? 'current' : 'upcoming',
      link: user ? "/app/services/virtual-office" : "/virtual-office"
    },
    {
      id: 3,
      title: "Digital Workspace",
      description: "Set up your digital tools and management system",
      status: currentStep > 3 ? 'completed' : currentStep === 3 ? 'current' : 'upcoming',
      link: user ? "/app/tools" : "/digital-tools"
    },
    {
      id: 4,
      title: "Team Building",
      description: "Recruit and manage your team members",
      status: currentStep > 4 ? 'completed' : currentStep === 4 ? 'current' : 'upcoming',
      link: user ? "/app/services/recruitment" : "/services/recruitment"
    },
    {
      id: 5,
      title: "Business Growth",
      description: "Scale your business with advanced solutions",
      status: currentStep > 5 ? 'completed' : currentStep === 5 ? 'current' : 'upcoming',
      link: user ? "/app/customer-dashboard" : "/services"
    }
  ];

  const getSizeClasses = () => {
    switch(size) {
      case 'sm':
        return "text-xs";
      case 'lg':
        return "text-base";
      default:
        return "text-sm";
    }
  };

  const getIconSize = () => {
    switch(size) {
      case 'sm':
        return 16;
      case 'lg':
        return 24;
      default:
        return 20;
    }
  };

  const getStepStatusIcon = (status: string) => {
    switch(status) {
      case 'completed':
        return <CheckCircle size={getIconSize()} className="text-green-500" />;
      case 'current':
        return <Clock size={getIconSize()} className="text-blue-500 animate-pulse" />;
      default:
        return <Circle size={getIconSize()} className="text-gray-300" />;
    }
  };

  return (
    <div className={`w-full ${horizontal ? 'flex flex-row' : 'flex flex-col'} items-start gap-4`}>
      {steps.map((step, index) => (
        <div 
          key={step.id} 
          className={`relative ${horizontal ? 'flex-1' : 'w-full'} ${getSizeClasses()}`}
        >
          <div className={`flex ${horizontal ? 'flex-col items-center' : 'items-start'}`}>
            <div className="flex items-center gap-2">
              {getStepStatusIcon(step.status)}
              <a 
                href={step.link} 
                className={`font-medium ${step.status === 'current' ? 'text-blue-500 font-bold' : 
                  step.status === 'completed' ? 'text-green-500' : 'text-gray-500'}`}
              >
                {step.title}
              </a>
            </div>
            
            {showDescriptions && (
              <p className={`text-muted-foreground mt-1 ${horizontal ? 'text-center' : 'ml-7'}`}>
                {step.description}
              </p>
            )}
          </div>
          
          {/* Connection line between steps */}
          {index < steps.length - 1 && (
            <div 
              className={`
                ${horizontal ? 'h-0.5 w-full top-3 left-1/2' : 'w-0.5 h-4 left-2.5 top-6'} 
                bg-gray-200 absolute
                ${step.status === 'completed' ? 'bg-green-300' : 'bg-gray-200'}
              `}
            ></div>
          )}
        </div>
      ))}
    </div>
  );
};

export default BusinessJourneyMap;
