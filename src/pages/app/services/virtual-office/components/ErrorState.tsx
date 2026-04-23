
import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, AlertCircle } from 'lucide-react';
import { NavigateFunction } from 'react-router-dom';

interface ErrorStateProps {
  navigate: NavigateFunction;
}

const ErrorState: React.FC<ErrorStateProps> = ({ navigate }) => {
  return (
    <div className="container mx-auto px-4 py-6 max-w-5xl">
      <div className="flex items-center mb-6">
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => navigate('/dashboard?service=virtual-office')}
          className="mr-2"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-3xl font-bold">Virtual Office Management</h1>
      </div>
      <Card>
        <CardContent className="py-10">
          <div className="text-center">
            <AlertCircle className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-xl font-semibold mb-2">Virtual Office Not Found</h2>
            <p className="text-muted-foreground mb-6">
              We couldn't find this virtual office selection. It may have been deleted or you don't have access to it.
            </p>
            <Button onClick={() => navigate('/dashboard?service=virtual-office')}>
              Return to Dashboard
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ErrorState;
