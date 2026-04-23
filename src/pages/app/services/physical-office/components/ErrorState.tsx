
import React from 'react';
import { AlertTriangle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

interface ErrorStateProps {
  title: string;
  message: string;
  actionText?: string;
  actionHref?: string;
}

const ErrorState: React.FC<ErrorStateProps> = ({ 
  title, 
  message, 
  actionText, 
  actionHref 
}) => {
  return (
    <div className="py-8">
      <Alert variant="destructive" className="mb-4">
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>{title}</AlertTitle>
        <AlertDescription>{message}</AlertDescription>
      </Alert>
      
      {actionText && actionHref && (
        <Button onClick={() => window.location.href = actionHref}>
          {actionText}
        </Button>
      )}
    </div>
  );
};

export default ErrorState;
