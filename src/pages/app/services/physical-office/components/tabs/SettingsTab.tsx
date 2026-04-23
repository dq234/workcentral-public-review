
import React from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { formatDate } from "../../../../dashboard/utils";

interface SettingsTabProps {
  officeBooking: {
    end_date: string;
  };
}

const SettingsTab: React.FC<SettingsTabProps> = ({ officeBooking }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Office Settings</CardTitle>
        <CardDescription>Manage your office space settings and preferences</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <h3 className="text-lg font-medium mb-4">Lease Information</h3>
          <div className="border rounded-lg p-4">
            <p className="text-muted-foreground mb-4">
              Your current lease expires on {formatDate(officeBooking.end_date)}. You can extend your lease or modify your booking.
            </p>
            <Button variant="outline">Modify Lease</Button>
          </div>
        </div>
        
        <Separator />
        
        <div>
          <h3 className="text-lg font-medium mb-4">Access Control</h3>
          <div className="border rounded-lg p-4">
            <p className="text-muted-foreground mb-4">
              Manage access cards and permissions for your team members.
            </p>
            <Button variant="outline">Manage Access</Button>
          </div>
        </div>
        
        <Separator />
        
        <div>
          <h3 className="text-lg font-medium mb-4">Billing & Payments</h3>
          <div className="border rounded-lg p-4">
            <p className="text-muted-foreground mb-4">
              Review your billing history and manage payment methods.
            </p>
            <div className="flex flex-col sm:flex-row gap-2">
              <Button variant="outline">View Billing History</Button>
              <Button variant="outline">Manage Payment Methods</Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default SettingsTab;
