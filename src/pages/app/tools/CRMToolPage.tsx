import React, { useState } from 'react';
import { useSubscription } from '@/hooks/useSubscription';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { isNativeApp } from '@/utils/capacitor/platformDetector';
import { 
  BarChart3, 
  Users, 
  Target, 
  TrendingUp, 
  MessageSquare, 
  Calendar,
  Settings,
  Zap,
  PieChart,
  FileText,
  Brain,
  Mic,
  CloudOff
} from 'lucide-react';

// Enhanced CRM Components
import CRMDashboard from './crm/components/CRMDashboard';
import ContactsManager from './crm/components/ContactsManager';
import DealsManager from './crm/components/DealsManager';
import SalesPipeline from './crm/components/SalesPipeline';
import CommunicationCenter from './crm/components/CommunicationCenter';
import ActivityScheduler from './crm/components/ActivityScheduler';
import CRMAutomation from './crm/components/CRMAutomation';
import CRMAnalytics from './crm/components/CRMAnalytics';
import CRMReports from './crm/components/CRMReports';
import CRMSettings from './crm/components/CRMSettings';
import EnhancedPipeline from './crm/components/deals/EnhancedPipeline';
import EmailIntegration from './crm/components/email/EmailIntegration';
import AdvancedAnalytics from './crm/components/analytics/AdvancedAnalytics';

// Mobile & AI Components
import { MobileCRMLayout } from '@/components/crm/mobile/MobileCRMLayout';
import { MobileDashboard } from '@/components/crm/mobile/MobileDashboard';
import { ConversationAI } from '@/components/crm/ai/ConversationAI';
import { PredictiveAnalytics } from '@/components/crm/ai/PredictiveAnalytics';
import { VoiceCommandProcessor } from '@/components/crm/ai/VoiceCommandProcessor';
import { OfflineSync } from '@/components/crm/mobile/OfflineSync';

const CRMToolPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const isMobile = window.innerWidth < 768;

  // Mobile-optimized component
  if (isMobile || isNativeApp()) {
    return (
      <MobileCRMLayout 
        title="CRM" 
        currentTab={activeTab} 
        onTabChange={setActiveTab}
      >
        {activeTab === 'dashboard' && <MobileDashboard />}
        {activeTab === 'contacts' && <ContactsManager />}
        {activeTab === 'deals' && <DealsManager />}
        {activeTab === 'activities' && <ActivityScheduler />}
      </MobileCRMLayout>
    );
  }

  return (
    <>
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-gradient-to-br from-primary/20 to-primary/10">
              <Users className="h-8 w-8 text-primary" />
            </div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                Customer Relationship Management
              </h1>
              <p className="text-lg text-muted-foreground mt-1">
                Manage relationships, accelerate sales, and grow your business with intelligent CRM
              </p>
            </div>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-6 lg:grid-cols-12 h-auto p-1">
            <TabsTrigger value="dashboard" className="flex items-center gap-2 flex-col lg:flex-row py-3">
              <BarChart3 className="h-4 w-4" />
              <span className="text-xs lg:text-sm">Dashboard</span>
            </TabsTrigger>
            <TabsTrigger value="contacts" className="flex items-center gap-2 flex-col lg:flex-row py-3">
              <Users className="h-4 w-4" />
              <span className="text-xs lg:text-sm">Contacts</span>
            </TabsTrigger>
            <TabsTrigger value="deals" className="flex items-center gap-2 flex-col lg:flex-row py-3">
              <Target className="h-4 w-4" />
              <span className="text-xs lg:text-sm">Deals</span>
            </TabsTrigger>
            <TabsTrigger value="pipeline" className="flex items-center gap-2 flex-col lg:flex-row py-3">
              <TrendingUp className="h-4 w-4" />
              <span className="text-xs lg:text-sm">Pipeline</span>
            </TabsTrigger>
            <TabsTrigger value="communication" className="flex items-center gap-2 flex-col lg:flex-row py-3">
              <MessageSquare className="h-4 w-4" />
              <span className="text-xs lg:text-sm">Communication</span>
            </TabsTrigger>
            <TabsTrigger value="activities" className="flex items-center gap-2 flex-col lg:flex-row py-3">
              <Calendar className="h-4 w-4" />
              <span className="text-xs lg:text-sm">Activities</span>
            </TabsTrigger>
            <TabsTrigger value="automation" className="flex items-center gap-2 flex-col lg:flex-row py-3">
              <Zap className="h-4 w-4" />
              <span className="text-xs lg:text-sm">Automation</span>
            </TabsTrigger>
            <TabsTrigger value="analytics" className="flex items-center gap-2 flex-col lg:flex-row py-3">
              <PieChart className="h-4 w-4" />
              <span className="text-xs lg:text-sm">Analytics</span>
            </TabsTrigger>
            <TabsTrigger value="reports" className="flex items-center gap-2 flex-col lg:flex-row py-3">
              <FileText className="h-4 w-4" />
              <span className="text-xs lg:text-sm">Reports</span>
            </TabsTrigger>
            <TabsTrigger value="ai-conversation" className="flex items-center gap-2 flex-col lg:flex-row py-3">
              <Brain className="h-4 w-4" />
              <span className="text-xs lg:text-sm">AI Chat</span>
            </TabsTrigger>
            <TabsTrigger value="predictive" className="flex items-center gap-2 flex-col lg:flex-row py-3">
              <TrendingUp className="h-4 w-4" />
              <span className="text-xs lg:text-sm">Predictive</span>
            </TabsTrigger>
            <TabsTrigger value="voice" className="flex items-center gap-2 flex-col lg:flex-row py-3">
              <Mic className="h-4 w-4" />
              <span className="text-xs lg:text-sm">Voice</span>
            </TabsTrigger>
            <TabsTrigger value="offline" className="flex items-center gap-2 flex-col lg:flex-row py-3">
              <CloudOff className="h-4 w-4" />
              <span className="text-xs lg:text-sm">Offline</span>
            </TabsTrigger>
            <TabsTrigger value="settings" className="flex items-center gap-2 flex-col lg:flex-row py-3">
              <Settings className="h-4 w-4" />
              <span className="text-xs lg:text-sm">Settings</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="space-y-6">
            <CRMDashboard />
          </TabsContent>

          <TabsContent value="contacts" className="space-y-6">
            <ContactsManager />
          </TabsContent>

          <TabsContent value="deals" className="space-y-6">
            <DealsManager />
          </TabsContent>

          <TabsContent value="pipeline" className="space-y-6">
            <EnhancedPipeline />
          </TabsContent>

          <TabsContent value="communication" className="space-y-6">
            <EmailIntegration />
          </TabsContent>

          <TabsContent value="activities" className="space-y-6">
            <ActivityScheduler />
          </TabsContent>

          <TabsContent value="automation" className="space-y-6">
            <CRMAutomation />
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <AdvancedAnalytics />
          </TabsContent>

          <TabsContent value="reports" className="space-y-6">
            <CRMReports />
          </TabsContent>

          <TabsContent value="ai-conversation" className="space-y-6">
            <ConversationAI />
          </TabsContent>

          <TabsContent value="predictive" className="space-y-6">
            <PredictiveAnalytics />
          </TabsContent>

          <TabsContent value="voice" className="space-y-6">
            <VoiceCommandProcessor />
          </TabsContent>

          <TabsContent value="offline" className="space-y-6">
            <OfflineSync />
          </TabsContent>

          <TabsContent value="settings" className="space-y-6">
            <CRMSettings />
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
};

export default CRMToolPage;