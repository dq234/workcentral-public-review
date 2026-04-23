
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { ArrowLeft, ExternalLink, LifeBuoy } from 'lucide-react';

const ManagementHeader: React.FC = () => {
  const navigate = useNavigate();
  
  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
      <div className="flex items-center">
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => navigate('/app/dashboard?service=digital_workspace')}
          className="mr-2 hover:bg-primary/5"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            <span className="text-gradient-primary">Digital Tools</span>
          </h1>
          <p className="text-muted-foreground">
            Manage your digital tool subscription and settings
          </p>
        </div>
      </div>
      
      <div className="flex items-center gap-2 self-end sm:self-auto">
        <Button 
          variant="outline" 
          size="sm" 
          className="gap-1 border-primary/20 hover:bg-primary/5 shadow-sm"
          onClick={() => window.open('/app/documentation', '_blank')}
        >
          <ExternalLink className="h-4 w-4" />
          Documentation
        </Button>
        <Button 
          variant="outline" 
          size="sm" 
          className="gap-1 border-blue-200 text-blue-700 hover:bg-blue-50 shadow-sm"
          onClick={() => navigate('/app/support')}
        >
          <LifeBuoy className="h-4 w-4" />
          Get Support
        </Button>
      </div>
    </div>
  );
};

export default ManagementHeader;
