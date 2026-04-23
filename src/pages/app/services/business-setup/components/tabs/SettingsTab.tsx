
import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { BusinessSetup } from '@/hooks/businessSetup/types';

interface SettingsTabProps {
  businessSetup: BusinessSetup;
}

const SettingsTab: React.FC<SettingsTabProps> = ({ businessSetup }) => {
  return (
    <Card>
      <CardContent className="pt-6">
        <h2 className="text-xl font-semibold mb-4">Business Setup Settings</h2>
        <p className="text-muted-foreground mb-4">Manage your business registration settings and preferences.</p>
        
        <Separator className="my-4" />
        
        <div className="space-y-4">
          <div>
            <h3 className="font-medium mb-2">Update Business Information</h3>
            <p className="text-sm text-muted-foreground mb-2">
              You can update your business information by continuing the setup process.
            </p>
            <Button variant="outline" onClick={() => window.location.href = `/business-setup?id=${businessSetup.id}`}>
              Edit Business Information
            </Button>
          </div>
          
          <Separator className="my-4" />
          
          <div>
            <h3 className="font-medium mb-2 text-destructive">Cancel Registration</h3>
            <p className="text-sm text-muted-foreground mb-2">
              This will permanently delete your business registration.
            </p>
            <Button variant="destructive">
              Cancel Registration
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default SettingsTab;
