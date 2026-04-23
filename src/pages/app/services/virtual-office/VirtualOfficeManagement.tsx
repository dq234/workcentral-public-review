
import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { ArrowLeft } from 'lucide-react';
import { Card } from "@/components/ui/card";
import { useVirtualOfficeDetails } from "@/hooks/virtualOffice/useVirtualOfficeDetails";
import VirtualOfficeHeader from './components/VirtualOfficeHeader';
import VirtualOfficeTabs from './components/VirtualOfficeTabs';
import LoadingState from './components/LoadingState';
import ErrorState from './components/ErrorState';

const VirtualOfficeManagement: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { virtualOffice, loading, error } = useVirtualOfficeDetails(id);
  
  if (loading) {
    return <LoadingState />;
  }
  
  if (error || !virtualOffice) {
    return <ErrorState navigate={navigate} />;
  }
  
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
        <VirtualOfficeHeader />
      </div>
      
      <Card className="mb-6">
        <VirtualOfficeHeader virtualOffice={virtualOffice} showBadge />
      </Card>
      
      <VirtualOfficeTabs virtualOffice={virtualOffice} />
    </div>
  );
};

export default VirtualOfficeManagement;
