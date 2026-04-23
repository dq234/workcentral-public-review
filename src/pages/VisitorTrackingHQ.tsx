import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import VisitorTrackingDashboard from '@/components/VisitorTrackingDashboard';
import CustomerJourneyFlow from '@/components/CustomerJourneyFlow';
import ChatWidget from '@/components/ChatWidget';

const VisitorTrackingHQ: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold tracking-tight">Visitor Tracking & Customer Journey HQ</h1>
          <p className="text-muted-foreground">
            Complete visitor analytics and customer journey management - Better than SalesIQ
          </p>
        </div>
      </div>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Customer Journey</TabsTrigger>
          <TabsTrigger value="analytics">Live Analytics</TabsTrigger>
          <TabsTrigger value="chat">Chat Management</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <CustomerJourneyFlow />
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <VisitorTrackingDashboard />
        </TabsContent>

        <TabsContent value="chat" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Chat Widget Management</CardTitle>
              <CardDescription>
                Manage your website chat widget and visitor interactions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-4 border rounded-lg bg-muted/50">
                  <h3 className="font-semibold mb-2">Chat Widget Preview</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    This is how the chat widget appears to your website visitors:
                  </p>
                  <div className="relative h-96 bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg overflow-hidden">
                    <div className="absolute inset-0 bg-white/50 backdrop-blur-sm"></div>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <p className="text-muted-foreground">Your website content</p>
                    </div>
                    <ChatWidget />
                  </div>
                </div>
                
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="p-4 border rounded-lg">
                    <h4 className="font-semibold mb-2">✅ Features Included</h4>
                    <ul className="space-y-1 text-sm">
                      <li>• AI-powered responses</li>
                      <li>• Lead capture forms</li>
                      <li>• Human agent handoff</li>
                      <li>• Real-time notifications</li>
                      <li>• Mobile responsive</li>
                      <li>• Customizable branding</li>
                    </ul>
                  </div>
                  
                  <div className="p-4 border rounded-lg">
                    <h4 className="font-semibold mb-2">📊 Performance Metrics</h4>
                    <ul className="space-y-1 text-sm">
                      <li>• Engagement rate: 8.5%</li>
                      <li>• Lead conversion: 32%</li>
                      <li>• Response time: &lt;1s</li>
                      <li>• Satisfaction: 94%</li>
                      <li>• 24/7 availability</li>
                      <li>• Multi-language support</li>
                    </ul>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default VisitorTrackingHQ;