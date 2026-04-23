
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, Clock, CheckCircle2, AlertCircle, PlusCircle } from 'lucide-react';
import { Button } from "@/components/ui/button";
import ServiceItem from '../ServiceItem';
import ServicePlaceholder from '../ServicePlaceholder';

interface VirtualOfficeSelection {
  id: string;
  business_setup_id: string;
  plan: string;
  mail_handling: boolean;
  phone_service: boolean;
  reception_service: boolean;
  created_at: string;
}

interface BusinessSetup {
  id: string;
  business_name: string;
  structure: string;
  industry: string;
  status: string;
  current_step: string;
  created_at: string;
}

interface VirtualOfficeTabProps {
  loading: boolean;
  virtualOffices: VirtualOfficeSelection[] | null;
  businessSetups: BusinessSetup[] | null;
  formatDate: (date: string) => string;
  getPlanDisplayName: (plan: string) => string;
}

const VirtualOfficeTab: React.FC<VirtualOfficeTabProps> = ({
  loading,
  virtualOffices,
  businessSetups,
  formatDate,
  getPlanDisplayName
}) => {
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="flex justify-center items-center h-40">
        <div className="flex flex-col items-center">
          <Clock className="animate-spin h-8 w-8 mb-4 text-primary" />
          <p>Loading virtual office services...</p>
        </div>
      </div>
    );
  }

  if (!virtualOffices || virtualOffices.length === 0) {
    return (
      <ServicePlaceholder
        title="Virtual Office Services"
        icon={<Building2 className="h-12 w-12 mx-auto text-muted-foreground opacity-50" />}
        description="Get a professional business address with mail handling and reception services."
        ctaText="Get Virtual Office"
        ctaLink="/virtual-office"
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Virtual Office Services</h2>
          <p className="text-muted-foreground">Manage your virtual office subscriptions and services</p>
        </div>
        <Button onClick={() => navigate('/virtual-office')}>
          <PlusCircle className="h-4 w-4 mr-2" />
          Add Virtual Office
        </Button>
      </div>
      
      <div className="space-y-4">
        {virtualOffices.map(office => {
          const businessSetup = businessSetups?.find(
            bs => bs.id === office.business_setup_id
          );
          
          return (
            <ServiceItem
              key={office.id}
              id={office.id}
              title={`${businessSetup ? businessSetup.business_name : 'Unnamed Business'} - ${getPlanDisplayName(office.plan)}`}
              status="Active"
              icon={Building2}
              statusBadge={<span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">Active</span>}
              createdDate={office.created_at}
              metadata={{
                mailHandling: office.mail_handling,
                phoneService: office.phone_service,
                receptionService: office.reception_service
              }}
              primaryAction={{
                label: "Manage Virtual Office",
                onClick: () => navigate(`/app/virtual-office-management/${office.id}`)
              }}
              secondaryAction={{
                label: "View Details",
                onClick: () => navigate(`/app/virtual-office-management/${office.id}`)
              }}
            >
              <p className="text-muted-foreground mb-4">
                Started on {formatDate(office.created_at)}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Mail Handling</p>
                  <p className="font-medium">
                    {office.mail_handling ? 
                      <span className="flex items-center"><CheckCircle2 className="h-4 w-4 mr-1 text-green-600" /> Included</span> : 
                      <span className="flex items-center"><AlertCircle className="h-4 w-4 mr-1 text-yellow-600" /> Not included</span>}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Phone Service</p>
                  <p className="font-medium">
                    {office.phone_service ? 
                      <span className="flex items-center"><CheckCircle2 className="h-4 w-4 mr-1 text-green-600" /> Active</span> : 
                      <span className="flex items-center"><AlertCircle className="h-4 w-4 mr-1 text-yellow-600" /> Not active</span>}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Reception Service</p>
                  <p className="font-medium">
                    {office.reception_service ? 
                      <span className="flex items-center"><CheckCircle2 className="h-4 w-4 mr-1 text-green-600" /> Available</span> : 
                      <span className="flex items-center"><AlertCircle className="h-4 w-4 mr-1 text-yellow-600" /> Not available</span>}
                  </p>
                </div>
              </div>
            </ServiceItem>
          );
        })}
      </div>
    </div>
  );
};

export default VirtualOfficeTab;
