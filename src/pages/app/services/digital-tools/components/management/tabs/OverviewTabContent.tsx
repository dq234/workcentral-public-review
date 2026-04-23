
import React from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Users, Database, CheckCircle2, ArrowUpCircle } from 'lucide-react';
import { useToast } from "@/components/ui/use-toast";
import { formatDate } from "@/pages/app/dashboard/utils";

interface OverviewTabContentProps {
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

const OverviewTabContent: React.FC<OverviewTabContentProps> = ({ digitalTool }) => {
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
    <Card className="shadow-sm border-muted/40 bg-card/60 backdrop-blur-sm">
      <CardHeader>
        <CardTitle>Subscription Details</CardTitle>
        <CardDescription>Information about your digital tool subscription</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <h3 className="text-lg font-medium">Subscription Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="border rounded-lg p-4 hover:border-primary/40 transition-colors duration-200 bg-card/70">
              <p className="text-muted-foreground text-sm">Tool</p>
              <p className="font-medium">{digitalTool.name}</p>
            </div>
            <div className="border rounded-lg p-4 hover:border-primary/40 transition-colors duration-200 bg-card/70">
              <p className="text-muted-foreground text-sm">Subscription Tier</p>
              <div className="flex items-center gap-2">
                <span className="font-medium">{digitalTool.subscription_tier}</span>
                <span className="px-2 py-0.5 rounded-full bg-green-100 text-green-800 text-xs font-medium">
                  {digitalTool.status}
                </span>
              </div>
            </div>
            <div className="border rounded-lg p-4 hover:border-primary/40 transition-colors duration-200 bg-card/70">
              <p className="text-muted-foreground text-sm">Renewal Date</p>
              <p className="font-medium">{formatDate(digitalTool.renewal_date)}</p>
            </div>
          </div>
        </div>
        
        <Separator />
        
        <div className="space-y-4">
          <h3 className="text-lg font-medium">User Allocation</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border rounded-lg p-4 hover:border-primary/40 transition-colors duration-200 bg-card/70">
              <div className="flex items-center mb-2">
                <Users className="h-5 w-5 mr-2 text-primary" />
                <p className="font-medium">Active Users</p>
              </div>
              <div className="mt-2">
                <div className="w-full bg-muted rounded-full h-2">
                  <div 
                    className="bg-primary rounded-full h-2" 
                    style={{ width: `${(digitalTool.users_count / digitalTool.max_users) * 100}%` }}
                  ></div>
                </div>
                <p className="text-muted-foreground text-sm mt-1">
                  {digitalTool.users_count} / {digitalTool.max_users} users
                </p>
              </div>
            </div>
            <div className="border rounded-lg p-4 hover:border-primary/40 transition-colors duration-200 bg-card/70">
              <div className="flex items-center mb-2">
                <Database className="h-5 w-5 mr-2 text-primary" />
                <p className="font-medium">Monthly Cost</p>
              </div>
              <p className="text-3xl font-bold mt-2">${digitalTool.monthly_cost}</p>
              <p className="text-muted-foreground text-sm">per month</p>
            </div>
          </div>
        </div>
        
        <Separator />
        
        <div className="space-y-4">
          <h3 className="text-lg font-medium">Features</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {digitalTool.features.map((feature, index) => (
              <div key={index} className="border rounded-lg p-4 hover:border-primary/40 transition-colors duration-200 bg-card/70 flex items-start">
                <CheckCircle2 className="h-5 w-5 mr-2 text-green-500 mt-0.5 flex-shrink-0" />
                <p className="font-medium">{feature}</p>
              </div>
            ))}
          </div>
        </div>
        
        <Separator />
        
        <div className="space-y-4">
          <h3 className="text-lg font-medium">Quick Actions</h3>
          <div className="flex flex-col sm:flex-row gap-3">
            <Button 
              onClick={handleUpgradeSubscription}
              className="gap-2 bg-gradient-to-r from-primary to-primary/80 hover:opacity-90 shadow-sm"
            >
              <ArrowUpCircle className="h-4 w-4" />
              Upgrade Subscription
            </Button>
            <Button 
              variant="outline" 
              onClick={handleAddUsers}
              className="gap-2 border-primary/20 hover:bg-primary/5 shadow-sm"
            >
              <Users className="h-4 w-4" />
              Add Users
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default OverviewTabContent;
