
import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { CheckCircle, Rocket, Save, Settings, Users } from "lucide-react";
import { toast } from "sonner";

interface FeaturePlaygroundProps {
  onComplete?: () => void;
}

export const FeaturePlayground: React.FC<FeaturePlaygroundProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [featuresCompleted, setFeaturesCompleted] = useState<string[]>([]);
  const totalFeatures = 4;

  const markFeatureCompleted = (featureId: string) => {
    if (featuresCompleted.includes(featureId)) return;
    
    const newCompletedFeatures = [...featuresCompleted, featureId];
    setFeaturesCompleted(newCompletedFeatures);
    
    const newProgress = (newCompletedFeatures.length / totalFeatures) * 100;
    setProgress(newProgress);
    
    toast.success(`Feature "${featureId}" tried successfully!`);
    
    if (newCompletedFeatures.length === totalFeatures && onComplete) {
      toast.success("All features explored! Playground completed.", {
        description: "You've successfully tried all the main features."
      });
      onComplete();
    }
  };
  
  return (
    <Card className="w-full max-w-3xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Rocket className="h-5 w-5 text-primary" />
          Feature Playground
        </CardTitle>
        <CardDescription>
          Try out key features in this safe environment without affecting your real data
        </CardDescription>
        <Progress value={progress} className="h-2 mt-2" />
      </CardHeader>
      
      <Tabs defaultValue="dashboard">
        <div className="px-6">
          <TabsList className="w-full">
            <TabsTrigger value="dashboard" className="flex-1">Dashboard</TabsTrigger>
            <TabsTrigger value="team" className="flex-1">Team</TabsTrigger>
            <TabsTrigger value="settings" className="flex-1">Settings</TabsTrigger>
            <TabsTrigger value="tools" className="flex-1">Tools</TabsTrigger>
          </TabsList>
        </div>
        
        <CardContent className="pt-6">
          <TabsContent value="dashboard">
            <div className="space-y-4">
              <div className="border rounded-md p-4">
                <h3 className="text-lg font-medium mb-2">Quick Overview</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  This is a sandbox environment of your dashboard. You can interact with elements 
                  here to get familiar with the interface.
                </p>
                <div className="grid grid-cols-3 gap-3">
                  <Card className="p-3">
                    <h4 className="text-sm font-medium">Active Services</h4>
                    <p className="text-2xl font-bold">5</p>
                  </Card>
                  <Card className="p-3">
                    <h4 className="text-sm font-medium">Team Members</h4>
                    <p className="text-2xl font-bold">3</p>
                  </Card>
                  <Card className="p-3">
                    <h4 className="text-sm font-medium">Tasks</h4>
                    <p className="text-2xl font-bold">12</p>
                  </Card>
                </div>
                <Button 
                  variant="outline" 
                  className="mt-4"
                  onClick={() => markFeatureCompleted('dashboard')}
                >
                  {featuresCompleted.includes('dashboard') ? (
                    <>
                      <CheckCircle className="h-4 w-4 mr-2 text-green-500" />
                      Explored
                    </>
                  ) : "Explore Dashboard"}
                </Button>
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="team">
            <div className="space-y-4">
              <div className="border rounded-md p-4">
                <h3 className="text-lg font-medium mb-2">Team Management</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Invite team members and manage their roles and permissions.
                </p>
                <div className="flex flex-col gap-2 mb-4">
                  <div className="flex items-center justify-between p-2 bg-muted rounded-md">
                    <div className="flex items-center gap-2">
                      <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center">
                        <Users className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">john@example.com</p>
                        <p className="text-xs text-muted-foreground">Admin</p>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Input placeholder="Email address" className="flex-1" />
                  <Button 
                    onClick={() => markFeatureCompleted('team')}
                  >
                    {featuresCompleted.includes('team') ? (
                      <>
                        <CheckCircle className="h-4 w-4 mr-2 text-green-500" />
                        Invited
                      </>
                    ) : "Invite"}
                  </Button>
                </div>
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="settings">
            <div className="space-y-4">
              <div className="border rounded-md p-4">
                <h3 className="text-lg font-medium mb-2">Workspace Settings</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Configure your workspace settings and preferences.
                </p>
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium">Workspace Name</label>
                    <Input defaultValue="My Workspace" className="mt-1" />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Description</label>
                    <Input defaultValue="Main workspace for the team" className="mt-1" />
                  </div>
                </div>
                <Button 
                  variant="outline" 
                  className="mt-4"
                  onClick={() => markFeatureCompleted('settings')}
                >
                  {featuresCompleted.includes('settings') ? (
                    <>
                      <CheckCircle className="h-4 w-4 mr-2 text-green-500" />
                      <Save className="h-4 w-4 mr-2" />
                      Saved
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4 mr-2" />
                      Save Changes
                    </>
                  )}
                </Button>
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="tools">
            <div className="space-y-4">
              <div className="border rounded-md p-4">
                <h3 className="text-lg font-medium mb-2">Available Tools</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Explore the various tools and integrations available to you.
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <Card className="p-3 flex items-center gap-2">
                    <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center">
                      <Settings className="h-4 w-4" />
                    </div>
                    <div>
                      <h4 className="text-sm font-medium">CRM</h4>
                      <p className="text-xs text-muted-foreground">Manage contacts</p>
                    </div>
                  </Card>
                  <Card className="p-3 flex items-center gap-2">
                    <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center">
                      <Settings className="h-4 w-4" />
                    </div>
                    <div>
                      <h4 className="text-sm font-medium">Analytics</h4>
                      <p className="text-xs text-muted-foreground">Track metrics</p>
                    </div>
                  </Card>
                </div>
                <Button 
                  variant="outline" 
                  className="mt-4"
                  onClick={() => markFeatureCompleted('tools')}
                >
                  {featuresCompleted.includes('tools') ? (
                    <>
                      <CheckCircle className="h-4 w-4 mr-2 text-green-500" />
                      Explored
                    </>
                  ) : "Try Tools"}
                </Button>
              </div>
            </div>
          </TabsContent>
        </CardContent>
      </Tabs>
      
      <CardFooter className="flex justify-between border-t p-4">
        <div className="text-sm text-muted-foreground">
          {featuresCompleted.length} of {totalFeatures} features explored
        </div>
        <Button 
          variant="default"
          disabled={featuresCompleted.length < totalFeatures}
          onClick={onComplete}
        >
          {featuresCompleted.length < totalFeatures ? 
            `Explore ${totalFeatures - featuresCompleted.length} more features` : 
            "Complete Playground"}
        </Button>
      </CardFooter>
    </Card>
  );
};
