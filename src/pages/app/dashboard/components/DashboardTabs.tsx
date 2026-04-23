
import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DASHBOARD_TABS } from '../constants/dashboardTabs';
import OverviewTab from '../tabs/OverviewTab';
import VirtualOfficeTab from '../tabs/VirtualOfficeTab';
import BusinessSetupsTab from '../tabs/BusinessSetupsTab';
import PhysicalOfficeTab from '../tabs/PhysicalOfficeTab';
import DigitalToolsTab from '../tabs/DigitalToolsTab';
import ServiceCategoryTab from '../tabs/ServiceCategoryTab';
import { Badge } from "@/components/ui/badge";
import { Building2, Briefcase, FileText, Laptop, Users, GraduationCap, LayoutDashboard } from "lucide-react";

interface DashboardTabsProps {
  activeTab: string;
  onTabChange: (value: string) => void;
  services: any;
  analytics: any;
  serviceCounts: any;
}

// Helper function to get icon for each tab
const getTabIcon = (tabId: string) => {
  switch (tabId) {
    case 'overview':
      return <LayoutDashboard className="h-4 w-4 mr-2" />;
    case 'virtual-office':
      return <Building2 className="h-4 w-4 mr-2" />;
    case 'business-setups':
      return <FileText className="h-4 w-4 mr-2" />;
    case 'physical-office':
      return <Briefcase className="h-4 w-4 mr-2" />;
    case 'digital-tools':
      return <Laptop className="h-4 w-4 mr-2" />;
    case 'recruitment':
      return <Users className="h-4 w-4 mr-2" />;
    case 'training':
      return <GraduationCap className="h-4 w-4 mr-2" />;
    default:
      return null;
  }
};

const DashboardTabs: React.FC<DashboardTabsProps> = ({
  activeTab,
  onTabChange,
  services,
  analytics,
  serviceCounts
}) => {
  return (
    <div className="flex flex-col space-y-8">
      <Tabs value={activeTab} onValueChange={onTabChange} className="w-full">
        <div className="bg-card rounded-lg p-1 mb-8 shadow-sm border">
          <TabsList className="w-full max-w-full flex-nowrap overflow-x-auto whitespace-nowrap grid grid-flow-col justify-start gap-1 p-1 h-auto">
            {DASHBOARD_TABS.map((tab) => {
              const serviceCount = serviceCounts[tab.id === 'overview' ? 'total' : 
                tab.id === 'virtual-office' ? 'virtualOffice' :
                tab.id === 'business-setups' ? 'businessSetups' :
                tab.id === 'physical-office' ? 'physicalOffice' :
                tab.id === 'digital-tools' ? 'digitalTools' :
                tab.id === 'recruitment' ? 'recruitment' :
                tab.id === 'training' ? 'training' : tab.id
              ] || 0;
              return (
                <TabsTrigger 
                  key={tab.id} 
                  value={tab.id} 
                  className="min-w-max py-2 px-4 h-auto data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-md transition-all"
                >
                  <div className="flex items-center">
                    {getTabIcon(tab.id)}
                    {tab.label}
                    {serviceCount > 0 && tab.id !== 'overview' && (
                      <Badge variant="secondary" className="ml-2 bg-primary/20 hover:bg-primary/30">
                        {serviceCount}
                      </Badge>
                    )}
                  </div>
                </TabsTrigger>
              );
            })}
          </TabsList>
        </div>
        
        <div className="bg-card/60 backdrop-blur-sm p-6 rounded-lg shadow-sm border">
          <TabsContent value="overview" className="mt-0 space-y-6 animate-fade-in">
            <OverviewTab 
              loading={services.loading} 
              serviceCounts={serviceCounts}
              analytics={analytics}
              onViewDetails={onTabChange}
            />
          </TabsContent>
          
          <TabsContent value="virtual-office" className="mt-0 space-y-6 animate-fade-in">
            <VirtualOfficeTab 
              loading={services.loading}
              virtualOffices={services.virtualOffice}
              businessSetups={services.businessSetups}
              formatDate={(date) => new Date(date).toLocaleDateString()}
              getPlanDisplayName={(plan) => plan.charAt(0).toUpperCase() + plan.slice(1)}
            />
          </TabsContent>
          
          <TabsContent value="business-setups" className="mt-0 space-y-6 animate-fade-in">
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
          
          <TabsContent value="physical-office" className="mt-0 space-y-6 animate-fade-in">
            <PhysicalOfficeTab />
          </TabsContent>
          
          <TabsContent value="digital-tools" className="mt-0 space-y-6 animate-fade-in">
            <DigitalToolsTab
              digitalTools={services.digitalTools}
              isLoading={services.loading}
            />
          </TabsContent>
          
          <TabsContent value="recruitment" className="mt-0 space-y-6 animate-fade-in">
            <ServiceCategoryTab 
              title="Recruitment Services"
              icon={
                <div className="flex items-center justify-center h-12 w-12 rounded-full bg-primary/10">
                  <Users className="h-6 w-6 text-primary" />
                </div>
              }
              description="Find the right talent for your business with our comprehensive recruitment services."
              ctaText="Start Hiring"
              ctaLink="/app/recruitment"
            />
          </TabsContent>
          
          <TabsContent value="training" className="mt-0 space-y-6 animate-fade-in">
            <ServiceCategoryTab 
              title="Training Programs"
              icon={
                <div className="flex items-center justify-center h-12 w-12 rounded-full bg-primary/10">
                  <GraduationCap className="h-6 w-6 text-primary" />
                </div>
              }
              description="Develop your skills and knowledge with our range of professional training programs."
              ctaText="Browse Training Programs"
              ctaLink="/app/training"
            />
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
};

export default DashboardTabs;
