
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link } from 'react-router-dom';
import { Activity, ArrowRight, Bell, Bot, LayoutDashboard, Settings } from "lucide-react";
import { useDashboardServices } from './dashboard/hooks/useDashboardServices';
import { DASHBOARD_TABS } from './dashboard/constants/dashboardTabs';
import { toast } from "sonner";

// Enhanced components
import EnhancedDashboardHeader from './dashboard/components/EnhancedDashboardHeader';
import EnhancedServiceCard from './dashboard/components/EnhancedServiceCard';
import EnhancedActivityFeed from './dashboard/components/EnhancedActivityFeed';
import AIToolsIntegration from './tools/components/AIToolsIntegration';
import NotificationCenter from './dashboard/components/NotificationCenter';
import QuickActionsPanel from './dashboard/components/QuickActionsPanel';
import ServiceHealthIndicators from './dashboard/components/ServiceHealthIndicators';
import DashboardPreferencesDialog from './dashboard/components/DashboardPreferencesDialog';
import { useDashboardPreferences } from './dashboard/hooks/useDashboardPreferences';

// Original tabs
import VirtualOfficeTab from './dashboard/tabs/VirtualOfficeTab';
import BusinessSetupsTab from './dashboard/tabs/BusinessSetupsTab';
import PhysicalOfficeTab from './dashboard/tabs/PhysicalOfficeTab';
import DigitalToolsTab from './dashboard/tabs/DigitalToolsTab';
import ServiceCategoryTab from './dashboard/tabs/ServiceCategoryTab';

const CustomerDashboard: React.FC = () => {
  const { activeTab, services, serviceCounts, analytics, handleTabChange } = useDashboardServices();
  const { 
    preferences, 
    isWidgetVisible, 
    updateWidgetVisibility, 
    updateWidgetOrder,
    updateLayout,
    updateTheme, 
    resetToDefaults,
    getSortedWidgets 
  } = useDashboardPreferences();
  
  const [isNotificationCenterOpen, setIsNotificationCenterOpen] = useState(false);
  const [isPreferencesDialogOpen, setIsPreferencesDialogOpen] = useState(false);
  
  // Function to render the Overview tab content with enhanced UI
  const renderOverviewTab = () => {
    return (
      <div className="space-y-8">
        {/* Services Overview Cards */}
        {isWidgetVisible('serviceOverview') && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold">Your Services</h2>
              <Button variant="ghost" size="sm" className="text-sm gap-1">
                View all <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <EnhancedServiceCard
                title="Business Setup"
                count={serviceCounts.businessSetups}
                description="Active registrations"
                icon={LayoutDashboard}
                tabKey="business_setup"
                onViewDetails={handleTabChange}
                variant="primary"
              />
              
              <EnhancedServiceCard
                title="Virtual Office"
                count={serviceCounts.virtualOffice}
                description="Active subscriptions"
                icon={LayoutDashboard}
                tabKey="virtual-office"
                onViewDetails={handleTabChange}
                variant="secondary"
              />
              
              <EnhancedServiceCard
                title="Digital Tools"
                count={serviceCounts.digitalTools}
                description="Active tools"
                icon={LayoutDashboard}
                tabKey="digital_workspace"
                onViewDetails={handleTabChange}
              />
            </div>
          </div>
        )}
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Quick Actions Panel */}
          {isWidgetVisible('quickActions') && (
            <div className={`${preferences.layout === 'expanded' ? 'md:col-span-3' : 'md:col-span-1'}`}>
              <QuickActionsPanel />
            </div>
          )}
          
          {/* Service Health Indicators */}
          {isWidgetVisible('serviceHealth') && (
            <div className={`${preferences.layout === 'expanded' ? 'md:col-span-3' : preferences.layout === 'compact' ? 'md:col-span-1' : 'md:col-span-2'}`}>
              <ServiceHealthIndicators />
            </div>
          )}
          
          {/* AI Insights Panel */}
          {isWidgetVisible('aiInsights') && (
            <div className={`${preferences.layout === 'expanded' || preferences.layout === 'standard' ? 'md:col-span-3' : 'md:col-span-1'}`}>
              <AIToolsIntegration showExtendedPanel={preferences.layout !== 'compact'} />
            </div>
          )}
        </div>
        
        {/* Recent Activity Feed */}
        {isWidgetVisible('recentActivity') && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">Recent Activity</h2>
              <Button 
                variant="outline" 
                size="sm" 
                className="text-sm gap-1"
                onClick={() => toast.info("Activity Log", { description: "Your complete activity history is available in the Activity page." })}
              >
                View all <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>
            <EnhancedActivityFeed 
              activities={analytics?.activities || []}
              loading={services.loading}
            />
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="flex justify-between items-start">
        <EnhancedDashboardHeader 
          title="Customer Dashboard" 
          subtitle="Manage all your business services in one place" 
        />
        
        <div className="flex items-center gap-4">
          {/* Notifications Button */}
          <Button 
            variant="outline" 
            size="sm" 
            className="relative"
            onClick={() => setIsNotificationCenterOpen(!isNotificationCenterOpen)}
          >
            <Bell className="h-4 w-4" />
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
              3
            </span>
          </Button>
          
          {/* AI Assistant Button */}
          <Button variant="outline" size="sm" className="gap-2">
            <Bot className="h-4 w-4" />
            AI Assistant
          </Button>
          
          {/* Dashboard Customization */}
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setIsPreferencesDialogOpen(true)}
          >
            <Settings className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full mt-8">
        <TabsList className="w-full max-w-full bg-muted/50 mb-8 overflow-x-auto flex-nowrap whitespace-nowrap rounded-xl p-1">
          {DASHBOARD_TABS.map(tab => (
            <TabsTrigger 
              key={tab.id} 
              value={tab.id} 
              className="rounded-lg px-4 py-2 data-[state=active]:bg-background data-[state=active]:shadow-sm"
            >
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
        
        <TabsContent value="overview" className="mt-0 animate-fade-in">
          {renderOverviewTab()}
        </TabsContent>
        
        <TabsContent value="business_setup" className="mt-0 animate-fade-in">
          <BusinessSetupsTab 
            loading={services.loading}
            businessSetups={services.businessSetups}
            formatDate={(date) => new Date(date).toLocaleDateString()}
            getStatusBadge={(status) => (
              <span className={`px-2 py-1 rounded-full text-xs ${
                status === 'completed' ? 'bg-green-100 text-green-800' : 
                status === 'in-progress' ? 'bg-blue-100 text-blue-800' : 
                'bg-amber-100 text-amber-800'
              }`}>
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </span>
            )}
          />
        </TabsContent>
        
        <TabsContent value="virtual-office" className="mt-0 animate-fade-in">
          <VirtualOfficeTab 
            loading={services.loading}
            virtualOffices={services.virtualOffice}
            businessSetups={services.businessSetups}
            formatDate={(date) => new Date(date).toLocaleDateString()}
            getPlanDisplayName={(plan) => plan.charAt(0).toUpperCase() + plan.slice(1)}
          />
        </TabsContent>
        
        <TabsContent value="physical-office" className="mt-0 animate-fade-in">
          <PhysicalOfficeTab />
        </TabsContent>
        
        <TabsContent value="digital_workspace" className="mt-0 animate-fade-in">
          <DigitalToolsTab
            digitalTools={services.digitalTools}
            isLoading={services.loading}
          />
        </TabsContent>
        
        <TabsContent value="business_services" className="mt-0 animate-fade-in">
          <ServiceCategoryTab 
            title="Recruitment Services"
            icon={<div className="flex items-center justify-center h-12 w-12 rounded-full bg-muted-foreground/10">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>
            </div>}
            description="Find the right talent for your business with our comprehensive recruitment services."
                ctaText="Start Recruitment"
                ctaLink="/app/services/recruitment"
          />
        </TabsContent>
        
        <TabsContent value="training" className="mt-0 animate-fade-in">
          <ServiceCategoryTab 
            title="Training Programs"
            icon={<div className="flex items-center justify-center h-12 w-12 rounded-full bg-muted-foreground/10">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" /><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" /></svg>
            </div>}
            description="Develop your skills and knowledge with our range of professional training programs."
                ctaText="Browse Training Programs"
                ctaLink="/app/services/training"
          />
        </TabsContent>
      </Tabs>
      
      {/* Notification Center */}
      <NotificationCenter 
        isOpen={isNotificationCenterOpen}
        onClose={() => setIsNotificationCenterOpen(false)}
      />
      
      {/* Dashboard Preferences Dialog */}
      <DashboardPreferencesDialog
        open={isPreferencesDialogOpen}
        onOpenChange={setIsPreferencesDialogOpen}
        preferences={preferences}
        onUpdatePreferences={(newPreferences) => {
          updateLayout(newPreferences.layout);
          updateTheme(newPreferences.theme);
          Object.entries(newPreferences.widgets).forEach(([widgetId, settings]) => {
            updateWidgetVisibility(widgetId as keyof typeof preferences.widgets, settings.visible);
            updateWidgetOrder(widgetId as keyof typeof preferences.widgets, settings.order);
          });
        }}
        onResetToDefaults={resetToDefaults}
      />
    </div>
  );
};

export default CustomerDashboard;
