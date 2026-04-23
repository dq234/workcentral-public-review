
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

const ToolsHeader: React.FC = () => {
  const navigate = useNavigate();
  
  return (
    <div className="flex items-center mb-6">
      <Button 
        variant="ghost" 
        size="icon" 
        onClick={() => navigate('/app/dashboard?service=digital_workspace')}
        className="mr-2"
      >
        <ArrowLeft className="h-5 w-5" />
      </Button>
      <div>
        <h1 className="text-3xl font-bold">Digital Tools Solutions</h1>
        <p className="text-muted-foreground">
          Enhance your business with powerful digital tools
        </p>
      </div>
    </div>
  );
};

export default ToolsHeader;
