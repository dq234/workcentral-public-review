import React, { useState } from 'react';
import { useSubscription } from '@/hooks/useSubscription';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { HelpCircle, MessageSquare, Users, FileText, Code, Ticket, BarChart3 } from 'lucide-react';
import SupportDashboard from '../../../components/support/SupportDashboard';
import HelpCenter from '../../../components/support/HelpCenter';
import MyTickets from '../../../components/support/MyTickets';
import LiveChat from '../../../components/support/LiveChat';
import Community from '../../../components/support/Community';
import Resources from '../../../components/support/Resources';
import ApiDocs from '../../../components/support/ApiDocs';

const SupportToolPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Gradient Hero Header */}
      <div className="rounded-2xl border border-border/50 bg-gradient-to-r from-primary/10 via-secondary/5 to-background p-6 backdrop-blur-sm shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-xl bg-primary/10 border border-primary/20">
              <HelpCircle className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                Support Center
              </h1>
              <p className="text-muted-foreground">Get help, find answers, and connect with our community</p>
            </div>
          </div>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-7 bg-muted/50 backdrop-blur-sm">
          <TabsTrigger value="dashboard" className="flex items-center gap-2 data-[state=active]:bg-background data-[state=active]:shadow-sm">
            <BarChart3 className="h-4 w-4" />
            <span className="hidden lg:inline">Dashboard</span>
          </TabsTrigger>
          <TabsTrigger value="help-center" className="flex items-center gap-2 data-[state=active]:bg-background data-[state=active]:shadow-sm">
            <HelpCircle className="h-4 w-4" />
            <span className="hidden lg:inline">Help Center</span>
          </TabsTrigger>
          <TabsTrigger value="my-tickets" className="flex items-center gap-2 data-[state=active]:bg-background data-[state=active]:shadow-sm">
            <Ticket className="h-4 w-4" />
            <span className="hidden lg:inline">My Tickets</span>
          </TabsTrigger>
          <TabsTrigger value="live-chat" className="flex items-center gap-2 data-[state=active]:bg-background data-[state=active]:shadow-sm">
            <MessageSquare className="h-4 w-4" />
            <span className="hidden lg:inline">Live Chat</span>
          </TabsTrigger>
          <TabsTrigger value="community" className="flex items-center gap-2 data-[state=active]:bg-background data-[state=active]:shadow-sm">
            <Users className="h-4 w-4" />
            <span className="hidden lg:inline">Community</span>
          </TabsTrigger>
          <TabsTrigger value="resources" className="flex items-center gap-2 data-[state=active]:bg-background data-[state=active]:shadow-sm">
            <FileText className="h-4 w-4" />
            <span className="hidden lg:inline">Resources</span>
          </TabsTrigger>
          <TabsTrigger value="api-docs" className="flex items-center gap-2 data-[state=active]:bg-background data-[state=active]:shadow-sm">
            <Code className="h-4 w-4" />
            <span className="hidden lg:inline">API Docs</span>
          </TabsTrigger>
        </TabsList>

        <div className="rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm shadow-sm overflow-hidden">
          <TabsContent value="dashboard" className="m-0">
            <SupportDashboard />
          </TabsContent>

          <TabsContent value="help-center" className="m-0">
            <HelpCenter />
          </TabsContent>

          <TabsContent value="my-tickets" className="m-0">
            <MyTickets />
          </TabsContent>

          <TabsContent value="live-chat" className="m-0">
            <LiveChat />
          </TabsContent>

          <TabsContent value="community" className="m-0">
            <Community />
          </TabsContent>

          <TabsContent value="resources" className="m-0">
            <Resources />
          </TabsContent>

          <TabsContent value="api-docs" className="m-0">
            <ApiDocs />
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
};

export default SupportToolPage;
