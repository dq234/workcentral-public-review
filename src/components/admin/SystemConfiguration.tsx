
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  Settings, 
  Shield, 
  Database, 
  Globe, 
  Palette,
  Bell,
  Lock,
  Save,
  AlertCircle
} from 'lucide-react';
import { useTenant } from '@/contexts/TenantContext';
import { useWorkspaceSettings, useUpdateWorkspaceSettings } from '@/hooks/admin/useWorkspaceSettings';
import { Alert, AlertDescription } from '@/components/ui/alert';

const SystemConfiguration: React.FC = () => {
  const { tenantId, tenantName } = useTenant();
  
  const { 
    data: settings, 
    isLoading: settingsLoading, 
    error: settingsError 
  } = useWorkspaceSettings(tenantId);

  const updateSettingsMutation = useUpdateWorkspaceSettings(tenantId);

  const handleSave = async () => {
    if (!settings) return;
    try {
      await updateSettingsMutation.mutateAsync(settings);
    } catch (error) {
      console.error('Failed to save settings:', error);
    }
  };

  const updateSetting = (section: string, key: string, value: any) => {
    // This would update local state if we were managing it locally
    // For now, we'll just trigger a save when implemented
    console.log('Update setting:', { section, key, value });
  };

  const updateBasicSetting = (key: string, value: string) => {
    // This would update local state if we were managing it locally
    console.log('Update basic setting:', { key, value });
  };

  if (settingsError) {
    return (
      <div className="space-y-6">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Failed to load workspace settings. Please try again later.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">System Configuration</h1>
          <p className="text-muted-foreground">
            Manage organization settings and preferences
          </p>
        </div>
        <Button onClick={handleSave}>
          <Save className="h-4 w-4 mr-2" />
          Save Changes
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Basic Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Settings className="h-5 w-5 mr-2" />
              Basic Settings
            </CardTitle>
            <CardDescription>
              Configure basic organization information
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="orgName">Organization Name</Label>
              {settingsLoading ? (
                <Skeleton className="h-9 w-full" />
              ) : (
                <Input
                  id="orgName"
                  value={settings?.organizationName || ''}
                  onChange={(e) => updateBasicSetting('organizationName', e.target.value)}
                />
              )}
            </div>
            <div>
              <Label htmlFor="description">Description</Label>
              {settingsLoading ? (
                <Skeleton className="h-20 w-full" />
              ) : (
                <Textarea
                  id="description"
                  value={settings?.description || ''}
                  onChange={(e) => updateBasicSetting('description', e.target.value)}
                />
              )}
            </div>
            <div>
              <Label htmlFor="website">Website</Label>
              {settingsLoading ? (
                <Skeleton className="h-9 w-full" />
              ) : (
                <Input
                  id="website"
                  value={settings?.website || ''}
                  onChange={(e) => updateBasicSetting('website', e.target.value)}
                />
              )}
            </div>
            <div>
              <Label htmlFor="supportEmail">Support Email</Label>
              {settingsLoading ? (
                <Skeleton className="h-9 w-full" />
              ) : (
                <Input
                  id="supportEmail"
                  type="email"
                  value={settings?.supportEmail || ''}
                  onChange={(e) => updateBasicSetting('supportEmail', e.target.value)}
                />
              )}
            </div>
          </CardContent>
        </Card>

        {/* Notification Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Bell className="h-5 w-5 mr-2" />
              Notifications
            </CardTitle>
            <CardDescription>
              Configure notification preferences
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {settingsLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-6 w-full" />
                <Skeleton className="h-6 w-full" />
                <Skeleton className="h-6 w-full" />
                <Skeleton className="h-6 w-full" />
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <Label htmlFor="emailNotifications">Email Notifications</Label>
                  <Switch
                    id="emailNotifications"
                    checked={settings?.notifications?.emailNotifications || false}
                    onCheckedChange={(checked) => updateSetting('notifications', 'emailNotifications', checked)}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="smsNotifications">SMS Notifications</Label>
                  <Switch
                    id="smsNotifications"
                    checked={settings?.notifications?.smsNotifications || false}
                    onCheckedChange={(checked) => updateSetting('notifications', 'smsNotifications', checked)}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="pushNotifications">Push Notifications</Label>
                  <Switch
                    id="pushNotifications"
                    checked={settings?.notifications?.pushNotifications || false}
                    onCheckedChange={(checked) => updateSetting('notifications', 'pushNotifications', checked)}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="weeklyReports">Weekly Reports</Label>
                  <Switch
                    id="weeklyReports"
                    checked={settings?.notifications?.weeklyReports || false}
                    onCheckedChange={(checked) => updateSetting('notifications', 'weeklyReports', checked)}
                  />
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Security Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Shield className="h-5 w-5 mr-2" />
              Security Settings
            </CardTitle>
            <CardDescription>
              Configure security and access control
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {settingsLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-6 w-full" />
                <Skeleton className="h-9 w-full" />
                <Skeleton className="h-9 w-full" />
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <Label htmlFor="twoFactor">Require Two-Factor Authentication</Label>
                  <Switch
                    id="twoFactor"
                    checked={settings?.security?.twoFactorRequired || false}
                    onCheckedChange={(checked) => updateSetting('security', 'twoFactorRequired', checked)}
                  />
                </div>
                <div>
                  <Label htmlFor="sessionTimeout">Session Timeout (minutes)</Label>
                  <Input
                    id="sessionTimeout"
                    type="number"
                    value={settings?.security?.sessionTimeout || 30}
                    onChange={(e) => updateSetting('security', 'sessionTimeout', parseInt(e.target.value))}
                  />
                </div>
                <div>
                  <Label htmlFor="loginAttempts">Max Login Attempts</Label>
                  <Input
                    id="loginAttempts"
                    type="number"
                    value={settings?.security?.loginAttempts || 5}
                    onChange={(e) => updateSetting('security', 'loginAttempts', parseInt(e.target.value))}
                  />
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Branding Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Palette className="h-5 w-5 mr-2" />
              Branding
            </CardTitle>
            <CardDescription>
              Customize your organization's appearance
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {settingsLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-9 w-full" />
                <Skeleton className="h-9 w-full" />
                <Skeleton className="h-9 w-full" />
              </div>
            ) : (
              <>
                <div>
                  <Label htmlFor="primaryColor">Primary Color</Label>
                  <Input
                    id="primaryColor"
                    type="color"
                    value={settings?.branding?.primaryColor || '#3b82f6'}
                    onChange={(e) => updateSetting('branding', 'primaryColor', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="logoUrl">Logo URL</Label>
                  <Input
                    id="logoUrl"
                    value={settings?.branding?.logoUrl || ''}
                    onChange={(e) => updateSetting('branding', 'logoUrl', e.target.value)}
                    placeholder="https://example.com/logo.png"
                  />
                </div>
                <div>
                  <Label htmlFor="customDomain">Custom Domain</Label>
                  <Input
                    id="customDomain"
                    value={settings?.branding?.customDomain || ''}
                    onChange={(e) => updateSetting('branding', 'customDomain', e.target.value)}
                    placeholder="your-org.workcentral.app"
                  />
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default SystemConfiguration;
