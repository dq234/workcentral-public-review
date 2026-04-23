
import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";

const SettingsTab: React.FC = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Account Settings</CardTitle>
        <CardDescription>Manage your virtual office settings and preferences</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <h3 className="text-lg font-medium mb-4">Mail Forwarding</h3>
          <div className="border rounded-lg p-4">
            <p className="text-muted-foreground mb-4">
              Configure how you want your mail to be handled when it arrives at your virtual office.
            </p>
            <Button variant="outline">Configure Mail Forwarding</Button>
          </div>
        </div>
        
        <Separator />
        
        <div>
          <h3 className="text-lg font-medium mb-4">Contact Information</h3>
          <div className="border rounded-lg p-4">
            <p className="text-muted-foreground mb-4">
              Update your contact information for mail forwarding and other communications.
            </p>
            <Button variant="outline">Update Contact Information</Button>
          </div>
        </div>
        
        <Separator />
        
        <div>
          <h3 className="text-lg font-medium mb-4">Billing & Subscription</h3>
          <div className="border rounded-lg p-4">
            <p className="text-muted-foreground mb-4">
              Manage your virtual office subscription and billing details.
            </p>
            <div className="flex flex-col sm:flex-row gap-2">
              <Button variant="outline">View Billing History</Button>
              <Button variant="outline">Manage Subscription</Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default SettingsTab;
