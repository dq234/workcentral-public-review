
import React from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { formatDate } from "@/pages/app/dashboard/utils";

interface SettingsTabContentProps {
  renewalDate: string;
}

const SettingsTabContent: React.FC<SettingsTabContentProps> = ({ renewalDate }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Subscription Settings</CardTitle>
        <CardDescription>Manage your digital tool subscription settings</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <h3 className="text-lg font-medium mb-4">Subscription Management</h3>
          <div className="border rounded-lg p-4">
            <p className="text-muted-foreground mb-4">
              Your current subscription renews on {formatDate(renewalDate)}. You can upgrade, downgrade, or cancel your subscription.
            </p>
            <div className="flex flex-col sm:flex-row gap-2">
              <Button variant="outline">Upgrade Plan</Button>
              <Button variant="outline">Change Billing Cycle</Button>
            </div>
          </div>
        </div>
        
        <Separator />
        
        <div>
          <h3 className="text-lg font-medium mb-4">User Management</h3>
          <div className="border rounded-lg p-4">
            <p className="text-muted-foreground mb-4">
              Manage users and their access permissions.
            </p>
            <Button variant="outline">Manage Users</Button>
          </div>
        </div>
        
        <Separator />
        
        <div>
          <h3 className="text-lg font-medium mb-4">Integration Settings</h3>
          <div className="border rounded-lg p-4">
            <p className="text-muted-foreground mb-4">
              Configure integrations with other tools and services.
            </p>
            <Button variant="outline">Manage Integrations</Button>
          </div>
        </div>
        
        <Separator />
        
        <div>
          <h3 className="text-lg font-medium mb-4 text-destructive">Cancel Subscription</h3>
          <div className="border border-destructive/20 rounded-lg p-4">
            <p className="text-muted-foreground mb-4">
              This will cancel your subscription at the end of the current billing period.
            </p>
            <Button variant="destructive">Cancel Subscription</Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default SettingsTabContent;
