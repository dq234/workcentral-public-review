
import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BusinessSetup } from '@/hooks/businessSetup/types';
import { formatDate } from '@/pages/app/dashboard/utils';

interface OverviewTabProps {
  businessSetup: BusinessSetup;
}

const OverviewTab: React.FC<OverviewTabProps> = ({ businessSetup }) => {
  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="pt-6">
          <h2 className="text-xl font-semibold mb-4">Business Registration Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-1">Business Name</h3>
              <p className="font-medium">{businessSetup.business_name}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-1">Registration Date</h3>
              <p className="font-medium">{formatDate(businessSetup.created_at)}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-1">Business Structure</h3>
              <p className="font-medium">{businessSetup.structure}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-1">Industry</h3>
              <p className="font-medium">{businessSetup.industry}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-1">Current Step</h3>
              <p className="font-medium capitalize">{businessSetup.current_step?.replace(/-/g, ' ')}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-1">Status</h3>
              <p className="font-medium">{businessSetup.status}</p>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <div className="flex justify-end">
        {businessSetup.status !== 'completed' && (
          <Button onClick={() => window.location.href = `/business-setup?id=${businessSetup.id}`}>
            Continue Setup
          </Button>
        )}
      </div>
    </div>
  );
};

export default OverviewTab;
