
import React from "react";
import AppLayout from "@/components/layout/AppLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, Layers, BarChart3, Users, Settings } from "lucide-react";
import { useNavigate } from "react-router-dom";

export const Dashboard = () => {
  const navigate = useNavigate();

  return (
    <AppLayout>
      <div className="container mx-auto px-4 pt-8 max-w-6xl">
        <div className="flex flex-col gap-6">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight">
              Welcome to your <span className="text-gradient-primary">Dashboard</span>
            </h1>
            <p className="text-muted-foreground">
              Manage your services and access all your business tools from one place
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="premium-card">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <CardTitle>Virtual Office</CardTitle>
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Layers className="h-5 w-5 text-primary" />
                  </div>
                </div>
                <CardDescription>Manage your virtual office services</CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full justify-between" onClick={() => navigate("/app/services/virtual-office")}>
                  Explore <ArrowRight className="h-4 w-4" />
                </Button>
              </CardContent>
            </Card>

            <Card className="premium-card">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <CardTitle>Digital Tools</CardTitle>
                  <div className="h-10 w-10 rounded-full bg-secondary/10 flex items-center justify-center">
                    <BarChart3 className="h-5 w-5 text-secondary" />
                  </div>
                </div>
                <CardDescription>Access your business management tools</CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full justify-between" onClick={() => navigate("/app/tools")}>
                  Explore <ArrowRight className="h-4 w-4" />
                </Button>
              </CardContent>
            </Card>

            <Card className="premium-card">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <CardTitle>Team</CardTitle>
                  <div className="h-10 w-10 rounded-full bg-blue-500/10 flex items-center justify-center">
                    <Users className="h-5 w-5 text-blue-500" />
                  </div>
                </div>
                <CardDescription>Manage your team and permissions</CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full justify-between" onClick={() => navigate("/app/team")}>
                  Explore <ArrowRight className="h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          </div>

          <Card className="premium-card mt-4">
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Your Recent Activity</CardTitle>
                <Button variant="outline" size="sm" className="text-sm">
                  View All
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* This would be connected to actual user activity data */}
                <ActivityItem 
                  title="Virtual Office Setup" 
                  description="Completed initial configuration"
                  time="1 hour ago"
                  icon={<Layers className="h-4 w-4" />}
                />
                <ActivityItem 
                  title="Profile Updated" 
                  description="Changed contact information"
                  time="2 days ago"
                  icon={<Settings className="h-4 w-4" />}
                />
                <ActivityItem 
                  title="Team Member Added" 
                  description="Invited john@example.com to your workspace"
                  time="1 week ago"
                  icon={<Users className="h-4 w-4" />}
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
};

const ActivityItem = ({ 
  title, 
  description, 
  time, 
  icon 
}: { 
  title: string; 
  description: string; 
  time: string; 
  icon: React.ReactNode 
}) => (
  <div className="flex items-start gap-4 p-3 rounded-lg hover:bg-muted/50 transition-colors">
    <div className="bg-primary/10 p-2 rounded-full">
      {icon}
    </div>
    <div className="flex-1">
      <h4 className="text-sm font-medium">{title}</h4>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
    <div className="text-xs text-muted-foreground whitespace-nowrap">
      {time}
    </div>
  </div>
);
