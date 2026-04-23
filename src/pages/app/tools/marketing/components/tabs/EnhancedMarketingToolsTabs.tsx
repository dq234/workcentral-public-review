import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TrendingUp, Mail, Share2, Calendar, BarChart3, Brain, Video, Target } from "lucide-react";
import CampaignsTab from './CampaignsTab';
import EmailMarketingTab from './EmailMarketingTab';
import SocialMediaTab from './SocialMediaTab';
import ContentPlannerTab from './ContentPlannerTab';
import { EnhancedContentPlanner } from '../enhanced/EnhancedContentPlanner';

const EnhancedMarketingToolsTabs: React.FC = () => {
  return (
    <div className="w-full">
      <Tabs defaultValue="campaigns" className="w-full">
        <TabsList className="grid w-full grid-cols-8">
          <TabsTrigger value="campaigns" className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Campaigns
          </TabsTrigger>
          <TabsTrigger value="email" className="flex items-center gap-2">
            <Mail className="h-4 w-4" />
            Email
          </TabsTrigger>
          <TabsTrigger value="social" className="flex items-center gap-2">
            <Share2 className="h-4 w-4" />
            Social
          </TabsTrigger>
          <TabsTrigger value="content" className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Content
          </TabsTrigger>
          <TabsTrigger value="enhanced-content" className="flex items-center gap-2">
            <Brain className="h-4 w-4" />
            AI Content
          </TabsTrigger>
          <TabsTrigger value="analytics" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Analytics
          </TabsTrigger>
          <TabsTrigger value="collaboration" className="flex items-center gap-2">
            <Video className="h-4 w-4" />
            Collaborate
          </TabsTrigger>
          <TabsTrigger value="automation" className="flex items-center gap-2">
            <Target className="h-4 w-4" />
            Automation
          </TabsTrigger>
        </TabsList>

        <TabsContent value="campaigns" className="mt-6">
          <CampaignsTab />
        </TabsContent>

        <TabsContent value="email" className="mt-6">
          <EmailMarketingTab />
        </TabsContent>

        <TabsContent value="social" className="mt-6">
          <SocialMediaTab />
        </TabsContent>

        <TabsContent value="content" className="mt-6">
          <ContentPlannerTab />
        </TabsContent>

        <TabsContent value="enhanced-content" className="mt-6">
          <EnhancedContentPlanner />
        </TabsContent>

        <TabsContent value="analytics" className="mt-6">
          <div className="text-center py-8">
            <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Advanced Analytics</h3>
            <p className="text-muted-foreground">
              AI-powered insights and predictive analytics being developed
            </p>
          </div>
        </TabsContent>

        <TabsContent value="collaboration" className="mt-6">
          <div className="text-center py-8">
            <Video className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Video Collaboration</h3>
            <p className="text-muted-foreground">
              Real-time collaboration tools and video chat integration
            </p>
          </div>
        </TabsContent>

        <TabsContent value="automation" className="mt-6">
          <div className="text-center py-8">
            <Target className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Marketing Automation</h3>
            <p className="text-muted-foreground">
              Intelligent automation workflows and lead scoring
            </p>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default EnhancedMarketingToolsTabs;