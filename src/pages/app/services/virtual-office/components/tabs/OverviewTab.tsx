
import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Mail, Phone, Building2, MapPin, CheckCircle2 } from 'lucide-react';
import { VirtualOfficeDetails } from "@/hooks/virtualOffice/useVirtualOfficeDetails";
import { formatDate, getPlanDisplayName } from "@/pages/app/dashboard/utils";

interface OverviewTabProps {
  virtualOffice: VirtualOfficeDetails;
}

const OverviewTab: React.FC<OverviewTabProps> = ({ virtualOffice }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Service Details</CardTitle>
        <CardDescription>Details of your virtual office plan and services</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <h3 className="text-lg font-medium mb-4">Plan Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="border rounded-lg p-4">
              <p className="text-muted-foreground text-sm">Plan</p>
              <p className="font-medium">{getPlanDisplayName(virtualOffice.plan)}</p>
            </div>
            <div className="border rounded-lg p-4">
              <p className="text-muted-foreground text-sm">Active Since</p>
              <p className="font-medium">{formatDate(virtualOffice.created_at)}</p>
            </div>
            <div className="border rounded-lg p-4">
              <p className="text-muted-foreground text-sm">Status</p>
              <p className="font-medium flex items-center">
                <CheckCircle2 className="h-4 w-4 mr-1 text-green-600" /> Active
              </p>
            </div>
          </div>
        </div>
        
        <Separator />
        
        <div>
          <h3 className="text-lg font-medium mb-4">Services Included</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="border rounded-lg p-4">
              <div className="flex items-center mb-2">
                <Mail className="h-5 w-5 mr-2 text-primary" />
                <p className="font-medium">Mail Handling</p>
              </div>
              <p className="text-muted-foreground text-sm">
                {virtualOffice.mail_handling ? 'Included' : 'Not included'}
              </p>
            </div>
            <div className="border rounded-lg p-4">
              <div className="flex items-center mb-2">
                <Phone className="h-5 w-5 mr-2 text-primary" />
                <p className="font-medium">Phone Service</p>
              </div>
              <p className="text-muted-foreground text-sm">
                {virtualOffice.phone_service ? 'Included' : 'Not included'}
              </p>
            </div>
            <div className="border rounded-lg p-4">
              <div className="flex items-center mb-2">
                <Building2 className="h-5 w-5 mr-2 text-primary" />
                <p className="font-medium">Reception Service</p>
              </div>
              <p className="text-muted-foreground text-sm">
                {virtualOffice.reception_service ? 'Included' : 'Not included'}
              </p>
            </div>
          </div>
        </div>
        
        <Separator />
        
        <div>
          <h3 className="text-lg font-medium mb-4">Office Address</h3>
          <div className="border rounded-lg p-4">
            <div className="flex items-start">
              <MapPin className="h-5 w-5 mr-2 text-primary mt-1" />
              <div>
                <p className="font-medium">Premium Business Center</p>
                <p className="text-muted-foreground">123 Business Avenue, Suite 456</p>
                <p className="text-muted-foreground">New York, NY 10001</p>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default OverviewTab;
