
import React from 'react';
import { CheckCircle, Circle, Clock, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

export type StepStatus = 'pending' | 'current' | 'completed' | 'error';

interface StepIndicatorProps {
  steps: Array<{
    id: string;
    title: string;
    description: string;
    icon: React.ComponentType<any>;
    status: StepStatus;
    estimatedTime?: number;
  }>;
  currentStepId: string;
  onStepClick: (stepId: string) => void;
}

const StepIndicator: React.FC<StepIndicatorProps> = ({ steps, currentStepId, onStepClick }) => {
  const getStatusIcon = (status: StepStatus) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'current':
        return <Clock className="h-5 w-5 text-blue-500" />;
      case 'error':
        return <AlertCircle className="h-5 w-5 text-red-500" />;
      default:
        return <Circle className="h-5 w-5 text-gray-300" />;
    }
  };

  const getStepColor = (status: StepStatus) => {
    switch (status) {
      case 'completed':
        return 'border-green-500 bg-green-50';
      case 'current':
        return 'border-blue-500 bg-blue-50';
      case 'error':
        return 'border-red-500 bg-red-50';
      default:
        return 'border-gray-200 bg-gray-50';
    }
  };

  return (
    <div className="space-y-4">
      {steps.map((step, index) => (
        <div key={step.id} className="relative">
          {index < steps.length - 1 && (
            <div className="absolute left-4 top-10 h-12 w-0.5 bg-gray-200" />
          )}
          
          <div
            className={cn(
              "flex items-start space-x-4 p-4 rounded-lg border cursor-pointer transition-all duration-200 hover:shadow-md",
              getStepColor(step.status),
              step.status === 'completed' || step.status === 'current' ? 'cursor-pointer' : 'cursor-default'
            )}
            onClick={() => {
              if (step.status === 'completed' || step.status === 'current') {
                onStepClick(step.id);
              }
            }}
          >
            <div className="flex-shrink-0">
              {getStatusIcon(step.status)}
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium text-gray-900">{step.title}</h3>
                {step.estimatedTime && step.status === 'current' && (
                  <span className="text-xs text-gray-500">~{step.estimatedTime} min</span>
                )}
              </div>
              <p className="text-sm text-gray-500 mt-1">{step.description}</p>
              
              {step.status === 'current' && (
                <div className="mt-2">
                  <div className="w-full bg-gray-200 rounded-full h-1">
                    <div className="bg-blue-500 h-1 rounded-full animate-pulse" style={{ width: '60%' }} />
                  </div>
                </div>
              )}
            </div>
            
            <div className="flex-shrink-0">
              <step.icon className="h-5 w-5 text-gray-400" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default StepIndicator;
