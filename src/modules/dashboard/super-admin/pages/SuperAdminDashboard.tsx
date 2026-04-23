
import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart3, Users, Activity, TrendingUp, Shield, Settings, Zap, Brain } from "lucide-react";
import SystemHealth from '../components/SystemHealth';
import CustomerAnalytics from '../components/CustomerAnalytics';
import PlatformMetrics from '../components/PlatformMetrics';
import BusinessInsights from '../components/BusinessInsights';
import ServiceManager from '../components/ServiceManager';

// Dashboard sections with enhanced organization
const dashboardSections = [
  { 
    id: "overview", 
    label: "Overview", 
    icon: BarChart3, 
    category: "Core",
    description: "Key platform metrics and real-time status"
  },
  { 
    id: "analytics", 
    label: "Analytics", 
    icon: TrendingUp, 
    category: "Intelligence",
    description: "Customer insights and business intelligence"
  },
  { 
    id: "performance", 
    label: "Performance", 
    icon: Activity, 
    category: "System",
    description: "System health and performance monitoring"
  },
  { 
    id: "services", 
    label: "Services", 
    icon: Settings, 
    category: "Management",
    description: "Service management and orchestration"
  }
];

const categories = [
  { name: "Core", color: "bg-primary/10 text-primary border-primary/20" },
  { name: "Intelligence", color: "bg-secondary/10 text-secondary border-secondary/20" },
  { name: "System", color: "bg-destructive/10 text-destructive border-destructive/20" },
  { name: "Management", color: "bg-accent/10 text-accent-foreground border-accent/20" }
];

const SuperAdminDashboard: React.FC = () => {
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // Set up real-time subscriptions for live data updates
    const systemHealthChannel = supabase
      .channel('system-health-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'performance_metrics'
        },
        (payload) => {
          console.log('Performance metrics updated:', payload);
          // The useQuery hooks will automatically refetch due to their refetch intervals
        }
      )
      .subscribe((status) => {
        setIsConnected(status === 'SUBSCRIBED');
      });

    const platformMetricsChannel = supabase
      .channel('platform-metrics-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'profiles'
        },
        (payload) => {
          console.log('User profiles updated:', payload);
        }
      )
      .subscribe();

    const financialChannel = supabase
      .channel('financial-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'booking_payments'
        },
        (payload) => {
          console.log('Financial data updated:', payload);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(systemHealthChannel);
      supabase.removeChannel(platformMetricsChannel);
      supabase.removeChannel(financialChannel);
    };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20 p-6 space-y-8">
      <Helmet>
        <title>Super Admin Dashboard | WorkCentral</title>
        <meta name="description" content="Super admin dashboard for platform management and analytics" />
      </Helmet>
      
      {/* Enhanced Header */}
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-secondary/10 to-primary/10 rounded-2xl blur-xl opacity-50" />
        <Card className="relative border-0 bg-card/80 backdrop-blur-sm shadow-xl">
          <CardHeader className="pb-8">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-primary/10 border border-primary/20">
                <BarChart3 className="h-8 w-8 text-primary" />
              </div>
              <div className="flex-1">
                <CardTitle className="text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                  Super Admin Dashboard
                </CardTitle>
                <CardDescription className="text-lg mt-2">
                  Platform management and business intelligence overview with real-time monitoring
                </CardDescription>
              </div>
              <div className="flex gap-2">
                <Badge variant="outline" className={`${isConnected ? 'bg-green-500/10 text-green-600 border-green-500/20' : 'bg-red-500/10 text-red-600 border-red-500/20'}`}>
                  {isConnected ? '● Live Connected' : '● Connecting...'}
                </Badge>
                <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
                  Enterprise
                </Badge>
              </div>
            </div>
          </CardHeader>
        </Card>
      </div>

      {/* Enhanced Dashboard with Tabs */}
      <Tabs defaultValue="overview" className="space-y-8">
        {/* Category Navigation */}
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <Badge key={category.name} variant="outline" className={`${category.color} px-3 py-1.5 text-sm font-medium`}>
                {category.name}
              </Badge>
            ))}
          </div>
          
          {/* Enhanced Tab Navigation */}
          <Card className="border-0 bg-card/50 backdrop-blur-sm">
            <CardContent className="p-2">
              <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 gap-1 bg-transparent h-auto p-1">
                {dashboardSections.map((section) => {
                  const IconComponent = section.icon;
                  const categoryColor = categories.find(c => c.name === section.category)?.color || "";
                  
                  return (
                    <TabsTrigger
                      key={section.id}
                      value={section.id}
                      className="flex flex-col items-center gap-2 p-4 h-auto text-center data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:border-primary/20 hover:bg-muted/50 transition-all duration-200 relative group"
                    >
                      <div className="flex items-center justify-center p-2 rounded-lg bg-muted/20 group-data-[state=active]:bg-primary/10 transition-colors">
                        <IconComponent className="h-5 w-5" />
                      </div>
                      <div className="space-y-1">
                        <div className="text-sm font-medium leading-tight">{section.label}</div>
                        <Badge variant="outline" className={`${categoryColor} text-[10px] px-1 py-0 h-auto`}>
                          {section.category}
                        </Badge>
                      </div>
                    </TabsTrigger>
                  );
                })}
              </TabsList>
            </CardContent>
          </Card>
        </div>

        {/* Enhanced Tab Content */}
        {dashboardSections.map((section) => {
          const IconComponent = section.icon;
          
          return (
            <TabsContent key={section.id} value={section.id} className="space-y-6">
              {/* Context Header for Each Tab */}
              <Card className="border-0 bg-gradient-to-r from-card/80 to-muted/20 backdrop-blur-sm">
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-primary/10 border border-primary/20">
                      <IconComponent className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-xl">{section.label}</CardTitle>
                      <CardDescription>{section.description}</CardDescription>
                    </div>
                    <div className="ml-auto">
                      <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
                        {section.category}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
              </Card>
              
              {/* Content Container with Enhanced Styling */}
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-b from-muted/5 to-transparent rounded-2xl" />
                <div className="relative space-y-6">
                  {section.id === "overview" && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <div className="rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm p-6 shadow-sm">
                        <SystemHealth />
                      </div>
                      <div className="rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm p-6 shadow-sm">
                        <PlatformMetrics />
                      </div>
                    </div>
                  )}
                  
                  {section.id === "analytics" && (
                    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                      <div className="xl:col-span-2 rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm p-6 shadow-sm">
                        <CustomerAnalytics />
                      </div>
                      <div className="rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm p-6 shadow-sm">
                        <BusinessInsights />
                      </div>
                    </div>
                  )}
                  
                  {section.id === "performance" && (
                    <div className="rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm p-6 shadow-sm">
                      <SystemHealth />
                    </div>
                  )}
                  
                  {section.id === "services" && (
                    <div className="rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm p-6 shadow-sm">
                      <ServiceManager />
                    </div>
                  )}
                </div>
              </div>
            </TabsContent>
          );
        })}
      </Tabs>
    </div>
  );
};

export default SuperAdminDashboard;
