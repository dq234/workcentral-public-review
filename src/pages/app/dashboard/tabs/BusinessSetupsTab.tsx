
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Clock, PlusCircle } from 'lucide-react';
import { Button } from "@/components/ui/button";
// GTM integration will be added later
import ServiceItem from '../ServiceItem';
import ServicePlaceholder from '../ServicePlaceholder';

interface BusinessSetup {
  id: string;
  business_name: string;
  structure: string;
  industry: string;
  status: string;
  current_step: string;
  created_at: string;
}

interface BusinessSetupsTabProps {
  loading: boolean;
  businessSetups: BusinessSetup[] | null;
  formatDate: (date: string) => string;
  getStatusBadge: (status: string) => React.ReactNode;
}

const BusinessSetupsTab: React.FC<BusinessSetupsTabProps> = ({
  loading,
  businessSetups,
  formatDate,
  getStatusBadge
}) => {
  const navigate = useNavigate();
  const handleNewBusinessSetup = () => {
    // GTM tracking will be added later
    navigate('/app/services/business-setup');
  };

  const handleContinueSetup = (setup: BusinessSetup) => {
    // GTM tracking will be added later
    navigate(`/app/services/business-setup?id=${setup.id}`);
  };

  const handleViewDetails = (setup: BusinessSetup) => {
    // GTM tracking will be added later
    navigate(`/app/services/business-setup/${setup.id}`);
  };

  const handleManageSetup = (setup: BusinessSetup) => {
    // GTM tracking will be added later
    navigate(`/app/services/business-setup/${setup.id}`);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-40">
        <div className="flex flex-col items-center">
          <Clock className="animate-spin h-8 w-8 mb-4 text-primary" />
          <p>Loading business setups...</p>
        </div>
      </div>
    );
  }

  if (!businessSetups || businessSetups.length === 0) {
    return (
      <ServicePlaceholder
        title="Business Setup Services"
        icon={<FileText className="h-12 w-12 mx-auto text-muted-foreground opacity-50" />}
        description="Register your business quickly with our all-in-one setup solution."
        ctaText="Start Business Setup"
        ctaLink="/app/services/business-setup"
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Business Setup Services</h2>
          <p className="text-muted-foreground">Track your business registration and setup progress</p>
        </div>
        <Button onClick={handleNewBusinessSetup}>
          <PlusCircle className="h-4 w-4 mr-2" />
          New Business Setup
        </Button>
      </div>
      
      <div className="space-y-4">
        {businessSetups.map(setup => (
          <ServiceItem
            key={setup.id}
            id={setup.id}
            title={setup.business_name}
            status={setup.status}
            icon={FileText}
            statusBadge={getStatusBadge(setup.status)}
            createdDate={setup.created_at}
            metadata={{
              structure: setup.structure,
              industry: setup.industry,
              currentStep: setup.current_step
            }}
            primaryAction={{
              label: setup.status === 'completed' ? "View Details" : "Continue Setup",
              onClick: () => setup.status === 'completed' 
                ? handleViewDetails(setup)
                : handleContinueSetup(setup)
            }}
            secondaryAction={{
              label: "Manage",
              onClick: () => handleManageSetup(setup)
            }}
          >
            <p className="text-muted-foreground mb-4">
              Started on {formatDate(setup.created_at)}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4 text-sm">
              <div>
                <p className="text-muted-foreground">Business Structure</p>
                <p className="font-medium">{setup.structure}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Industry</p>
                <p className="font-medium">{setup.industry}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Current Step</p>
                <p className="font-medium capitalize">{setup.current_step?.replace(/-/g, ' ')}</p>
              </div>
            </div>
          </ServiceItem>
        ))}
      </div>
    </div>
  );
};

export default BusinessSetupsTab;
