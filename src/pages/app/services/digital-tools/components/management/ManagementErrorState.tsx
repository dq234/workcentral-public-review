
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle, ArrowLeft } from 'lucide-react';

const ManagementErrorState: React.FC = () => {
  const navigate = useNavigate();
  
  return (
    <div className="container mx-auto px-4 py-6 max-w-5xl">
      <div className="flex items-center mb-6">
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => navigate('/app/dashboard?service=digital_workspace')}
          className="mr-2"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-3xl font-bold">Digital Tools Management</h1>
      </div>
      <Card>
        <CardContent className="py-10">
          <div className="text-center">
            <AlertCircle className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-xl font-semibold mb-2">Digital Tool Not Found</h2>
            <p className="text-muted-foreground mb-6">
              We couldn't find this digital tool subscription. It may have expired or you don't have access to it.
            </p>
            <Button onClick={() => navigate('/app/dashboard?service=digital_workspace')}>
              Return to Dashboard
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ManagementErrorState;
