import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Settings, Palette, Globe, Bell, Shield, Key, ExternalLink } from 'lucide-react';

export const SettingsPanel: React.FC = () => {
  // Mock settings data
  const settings = {
    theme: 'System',
    timezone: 'Lagos (WAT)',
    language: 'English',
    notifications: {
      email: true,
      sms: false,
      push: true,
      billing: true
    }
  };

  const settingsGroups = [
    {
      title: 'Appearance',
      icon: Palette,
      items: [
        { label: 'Theme', value: settings.theme, action: () => {} },
        { label: 'Language', value: settings.language, action: () => {} }
      ]
    },
    {
      title: 'Regional',
      icon: Globe,
      items: [
        { label: 'Timezone', value: settings.timezone, action: () => {} }
      ]
    },
    {
      title: 'Security',
      icon: Shield,
      items: [
        { label: 'Change Password', value: '', action: () => {} },
        { label: 'Two-Factor Auth', value: 'Enabled', action: () => {} }
      ]
    }
  ];

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <Settings className="h-5 w-5 text-primary" />
          Settings & Preferences
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Notification Settings */}
        <div className="space-y-3">
          <h4 className="font-medium flex items-center gap-2">
            <Bell className="h-4 w-4" />
            Notifications
          </h4>
          <div className="space-y-3">
            {Object.entries(settings.notifications).map(([key, value]) => (
              <div key={key} className="flex items-center justify-between">
                <label className="text-sm capitalize">{key} notifications</label>
                <Switch checked={value} />
              </div>
            ))}
          </div>
        </div>

        {/* Settings Groups */}
        {settingsGroups.map((group, groupIndex) => (
          <div key={groupIndex} className="space-y-2">
            <h4 className="font-medium flex items-center gap-2">
              <group.icon className="h-4 w-4" />
              {group.title}
            </h4>
            <div className="space-y-1">
              {group.items.map((item, itemIndex) => (
                <button
                  key={itemIndex}
                  onClick={item.action}
                  className="w-full p-3 text-left rounded-lg border bg-card hover:bg-accent/50 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{item.label}</span>
                    <div className="flex items-center gap-2">
                      {item.value && (
                        <Badge variant="outline" className="text-xs">
                          {item.value}
                        </Badge>
                      )}
                      <ExternalLink className="h-3 w-3 text-muted-foreground" />
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ))}

        {/* Quick Actions */}
        <div className="space-y-2 pt-4 border-t">
          <Button variant="outline" size="sm" className="w-full">
            <Key className="h-4 w-4 mr-2" />
            Account Settings
          </Button>
          <Button variant="outline" size="sm" className="w-full">
            <Shield className="h-4 w-4 mr-2" />
            Privacy & Security
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};