
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/hooks/useAuth';
import { 
  Building, 
  Users, 
  Briefcase, 
  Settings, 
  BarChart3,
  MessageSquare,
  FileText,
  Calendar
} from 'lucide-react';

interface UnifiedDashboardProps {
  defaultTab?: string;
}

const UnifiedDashboard: React.FC<UnifiedDashboardProps> = ({ defaultTab = 'overview' }) => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState(defaultTab);

  const services = [
    {
      id: 'virtual-office',
      name: 'Virtual Office',
      icon: Building,
      description: 'Professional business address and mail handling',
      status: 'active'
    },
    {
      id: 'business-setup',
      name: 'Business Setup',
      icon: Briefcase,
      description: 'Company registration and legal setup',
      status: 'pending'
    },
    {
      id: 'workspace',
      name: 'Workspace',
      icon: Users,
      description: 'Meeting rooms and coworking spaces',
      status: 'available'
    },
    {
      id: 'tools',
      name: 'Digital Tools',
      icon: Settings,
      description: 'CRM, analytics, and business tools',
      status: 'active'
    }
  ];

  return (
    <div className="container mx-auto px-4 py-6 max-w-7xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Welcome back, {user?.email?.split('@')[0]}</h1>
        <p className="text-muted-foreground">
          Manage all your business services from one unified dashboard
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid grid-cols-6 mb-8 max-w-2xl">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="services">Services</TabsTrigger>
          <TabsTrigger value="tools">Tools</TabsTrigger>
          <TabsTrigger value="community">Community</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {services.map((service) => {
              const Icon = service.icon;
              return (
                <Card key={service.id} className="hover:shadow-md transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <Icon className="h-8 w-8 text-primary" />
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        service.status === 'active' ? 'bg-green-100 text-green-800' :
                        service.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-blue-100 text-blue-800'
                      }`}>
                        {service.status}
                      </span>
                    </div>
                    <CardTitle className="text-lg">{service.name}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">{service.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Quick Stats
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span>Active Services</span>
                    <span className="font-medium">2</span>
                  </div>
                  <div className="flex justify-between">
                    <span>This Month</span>
                    <span className="font-medium">₦45,000</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Support Tickets</span>
                    <span className="font-medium">0</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Recent Activity
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="text-sm">
                    <p className="font-medium">Virtual Office Setup</p>
                    <p className="text-muted-foreground">2 days ago</p>
                  </div>
                  <div className="text-sm">
                    <p className="font-medium">Account Created</p>
                    <p className="text-muted-foreground">1 week ago</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="services" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {services.map((service) => {
              const Icon = service.icon;
              return (
                <Card key={service.id} className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <Icon className="h-10 w-10 text-primary" />
                      <div>
                        <CardTitle>{service.name}</CardTitle>
                        <p className="text-sm text-muted-foreground">{service.description}</p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <span className={`px-3 py-1 rounded-full text-sm ${
                      service.status === 'active' ? 'bg-green-100 text-green-800' :
                      service.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-blue-100 text-blue-800'
                    }`}>
                      {service.status}
                    </span>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="tools" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Digital Tools</CardTitle>
              <p className="text-muted-foreground">Access your business tools and integrations</p>
            </CardHeader>
            <CardContent>
              <p className="text-center py-8 text-muted-foreground">
                Digital tools dashboard being enhanced...
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="community" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                Member Community
              </CardTitle>
              <p className="text-muted-foreground">Connect with other WorkCentral members</p>
            </CardHeader>
            <CardContent>
              <p className="text-center py-8 text-muted-foreground">
                Community features being developed...
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Analytics Dashboard
              </CardTitle>
              <p className="text-muted-foreground">Track your business metrics and performance</p>
            </CardHeader>
            <CardContent>
              <p className="text-center py-8 text-muted-foreground">
                Analytics dashboard being enhanced...
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Account Settings
              </CardTitle>
              <p className="text-muted-foreground">Manage your account preferences</p>
            </CardHeader>
            <CardContent>
              <p className="text-center py-8 text-muted-foreground">
                Settings panel being developed...
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default UnifiedDashboard;
