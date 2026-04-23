
import React from 'react';
import { CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDate, getPlanDisplayName } from "@/pages/app/dashboard/utils";
import { VirtualOfficeDetails } from "@/hooks/virtualOffice/useVirtualOfficeDetails";

interface VirtualOfficeHeaderProps {
  virtualOffice?: VirtualOfficeDetails;
  showBadge?: boolean;
}

const VirtualOfficeHeader: React.FC<VirtualOfficeHeaderProps> = ({ 
  virtualOffice,
  showBadge = false
}) => {
  if (!virtualOffice) {
    return (
      <div>
        <h1 className="text-3xl font-bold">Virtual Office</h1>
        <p className="text-muted-foreground">
          Manage your virtual office services and settings
        </p>
      </div>
    );
  }

  return (
    <CardHeader className="pb-2">
      <div className="flex justify-between items-start">
        <div>
          <CardTitle className="text-xl">
            {virtualOffice.business_setup?.business_name || 'Your Business'} - {getPlanDisplayName(virtualOffice.plan)}
          </CardTitle>
          <CardDescription>
            Created on {formatDate(virtualOffice.created_at)}
          </CardDescription>
        </div>
        {showBadge && (
          <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
            Active
          </Badge>
        )}
      </div>
    </CardHeader>
  );
};

export default VirtualOfficeHeader;
