
import React from 'react';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle } from 'lucide-react';
import { Button } from "@/components/ui/button";

interface AIInsightProps {
  id: string;
  tool: string;
  insight: string;
  severity: 'info' | 'warning' | 'success';
  onDismiss: (id: string) => void;
}

const AIInsight: React.FC<AIInsightProps> = ({ 
  id, 
  tool, 
  insight, 
  severity, 
  onDismiss 
}) => {
  return (
    <Alert 
      className={`
        text-sm py-3 
        ${severity === 'success' ? 'bg-green-50 border-green-200 text-green-800' : 
          severity === 'warning' ? 'bg-amber-50 border-amber-200 text-amber-800' : 
          'bg-blue-50 border-blue-200 text-blue-800'}
      `}
    >
      <AlertCircle className="h-4 w-4" />
      <AlertTitle className="text-sm font-medium">
        {tool}: {severity === 'success' ? 'Positive Insight' : 
          severity === 'warning' ? 'Opportunity' : 'Information'}
      </AlertTitle>
      <AlertDescription className="text-xs">
        {insight}
      </AlertDescription>
      <Button 
        size="sm" 
        variant="ghost" 
        className="mt-1 h-7 px-2 text-xs opacity-70 hover:opacity-100" 
        onClick={() => onDismiss(id)}
      >
        Dismiss
      </Button>
    </Alert>
  );
};

export default AIInsight;
