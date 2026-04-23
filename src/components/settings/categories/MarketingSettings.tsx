import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Megaphone, Mail, Share2, BarChart3, Target, Zap } from 'lucide-react';
import { useUnifiedSettings } from '@/hooks/settings/useUnifiedSettings';

interface MarketingSettingsProps {
  workspaceId?: string;
}

export const MarketingSettings: React.FC<MarketingSettingsProps> = ({ workspaceId }) => {
  const { getSetting, updateSetting, isUpdating } = useUnifiedSettings('marketing', workspaceId);

  const handleSettingChange = (key: string, value: any) => {
    updateSetting({ settingKey: key, value, scope: workspaceId ? 'workspace' : 'user' });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Megaphone className="h-4 w-4" />
            Marketing Configuration
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="campaigns" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="campaigns">Campaigns</TabsTrigger>
              <TabsTrigger value="email">Email</TabsTrigger>
              <TabsTrigger value="social">Social Media</TabsTrigger>
              <TabsTrigger value="analytics">Analytics</TabsTrigger>
            </TabsList>

            <TabsContent value="campaigns" className="space-y-4">
              <h3 className="text-lg font-medium flex items-center gap-2">
                <Target className="h-5 w-5" />
                Campaign Management
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Default Campaign Type</Label>
                  <Select
                    value={getSetting('default_campaign_type', 'email')}
                    onValueChange={(value) => handleSettingChange('default_campaign_type', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="email">Email Campaign</SelectItem>
                      <SelectItem value="social">Social Media</SelectItem>
                      <SelectItem value="ppc">PPC / Paid Ads</SelectItem>
                      <SelectItem value="content">Content Marketing</SelectItem>
                      <SelectItem value="event">Event Marketing</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Campaign Approval Process</Label>
                  <Select
                    value={getSetting('campaign_approval', 'manager')}
                    onValueChange={(value) => handleSettingChange('campaign_approval', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="auto">Auto Approve</SelectItem>
                      <SelectItem value="manager">Manager Approval</SelectItem>
                      <SelectItem value="marketing_lead">Marketing Lead</SelectItem>
                      <SelectItem value="multi_level">Multi-Level</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Budget Tracking</Label>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={getSetting('budget_tracking', true)}
                      onCheckedChange={(checked) => handleSettingChange('budget_tracking', checked)}
                    />
                    <span className="text-sm text-muted-foreground">
                      Track spending per campaign
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>A/B Testing</Label>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={getSetting('ab_testing_enabled', true)}
                      onCheckedChange={(checked) => handleSettingChange('ab_testing_enabled', checked)}
                    />
                    <span className="text-sm text-muted-foreground">
                      Enable A/B testing for campaigns
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>UTM Parameter Tracking</Label>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={getSetting('utm_tracking', true)}
                      onCheckedChange={(checked) => handleSettingChange('utm_tracking', checked)}
                    />
                    <span className="text-sm text-muted-foreground">
                      Auto-append UTM parameters to campaign links
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Campaign Performance Alerts</Label>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={getSetting('campaign_alerts', true)}
                      onCheckedChange={(checked) => handleSettingChange('campaign_alerts', checked)}
                    />
                    <span className="text-sm text-muted-foreground">
                      Notify when campaigns underperform
                    </span>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="email" className="space-y-4">
              <h3 className="text-lg font-medium flex items-center gap-2">
                <Mail className="h-5 w-5" />
                Email Marketing
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Default Sender Name</Label>
                  <Input
                    value={getSetting('email_sender_name', '')}
                    onChange={(e) => handleSettingChange('email_sender_name', e.target.value)}
                    placeholder="Your Company"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Default Reply-To Email</Label>
                  <Input
                    type="email"
                    value={getSetting('email_reply_to', '')}
                    onChange={(e) => handleSettingChange('email_reply_to', e.target.value)}
                    placeholder="marketing@company.com"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Email Send Limit (per day)</Label>
                  <Input
                    type="number"
                    value={getSetting('daily_email_limit', 5000)}
                    onChange={(e) => handleSettingChange('daily_email_limit', parseInt(e.target.value))}
                    min="100"
                    max="100000"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Unsubscribe Handling</Label>
                  <Select
                    value={getSetting('unsubscribe_handling', 'immediate')}
                    onValueChange={(value) => handleSettingChange('unsubscribe_handling', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="immediate">Immediate Removal</SelectItem>
                      <SelectItem value="preference_center">Preference Center</SelectItem>
                      <SelectItem value="category_opt_out">Category Opt-Out</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Double Opt-In</Label>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={getSetting('double_opt_in', true)}
                      onCheckedChange={(checked) => handleSettingChange('double_opt_in', checked)}
                    />
                    <span className="text-sm text-muted-foreground">
                      Require email confirmation for subscriptions
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Bounce Handling</Label>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={getSetting('auto_bounce_handling', true)}
                      onCheckedChange={(checked) => handleSettingChange('auto_bounce_handling', checked)}
                    />
                    <span className="text-sm text-muted-foreground">
                      Automatically remove bounced emails
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Email Templates Branding</Label>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={getSetting('email_branding', true)}
                      onCheckedChange={(checked) => handleSettingChange('email_branding', checked)}
                    />
                    <span className="text-sm text-muted-foreground">
                      Apply brand styles to email templates
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Spam Score Check</Label>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={getSetting('spam_check', true)}
                      onCheckedChange={(checked) => handleSettingChange('spam_check', checked)}
                    />
                    <span className="text-sm text-muted-foreground">
                      Check emails against spam filters before sending
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Default Email Footer</Label>
                <Textarea
                  value={getSetting('email_footer', '')}
                  onChange={(e) => handleSettingChange('email_footer', e.target.value)}
                  placeholder="Company address, unsubscribe link, and legal notices..."
                  rows={3}
                />
              </div>
            </TabsContent>

            <TabsContent value="social" className="space-y-4">
              <h3 className="text-lg font-medium flex items-center gap-2">
                <Share2 className="h-5 w-5" />
                Social Media
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Auto-Post Schedule</Label>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={getSetting('auto_post_enabled', false)}
                      onCheckedChange={(checked) => handleSettingChange('auto_post_enabled', checked)}
                    />
                    <span className="text-sm text-muted-foreground">
                      Automatically schedule social media posts
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Default Posting Time</Label>
                  <Input
                    type="time"
                    value={getSetting('default_post_time', '10:00')}
                    onChange={(e) => handleSettingChange('default_post_time', e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Hashtag Suggestions</Label>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={getSetting('hashtag_suggestions', true)}
                      onCheckedChange={(checked) => handleSettingChange('hashtag_suggestions', checked)}
                    />
                    <span className="text-sm text-muted-foreground">
                      Suggest relevant hashtags for posts
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Social Listening</Label>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={getSetting('social_listening', false)}
                      onCheckedChange={(checked) => handleSettingChange('social_listening', checked)}
                    />
                    <span className="text-sm text-muted-foreground">
                      Monitor brand mentions across platforms
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Content Approval</Label>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={getSetting('social_approval', true)}
                      onCheckedChange={(checked) => handleSettingChange('social_approval', checked)}
                    />
                    <span className="text-sm text-muted-foreground">
                      Require approval before publishing
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Cross-Platform Publishing</Label>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={getSetting('cross_platform_publish', true)}
                      onCheckedChange={(checked) => handleSettingChange('cross_platform_publish', checked)}
                    />
                    <span className="text-sm text-muted-foreground">
                      Publish to multiple platforms simultaneously
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Default Brand Hashtags</Label>
                <Input
                  value={getSetting('brand_hashtags', '')}
                  onChange={(e) => handleSettingChange('brand_hashtags', e.target.value)}
                  placeholder="#YourBrand #YourIndustry"
                />
              </div>
            </TabsContent>

            <TabsContent value="analytics" className="space-y-4">
              <h3 className="text-lg font-medium flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Marketing Analytics
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Attribution Model</Label>
                  <Select
                    value={getSetting('attribution_model', 'last_touch')}
                    onValueChange={(value) => handleSettingChange('attribution_model', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="first_touch">First Touch</SelectItem>
                      <SelectItem value="last_touch">Last Touch</SelectItem>
                      <SelectItem value="linear">Linear</SelectItem>
                      <SelectItem value="time_decay">Time Decay</SelectItem>
                      <SelectItem value="position_based">Position Based</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Reporting Frequency</Label>
                  <Select
                    value={getSetting('reporting_frequency', 'weekly')}
                    onValueChange={(value) => handleSettingChange('reporting_frequency', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="biweekly">Bi-Weekly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Conversion Tracking</Label>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={getSetting('conversion_tracking', true)}
                      onCheckedChange={(checked) => handleSettingChange('conversion_tracking', checked)}
                    />
                    <span className="text-sm text-muted-foreground">
                      Track conversions across all channels
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>ROI Calculations</Label>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={getSetting('roi_tracking', true)}
                      onCheckedChange={(checked) => handleSettingChange('roi_tracking', checked)}
                    />
                    <span className="text-sm text-muted-foreground">
                      Calculate ROI for each campaign
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Funnel Analytics</Label>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={getSetting('funnel_analytics', true)}
                      onCheckedChange={(checked) => handleSettingChange('funnel_analytics', checked)}
                    />
                    <span className="text-sm text-muted-foreground">
                      Track marketing funnel performance
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Competitor Analysis</Label>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={getSetting('competitor_analysis', false)}
                      onCheckedChange={(checked) => handleSettingChange('competitor_analysis', checked)}
                    />
                    <span className="text-sm text-muted-foreground">
                      Track competitor marketing activities
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Automated Reports</Label>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={getSetting('auto_reports', true)}
                      onCheckedChange={(checked) => handleSettingChange('auto_reports', checked)}
                    />
                    <span className="text-sm text-muted-foreground">
                      Send automated marketing reports to stakeholders
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Heatmap Tracking</Label>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={getSetting('heatmap_tracking', false)}
                      onCheckedChange={(checked) => handleSettingChange('heatmap_tracking', checked)}
                    />
                    <span className="text-sm text-muted-foreground">
                      Track user interaction heatmaps on landing pages
                    </span>
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-2 pt-4">
        <Button variant="outline" disabled={isUpdating}>
          Reset to Defaults
        </Button>
        <Button disabled={isUpdating}>
          {isUpdating ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>
    </div>
  );
};
