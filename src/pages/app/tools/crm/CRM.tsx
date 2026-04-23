
import React, { useState } from 'react';
import { useSubscription } from '@/hooks/useSubscription';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  LayoutDashboard, 
  Users, 
  Activity, 
  Mail,
  Building2,
  Target
} from 'lucide-react';

// Import CRM components
import CRMDashboard from './components/CRMDashboard';
import ContactsManagement from './components/contacts/ContactsManagement';
import ActivityCenter from './components/activities/ActivityCenter';
import EmailCommunicationCenter from './components/email/EmailCommunicationCenter';
import DealPipeline from './components/deals/DealPipeline';

const CRM: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 rounded-lg bg-gradient-to-br from-primary/20 to-primary/10">
          <Building2 className="h-6 w-6 text-primary" />
        </div>
        <div>
          <h1 className="text-3xl font-bold">Customer Relationship Management</h1>
          <p className="text-muted-foreground">Manage your customer relationships and business activities</p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="dashboard" className="flex items-center gap-2">
            <LayoutDashboard className="h-4 w-4" />
            Dashboard
          </TabsTrigger>
          <TabsTrigger value="contacts" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Contacts
          </TabsTrigger>
          <TabsTrigger value="deals" className="flex items-center gap-2">
            <Target className="h-4 w-4" />
            Deals
          </TabsTrigger>
          <TabsTrigger value="activities" className="flex items-center gap-2">
            <Activity className="h-4 w-4" />
            Activities
          </TabsTrigger>
          <TabsTrigger value="email" className="flex items-center gap-2">
            <Mail className="h-4 w-4" />
            Email
          </TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard">
          <CRMDashboard />
        </TabsContent>

        <TabsContent value="contacts">
          <ContactsManagement />
        </TabsContent>

        <TabsContent value="deals">
          <DealPipeline />
        </TabsContent>

        <TabsContent value="activities">
          <ActivityCenter />
        </TabsContent>

        <TabsContent value="email">
          <EmailCommunicationCenter />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default CRM;
