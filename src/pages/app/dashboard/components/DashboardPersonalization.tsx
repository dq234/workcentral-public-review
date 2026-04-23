
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";
import { Settings, Layout, Palette, Bell, Eye } from 'lucide-react';

interface DashboardPreferences {
  layout: 'compact' | 'standard' | 'expanded';
  theme: 'light' | 'dark' | 'auto';
  widgets: {
    serviceOverview: { visible: boolean; order: number };
    quickActions: { visible: boolean; order: number };
    recentActivity: { visible: boolean; order: number };
    serviceHealth: { visible: boolean; order: number };
    aiInsights: { visible: boolean; order: number };
    billingInfo: { visible: boolean; order: number };
  };
  notifications: {
    email: boolean;
    browser: boolean;
    serviceUpdates: boolean;
    billingAlerts: boolean;
  };
}

interface DashboardPersonalizationProps {
  preferences: DashboardPreferences;
  onUpdatePreferences: (preferences: DashboardPreferences) => void;
  onResetToDefaults: () => void;
}

const DashboardPersonalization: React.FC<DashboardPersonalizationProps> = ({
  preferences,
  onUpdatePreferences,
  onResetToDefaults
}) => {
  const [localPreferences, setLocalPreferences] = useState<DashboardPreferences>(preferences);

  const handleSave = () => {
    onUpdatePreferences(localPreferences);
  };

  const updateWidgetVisibility = (widgetId: keyof typeof preferences.widgets, visible: boolean) => {
    setLocalPreferences(prev => ({
      ...prev,
      widgets: {
        ...prev.widgets,
        [widgetId]: { ...prev.widgets[widgetId], visible }
      }
    }));
  };

  const updateNotificationSetting = (setting: keyof typeof preferences.notifications, value: boolean) => {
    setLocalPreferences(prev => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        [setting]: value
      }
    }));
  };

  const widgetLabels = {
    serviceOverview: 'Service Overview Cards',
    quickActions: 'Quick Actions Panel',
    recentActivity: 'Recent Activity Feed',
    serviceHealth: 'Service Health Indicators',
    aiInsights: 'AI Insights & Recommendations',
    billingInfo: 'Billing Information'
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Settings className="h-4 w-4 mr-2" />
          Customize Dashboard
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Dashboard Preferences</DialogTitle>
          <DialogDescription>
            Customize your dashboard layout, widgets, and notification settings
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Layout Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Layout className="h-4 w-4" />
                Layout
              </CardTitle>
            </CardHeader>
            <CardContent>
              <RadioGroup 
                value={localPreferences.layout} 
                onValueChange={(value: 'compact' | 'standard' | 'expanded') => 
                  setLocalPreferences(prev => ({ ...prev, layout: value }))
                }
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="compact" id="compact" />
                  <Label htmlFor="compact">
                    Compact - Minimal widgets, more content
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="standard" id="standard" />
                  <Label htmlFor="standard">
                    Standard - Balanced layout with all features
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="expanded" id="expanded" />
                  <Label htmlFor="expanded">
                    Expanded - Maximum information display
                  </Label>
                </div>
              </RadioGroup>
            </CardContent>
          </Card>

          {/* Theme Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="h-4 w-4" />
                Theme
              </CardTitle>
            </CardHeader>
            <CardContent>
              <RadioGroup 
                value={localPreferences.theme} 
                onValueChange={(value: 'light' | 'dark' | 'auto') => 
                  setLocalPreferences(prev => ({ ...prev, theme: value }))
                }
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="light" id="light" />
                  <Label htmlFor="light">Light</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="dark" id="dark" />
                  <Label htmlFor="dark">Dark</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="auto" id="auto" />
                  <Label htmlFor="auto">Auto (System)</Label>
                </div>
              </RadioGroup>
            </CardContent>
          </Card>

          {/* Widget Visibility */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="h-4 w-4" />
                Dashboard Widgets
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Object.entries(localPreferences.widgets).map(([widgetId, config]) => (
                  <div key={widgetId} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Label htmlFor={`widget-${widgetId}`}>
                        {widgetLabels[widgetId as keyof typeof widgetLabels]}
                      </Label>
                      <Badge variant="outline" className="text-xs">
                        Order: {config.order}
                      </Badge>
                    </div>
                    <Switch
                      id={`widget-${widgetId}`}
                      checked={config.visible}
                      onCheckedChange={(checked) => 
                        updateWidgetVisibility(widgetId as keyof typeof preferences.widgets, checked)
                      }
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Notification Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-4 w-4" />
                Notifications
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label htmlFor="email-notifications">Email Notifications</Label>
                  <Switch
                    id="email-notifications"
                    checked={localPreferences.notifications.email}
                    onCheckedChange={(checked) => updateNotificationSetting('email', checked)}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="browser-notifications">Browser Notifications</Label>
                  <Switch
                    id="browser-notifications"
                    checked={localPreferences.notifications.browser}
                    onCheckedChange={(checked) => updateNotificationSetting('browser', checked)}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="service-updates">Service Updates</Label>
                  <Switch
                    id="service-updates"
                    checked={localPreferences.notifications.serviceUpdates}
                    onCheckedChange={(checked) => updateNotificationSetting('serviceUpdates', checked)}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="billing-alerts">Billing Alerts</Label>
                  <Switch
                    id="billing-alerts"
                    checked={localPreferences.notifications.billingAlerts}
                    onCheckedChange={(checked) => updateNotificationSetting('billingAlerts', checked)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex justify-between">
            <Button variant="outline" onClick={onResetToDefaults}>
              Reset to Defaults
            </Button>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setLocalPreferences(preferences)}>
                Cancel
              </Button>
              <Button onClick={handleSave}>
                Save Changes
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DashboardPersonalization;
