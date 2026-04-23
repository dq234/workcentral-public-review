
import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Megaphone, 
  Mail, 
  BarChart3, 
  Settings, 
  CalendarDays, 
  Twitter, 
  Video, 
  Facebook,
  Youtube,
  Star
} from 'lucide-react';
import CampaignsTab from './CampaignsTab';
import EmailMarketingTab from './EmailMarketingTab';
import AnalyticsTab from './AnalyticsTab';
import SettingsTab from './SettingsTab';
import ContentPlannerTab from './ContentPlannerTab';
import SocialMediaTab from './SocialMediaTab';
import VideoChatTab from './VideoChatTab';
import SocialMediaClientSurvey from '../../SocialMediaClientSurvey';
import EnhancedMarketingAnalytics from '../EnhancedMarketingAnalytics';

const MarketingToolsTabs: React.FC = () => {
  return (
    <Tabs defaultValue="enhanced-analytics">
      <TabsList className="flex justify-start overflow-x-auto mb-8 pb-px">
        <TabsTrigger value="enhanced-analytics" className="gap-2">
          <BarChart3 className="h-4 w-4" />
          <span>AI Analytics</span>
        </TabsTrigger>
        <TabsTrigger value="campaigns" className="gap-2">
          <Megaphone className="h-4 w-4" />
          <span>Campaigns</span>
        </TabsTrigger>
        <TabsTrigger value="email" className="gap-2">
          <Mail className="h-4 w-4" />
          <span>Email</span>
        </TabsTrigger>
        <TabsTrigger value="social" className="gap-2">
          <Twitter className="h-4 w-4" />
          <span>Social Media</span>
        </TabsTrigger>
        <TabsTrigger value="content" className="gap-2">
          <CalendarDays className="h-4 w-4" />
          <span>Content</span>
        </TabsTrigger>
        <TabsTrigger value="analytics" className="gap-2">
          <BarChart3 className="h-4 w-4" />
          <span>Analytics</span>
        </TabsTrigger>
        <TabsTrigger value="videochat" className="gap-2">
          <Video className="h-4 w-4" />
          <span>Video Chat</span>
        </TabsTrigger>
        <TabsTrigger value="social-survey" className="gap-2">
          <Star className="h-4 w-4" />
          <span>Client Survey</span>
        </TabsTrigger>
        <TabsTrigger value="settings" className="gap-2">
          <Settings className="h-4 w-4" />
          <span>Settings</span>
        </TabsTrigger>
      </TabsList>
      
      <TabsContent value="enhanced-analytics">
        <EnhancedMarketingAnalytics />
      </TabsContent>
      
      <TabsContent value="campaigns">
        <CampaignsTab />
      </TabsContent>
      
      <TabsContent value="email">
        <EmailMarketingTab />
      </TabsContent>
      
      <TabsContent value="social">
        <SocialMediaTab />
      </TabsContent>
      
      <TabsContent value="content">
        <ContentPlannerTab />
      </TabsContent>
      
      <TabsContent value="analytics">
        <AnalyticsTab />
      </TabsContent>
      
      <TabsContent value="videochat">
        <VideoChatTab />
      </TabsContent>
      
      <TabsContent value="social-survey">
        <SocialMediaClientSurvey />
      </TabsContent>
      
      <TabsContent value="settings">
        <SettingsTab />
      </TabsContent>
    </Tabs>
  );
};

export default MarketingToolsTabs;
