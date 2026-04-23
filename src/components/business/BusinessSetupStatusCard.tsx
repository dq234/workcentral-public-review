
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ArrowRight, CheckCircle2, Clock } from 'lucide-react';
import { useBusinessSetup } from '@/hooks/useBusinessSetup';

interface BusinessSetupStatusCardProps {
  showActions?: boolean;
  compact?: boolean;
  className?: string;
}

const BusinessSetupStatusCard: React.FC<BusinessSetupStatusCardProps> = ({
  showActions = true,
  compact = false,
  className = '',
}) => {
  const navigate = useNavigate();
  const { businessSetup, loading, getCompletionStatus } = useBusinessSetup();
  
  const { isComplete, progress, currentStep } = getCompletionStatus();
  
  const getStepLabel = (step?: string): string => {
    if (!step) return 'Not Started';
    
    const labels: Record<string, string> = {
      'business-info': 'Business Information',
      'services': 'Services Selection',
      'recommendations': 'Recommendations',
      'complete': 'Setup Complete'
    };
    
    return labels[step] || 'In Progress';
  };
  
  if (loading) {
    return (
      <Card className={`${className}`}>
        <CardContent className="pt-6">
          <div className="animate-pulse">
            <div className="h-5 bg-gray-200 rounded w-1/2 mb-4"></div>
            <div className="h-3 bg-gray-200 rounded w-full mb-3"></div>
            <div className="h-3 bg-gray-200 rounded w-3/4"></div>
          </div>
        </CardContent>
      </Card>
    );
  }
  
  if (!businessSetup) {
    return (
      <Card className={`${className}`}>
        <CardHeader>
          <CardTitle className="text-lg">Business Setup</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            You haven't started setting up your business yet.
          </p>
        </CardContent>
        {showActions && (
          <CardFooter>
            <Button onClick={() => navigate('/onboarding')} className="w-full">
              Start Business Setup
            </Button>
          </CardFooter>
        )}
      </Card>
    );
  }
  
  return (
    <Card className={`${className}`}>
      <CardHeader className={compact ? "pb-2" : undefined}>
        <div className="flex items-center justify-between">
          <CardTitle className={compact ? "text-base" : "text-lg"}>Business Setup</CardTitle>
          {isComplete ? (
            <div className="flex items-center text-green-600">
              <CheckCircle2 className="h-5 w-5 mr-1" />
              <span className="text-sm font-medium">Complete</span>
            </div>
          ) : (
            <div className="flex items-center text-amber-600">
              <Clock className="h-5 w-5 mr-1" />
              <span className="text-sm font-medium">In Progress</span>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className={compact ? "py-2" : undefined}>
        {!compact && (
          <div className="mb-4">
            <div className="flex justify-between text-sm mb-1">
              <span>{progress}% Complete</span>
              <span>{getStepLabel(currentStep)}</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
        )}
        
        <div className={`grid grid-cols-2 gap-2 ${compact ? "text-sm" : ""}`}>
          <div>
            <p className="text-muted-foreground">Business Name</p>
            <p className="font-medium truncate">{businessSetup.business_name}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Type</p>
            <p className="font-medium capitalize">{businessSetup.structure.replace('-', ' ')}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Industry</p>
            <p className="font-medium capitalize">{businessSetup.industry.replace('-', ' ')}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Status</p>
            <p className="font-medium capitalize">{businessSetup.status.replace('_', ' ')}</p>
          </div>
        </div>
      </CardContent>
      {showActions && !isComplete && (
        <CardFooter>
          <Button onClick={() => navigate('/onboarding')} className="w-full">
            {progress > 0 ? 'Continue Setup' : 'Start Setup'}
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </CardFooter>
      )}
    </Card>
  );
};

export default BusinessSetupStatusCard;
