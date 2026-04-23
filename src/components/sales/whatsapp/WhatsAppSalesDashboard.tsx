import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MessageCircle, TrendingUp, Users, DollarSign, Clock, Phone } from "lucide-react";
import { useWhatsAppSales } from "@/hooks/sales/useWhatsAppSales";
import WhatsAppLeadManagement from "./WhatsAppLeadManagement";
import WhatsAppProductCatalog from "./WhatsAppProductCatalog";
import WhatsAppAnalytics from "./WhatsAppAnalytics";
import WhatsAppAutomation from "./WhatsAppAutomation";

const WhatsAppSalesDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const { 
    conversations, 
    analytics, 
    isLoading, 
    sendMessage, 
    escalateToHuman 
  } = useWhatsAppSales();

  const statsCards = [
    {
      title: "Active Conversations",
      value: analytics?.activeConversations || 0,
      icon: MessageCircle,
      description: "Currently active WhatsApp chats",
      trend: "+12% from last week"
    },
    {
      title: "Qualified Leads",
      value: analytics?.qualifiedLeads || 0,
      icon: Users,
      description: "Leads with score > 70",
      trend: "+8% from last week"
    },
    {
      title: "Revenue Pipeline",
      value: `$${(analytics?.revenuePipeline || 0).toLocaleString()}`,
      icon: DollarSign,
      description: "Potential revenue from WhatsApp leads",
      trend: "+23% from last week"
    },
    {
      title: "Avg Response Time",
      value: `${analytics?.avgResponseTime || 0}s`,
      icon: Clock,
      description: "AI response time",
      trend: "-15% from last week"
    }
  ];

  const recentConversations = conversations?.slice(0, 5) || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">WhatsApp Sales Hub</h1>
          <p className="text-muted-foreground">
            AI-powered sales automation and lead management
          </p>
        </div>
        <Button 
          onClick={() => setActiveTab('automation')}
          className="bg-gradient-primary text-white"
        >
          Configure Automation
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={index} className="border-accent/20">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <Icon className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  {stat.description}
                </p>
                <p className="text-xs text-emerald-600 mt-1">
                  {stat.trend}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Main Dashboard */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="leads">Leads</TabsTrigger>
          <TabsTrigger value="catalog">Catalog</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="automation">Automation</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Conversations */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageCircle className="h-5 w-5" />
                  Recent Conversations
                </CardTitle>
                <CardDescription>
                  Latest WhatsApp sales interactions
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {recentConversations.length > 0 ? (
                  recentConversations.map((conv, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border border-accent/20 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                          <Phone className="h-4 w-4 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium">{conv.phoneNumber}</p>
                          <p className="text-sm text-muted-foreground">
                            {conv.lastMessage}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge 
                          variant={conv.salesStage === 'closing' ? 'default' : 'secondary'}
                        >
                          {conv.salesStage}
                        </Badge>
                        <p className="text-xs text-muted-foreground mt-1">
                          Score: {conv.leadScore}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-muted-foreground py-8">
                    No recent conversations
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Quick Actions
                </CardTitle>
                <CardDescription>
                  Common sales operations
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => setActiveTab('leads')}
                >
                  View All Leads
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => setActiveTab('catalog')}
                >
                  Manage Product Catalog
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => setActiveTab('analytics')}
                >
                  View Analytics
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => setActiveTab('automation')}
                >
                  Setup Automation
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="leads">
          <WhatsAppLeadManagement />
        </TabsContent>

        <TabsContent value="catalog">
          <WhatsAppProductCatalog />
        </TabsContent>

        <TabsContent value="analytics">
          <WhatsAppAnalytics />
        </TabsContent>

        <TabsContent value="automation">
          <WhatsAppAutomation />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default WhatsAppSalesDashboard;