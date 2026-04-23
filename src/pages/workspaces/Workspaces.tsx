
import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Building, Users, Settings, Plus, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useWorkspace } from '@/hooks/useWorkspace';

const Workspaces: React.FC = () => {
  const { activeWorkspace } = useWorkspace();

  return (
    <>
      <Helmet>
        <title>My Workspaces | WorkCentral</title>
        <meta name="description" content="Manage your personal workspaces and team collaboration" />
      </Helmet>
      
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">My Workspaces</h1>
            <p className="text-muted-foreground">Access and manage your workspace environments</p>
          </div>
          <Button variant="outline">
            <Settings className="h-4 w-4 mr-2" />
            Workspace Settings
          </Button>
        </div>

        {/* Active Workspace */}
        <Card className="border-primary/20 bg-primary/5">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Building className="h-6 w-6 text-primary" />
                <div>
                  <CardTitle className="flex items-center gap-2">
                    {activeWorkspace?.name || 'My Workspace'}
                    <Badge variant="default">Active</Badge>
                  </CardTitle>
                  <CardDescription>Your current active workspace</CardDescription>
                </div>
              </div>
              <Button>
                <ArrowRight className="h-4 w-4 mr-2" />
                Enter Workspace
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  <span>You</span>
                </div>
                <Badge variant="outline" className="text-green-600 border-green-200">Online</Badge>
              </div>
              <Button variant="ghost" size="sm">
                <Settings className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardContent className="flex flex-col items-center justify-center p-6 text-center">
              <Settings className="h-8 w-8 text-muted-foreground mb-3" />
              <h3 className="font-medium mb-2">Workspace Settings</h3>
              <p className="text-sm text-muted-foreground">Customize your workspace preferences</p>
            </CardContent>
          </Card>
          
          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardContent className="flex flex-col items-center justify-center p-6 text-center">
              <Users className="h-8 w-8 text-muted-foreground mb-3" />
              <h3 className="font-medium mb-2">Invite Members</h3>
              <p className="text-sm text-muted-foreground">Add team members to your workspace</p>
            </CardContent>
          </Card>
          
          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardContent className="flex flex-col items-center justify-center p-6 text-center">
              <Building className="h-8 w-8 text-muted-foreground mb-3" />
              <h3 className="font-medium mb-2">Workspace Analytics</h3>
              <p className="text-sm text-muted-foreground">View usage and performance metrics</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
};

export default Workspaces;
