import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  VisitorDashboard,
  MarketLaunchPanel,
  LiveDemoPanel,
  ClientCustomizerPanel,
  CaseStudiesPanel,
  VisitorCheckIn,
  VisitorPreregistration,
  VisitorReportsAnalytics,
  VisitorSettings,
  EnhancedVisitorCheckIn,
  VisitorQRCodeGenerator,
  VisitorHistory
} from '@/components/visitor-management';
import { UnifiedVisitorDashboard } from '@/components/visitor-management/UnifiedVisitorDashboard';
import { VisitorSecurityCenter } from '@/components/visitor-management/VisitorSecurityCenter';
import { RealTimeNotifications } from '@/components/visitor-management/RealTimeNotifications';
import { Users, Rocket, BarChart3, Settings, Play, Palette, FileText, Shield, UserPlus, TrendingUp } from 'lucide-react';

export const VisitorManagementPage = () => {
  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      <RealTimeNotifications />
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-primary via-primary/80 to-primary/60 bg-clip-text text-transparent">
          Visitor Management System
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Enterprise-grade visitor management platform ready for global market launch
        </p>
      </div>

      <Tabs defaultValue="dashboard" className="w-full">
        <TabsList className="grid w-full grid-cols-4 lg:grid-cols-9">
          <TabsTrigger value="dashboard" className="flex items-center gap-1">
            <BarChart3 className="h-3 w-3" />
            <span className="hidden sm:inline">Dashboard</span>
          </TabsTrigger>
          <TabsTrigger value="checkin" className="flex items-center gap-1">
            <UserPlus className="h-3 w-3" />
            <span className="hidden sm:inline">Check-in</span>
          </TabsTrigger>
          <TabsTrigger value="preregistration" className="flex items-center gap-1">
            <Users className="h-3 w-3" />
            <span className="hidden sm:inline">Pre-reg</span>
          </TabsTrigger>
          <TabsTrigger value="security" className="flex items-center gap-1">
            <Shield className="h-3 w-3" />
            <span className="hidden sm:inline">Security</span>
          </TabsTrigger>
          <TabsTrigger value="analytics" className="flex items-center gap-1">
            <TrendingUp className="h-3 w-3" />
            <span className="hidden sm:inline">Analytics</span>
          </TabsTrigger>
          <TabsTrigger value="demo" className="flex items-center gap-1">
            <Play className="h-3 w-3" />
            <span className="hidden sm:inline">Demo</span>
          </TabsTrigger>
          <TabsTrigger value="customizer" className="flex items-center gap-1">
            <Palette className="h-3 w-3" />
            <span className="hidden sm:inline">Custom</span>
          </TabsTrigger>
          <TabsTrigger value="case-studies" className="flex items-center gap-1">
            <FileText className="h-3 w-3" />
            <span className="hidden sm:inline">Cases</span>
          </TabsTrigger>
          <TabsTrigger value="settings" className="flex items-center gap-1">
            <Settings className="h-3 w-3" />
            <span className="hidden sm:inline">Settings</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard" className="mt-8">
          <UnifiedVisitorDashboard />
        </TabsContent>

        <TabsContent value="checkin" className="mt-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <EnhancedVisitorCheckIn />
            <VisitorPreregistration />
          </div>
        </TabsContent>

        <TabsContent value="preregistration" className="mt-8">
          <VisitorPreregistration />
        </TabsContent>

        <TabsContent value="security" className="mt-8">
          <VisitorSecurityCenter />
        </TabsContent>

        <TabsContent value="analytics" className="mt-8">
          <VisitorReportsAnalytics />
        </TabsContent>

        <TabsContent value="demo" className="mt-8">
          <LiveDemoPanel />
        </TabsContent>

        <TabsContent value="customizer" className="mt-8">
          <ClientCustomizerPanel />
        </TabsContent>

        <TabsContent value="case-studies" className="mt-8">
          <CaseStudiesPanel />
        </TabsContent>

        <TabsContent value="settings" className="mt-8">
          <VisitorSettings />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default VisitorManagementPage;