
import React from 'react';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Bot } from 'lucide-react';
import { Button } from "@/components/ui/button";

interface AIAlertNotificationProps {
  insightCount: number;
  onViewInsights: () => void;
}

const AIAlertNotification: React.FC<AIAlertNotificationProps> = ({ 
  insightCount,
  onViewInsights
}) => {
  if (insightCount === 0) return null;
  
  return (
    <Alert className="bg-blue-50/80 border-blue-200">
      <Bot className="h-4 w-4 text-blue-500" />
      <AlertTitle>AI Insights Available</AlertTitle>
      <AlertDescription className="flex justify-between items-center">
        <span>You have {insightCount} insights to improve your workflow</span>
        <Button 
          size="sm" 
          variant="outline" 
          className="mt-2 bg-white border-blue-200 text-blue-700"
          onClick={onViewInsights}
        >
          View Insights
        </Button>
      </AlertDescription>
    </Alert>
  );
};

export default AIAlertNotification;
