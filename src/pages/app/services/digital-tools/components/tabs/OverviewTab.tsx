
import React from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Users, Database } from 'lucide-react';
import { useToast } from "@/components/ui/use-toast";
import { formatDate } from "@/pages/app/dashboard/utils";

interface OverviewTabProps {
  digitalTool: {
    name: string;
    type: string;
    subscription_tier: string;
    status: string;
    users_count: number;
    max_users: number;
    features: string[];
    purchase_date: string;
    renewal_date: string;
    monthly_cost: number;
  };
}

const OverviewTab: React.FC<OverviewTabProps> = ({ digitalTool }) => {
  const { toast } = useToast();
  
  // Mock function for upgrading subscription
  const handleUpgradeSubscription = () => {
    toast({
      title: "Upgrade request submitted",
      description: "You'll be contacted shortly to confirm the upgrade details."
    });
  };
  
  // Mock function for adding users
  const handleAddUsers = () => {
    toast({
      title: "User added",
      description: "New users have been added to your subscription."
    });
  };
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Subscription Details</CardTitle>
        <CardDescription>Information about your digital tool subscription</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <h3 className="text-lg font-medium mb-4">Subscription Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="border rounded-lg p-4">
              <p className="text-muted-foreground text-sm">Tool</p>
              <p className="font-medium">{digitalTool.name}</p>
            </div>
            <div className="border rounded-lg p-4">
              <p className="text-muted-foreground text-sm">Subscription Tier</p>
              <p className="font-medium">{digitalTool.subscription_tier}</p>
            </div>
            <div className="border rounded-lg p-4">
              <p className="text-muted-foreground text-sm">Renewal Date</p>
              <p className="font-medium">{formatDate(digitalTool.renewal_date)}</p>
            </div>
          </div>
        </div>
        
        <Separator />
        
        <div>
          <h3 className="text-lg font-medium mb-4">User Allocation</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border rounded-lg p-4">
              <div className="flex items-center mb-2">
                <Users className="h-5 w-5 mr-2 text-primary" />
                <p className="font-medium">Active Users</p>
              </div>
              <p className="text-muted-foreground">
                {digitalTool.users_count} / {digitalTool.max_users} users
              </p>
            </div>
            <div className="border rounded-lg p-4">
              <div className="flex items-center mb-2">
                <Database className="h-5 w-5 mr-2 text-primary" />
                <p className="font-medium">Monthly Cost</p>
              </div>
              <p className="text-muted-foreground">
                ${digitalTool.monthly_cost} / month
              </p>
            </div>
          </div>
        </div>
        
        <Separator />
        
        <div>
          <h3 className="text-lg font-medium mb-4">Features</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {digitalTool.features.map((feature, index) => (
              <div key={index} className="border rounded-lg p-4">
                <p className="font-medium">{feature}</p>
              </div>
            ))}
          </div>
        </div>
        
        <Separator />
        
        <div>
          <h3 className="text-lg font-medium mb-4">Quick Actions</h3>
          <div className="flex flex-col sm:flex-row gap-2">
            <Button onClick={handleUpgradeSubscription}>
              Upgrade Subscription
            </Button>
            <Button variant="outline" onClick={handleAddUsers}>
              Add Users
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default OverviewTab;
