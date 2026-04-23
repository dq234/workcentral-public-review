
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Badge } from "@/components/ui/badge";
import { BusinessSetup } from '@/hooks/businessSetup/types';

interface BusinessSetupHeaderProps {
  businessSetup: BusinessSetup;
}

const BusinessSetupHeader: React.FC<BusinessSetupHeaderProps> = ({ businessSetup }) => {
  // Helper function to get badge color based on status
  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed':
        return <Badge className="bg-green-100 text-green-800">{status}</Badge>;
      case 'in_progress':
        return <Badge className="bg-blue-100 text-blue-800">In Progress</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800">{status}</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  return (
    <div className="mb-8">
      <Link to="/dashboard" className="flex items-center text-muted-foreground hover:text-foreground mb-4">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Dashboard
      </Link>
      
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">{businessSetup.business_name}</h1>
          <p className="text-muted-foreground">{businessSetup.structure} - {businessSetup.industry}</p>
        </div>
        <div>
          {getStatusBadge(businessSetup.status)}
        </div>
      </div>
    </div>
  );
};

export default BusinessSetupHeader;
