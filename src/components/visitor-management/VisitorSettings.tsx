import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  Settings, 
  Building, 
  Clock, 
  Bell, 
  Shield, 
  Palette, 
  Save,
  QrCode,
  Camera,
  Printer,
  Phone,
  Mail,
  Users
} from 'lucide-react';
import { useVisitorSettings } from '@/hooks/useVisitorSettings';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

export const VisitorSettings = () => {
  const { user } = useAuth();
  const { settings, updateSetting, saveSettings, isLoading, isSaving } = useVisitorSettings(user?.id);

  const handleSave = async () => {
    if (!settings) return;
    try {
      await saveSettings(settings);
      toast.success('Settings saved successfully');
    } catch (error) {
      toast.error('Failed to save settings');
    }
  };

  if (isLoading) {
    return <div className="p-6">Loading settings...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Visitor Management Settings</h2>
          <p className="text-muted-foreground">Configure your visitor management system preferences</p>
        </div>
        <Button onClick={handleSave} disabled={isSaving}>
          <Save className="h-4 w-4 mr-2" />
          {isSaving ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>

      <Tabs defaultValue="general" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="features">Features</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
          <TabsTrigger value="branding">Branding</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="mt-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building className="h-5 w-5" />
                  Company Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="companyName">Company Name</Label>
                  <Input
                    id="companyName"
                    value={settings?.company_name || ''}
                    onChange={(e) => updateSetting('company_name', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="companyLogo">Company Logo URL</Label>
                  <Input
                    id="companyLogo"
                    value={settings?.company_logo || ''}
                    onChange={(e) => updateSetting('company_logo', e.target.value)}
                    placeholder="https://example.com/logo.png"
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Reception Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="receptionMessage">Welcome Message</Label>
                  <Textarea
                    id="receptionMessage"
                    value={settings?.reception_message || ''}
                    onChange={(e) => updateSetting('reception_message', e.target.value)}
                    placeholder="Welcome to our office! Please check in at reception."
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="operatingHours">Operating Hours (Start)</Label>
                    <Input
                      id="operatingHours"
                      type="time"
                      value={settings?.operating_hours?.start || '09:00'}
                      onChange={(e) => updateSetting('operating_hours.start', e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="operatingHoursEnd">Operating Hours (End)</Label>
                    <Input
                      id="operatingHoursEnd"
                      type="time"
                      value={settings?.operating_hours?.end || '17:00'}
                      onChange={(e) => updateSetting('operating_hours.end', e.target.value)}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="features" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Feature Configuration</CardTitle>
              <CardDescription>Enable or disable specific visitor management features</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <QrCode className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-medium">QR Code Check-in</p>
                      <p className="text-sm text-muted-foreground">Quick visitor check-in</p>
                    </div>
                  </div>
                  <Switch
                    checked={settings?.features?.qr_checkin || false}
                    onCheckedChange={(checked) => updateSetting('features.qr_checkin', checked)}
                  />
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <Camera className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-medium">Photo Capture</p>
                      <p className="text-sm text-muted-foreground">Take visitor photos</p>
                    </div>
                  </div>
                  <Switch
                    checked={settings?.features?.photo_capture || false}
                    onCheckedChange={(checked) => updateSetting('features.photo_capture', checked)}
                  />
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <Printer className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-medium">Badge Printing</p>
                      <p className="text-sm text-muted-foreground">Print visitor badges</p>
                    </div>
                  </div>
                  <Switch
                    checked={settings?.features?.badge_printing || false}
                    onCheckedChange={(checked) => updateSetting('features.badge_printing', checked)}
                  />
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <Phone className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-medium">SMS Notifications</p>
                      <p className="text-sm text-muted-foreground">Send SMS alerts</p>
                    </div>
                  </div>
                  <Switch
                    checked={settings?.features?.sms_notifications || false}
                    onCheckedChange={(checked) => updateSetting('features.sms_notifications', checked)}
                  />
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <Mail className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-medium">Email Notifications</p>
                      <p className="text-sm text-muted-foreground">Send email alerts</p>
                    </div>
                  </div>
                  <Switch
                    checked={settings?.features?.email_notifications || false}
                    onCheckedChange={(checked) => updateSetting('features.email_notifications', checked)}
                  />
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <Users className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-medium">Pre-registration</p>
                      <p className="text-sm text-muted-foreground">Visitor pre-registration</p>
                    </div>
                  </div>
                  <Switch
                    checked={settings?.features?.visitor_preregistration || false}
                    onCheckedChange={(checked) => updateSetting('features.visitor_preregistration', checked)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Notification Settings
              </CardTitle>
              <CardDescription>Configure when and how notifications are sent</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <p className="font-medium">Visitor Arrival Alerts</p>
                    <p className="text-sm text-muted-foreground">Notify hosts when visitors arrive</p>
                  </div>
                  <Switch
                    checked={settings?.notifications?.visitor_arrival || false}
                    onCheckedChange={(checked) => updateSetting('notifications.visitor_arrival', checked)}
                  />
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <p className="font-medium">Security Alerts</p>
                    <p className="text-sm text-muted-foreground">Security-related notifications</p>
                  </div>
                  <Switch
                    checked={settings?.notifications?.security_alert || false}
                    onCheckedChange={(checked) => updateSetting('notifications.security_alert', checked)}
                  />
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <p className="font-medium">Daily Reports</p>
                    <p className="text-sm text-muted-foreground">Sent every evening at 6 PM</p>
                  </div>
                  <Switch
                    checked={settings?.notifications?.daily_report || false}
                    onCheckedChange={(checked) => updateSetting('notifications.daily_report', checked)}
                  />
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <p className="font-medium">Overdue Visitor Alerts</p>
                    <p className="text-sm text-muted-foreground">Alert when visitors exceed expected duration</p>
                  </div>
                  <Switch
                    checked={settings?.notifications?.overdue_visitors || false}
                    onCheckedChange={(checked) => updateSetting('notifications.overdue_visitors', checked)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Security Configuration
              </CardTitle>
              <CardDescription>Configure security policies and requirements</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="requirePhotoId"
                      checked={settings?.security_config?.require_id || false}
                      onCheckedChange={(checked) => updateSetting('security_config.require_id', checked)}
                    />
                    <Label htmlFor="requirePhotoId">Require Photo ID</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="requireSignature"
                      checked={settings?.security_config?.photo_required || false}
                      onCheckedChange={(checked) => updateSetting('security_config.photo_required', checked)}
                    />
                    <Label htmlFor="requireSignature">Photo Required</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="backgroundCheck"
                      checked={settings?.security_config?.background_check || false}
                      onCheckedChange={(checked) => updateSetting('security_config.background_check', checked)}
                    />
                    <Label htmlFor="backgroundCheck">Background Check Required</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="watchlistScreening"
                      checked={settings?.security_config?.watchlist_check || false}
                      onCheckedChange={(checked) => updateSetting('security_config.watchlist_check', checked)}
                    />
                    <Label htmlFor="watchlistScreening">Watchlist Screening</Label>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="maxVisitors">Max Daily Visitors</Label>
                    <Input
                      id="maxVisitors"
                      type="number"
                      value={settings?.security_config?.max_visitors_daily || 100}
                      onChange={(e) => updateSetting('security_config.max_visitors_daily', parseInt(e.target.value))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="retentionDays">Data Retention (days)</Label>
                    <Input
                      id="retentionDays"
                      type="number"
                      value={settings?.security_config?.visitor_retention_days || 90}
                      onChange={(e) => updateSetting('security_config.visitor_retention_days', parseInt(e.target.value))}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="branding" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="h-5 w-5" />
                Branding & Customization
              </CardTitle>
              <CardDescription>Customize the look and feel of your visitor interface</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="primaryColor">Primary Color</Label>
                    <Input
                      id="primaryColor"
                      type="color"
                      value={settings?.branding?.primary_color || '#3b82f6'}
                      onChange={(e) => updateSetting('branding.primary_color', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="secondaryColor">Secondary Color</Label>
                    <Input
                      id="secondaryColor"
                      type="color"
                      value={settings?.branding?.secondary_color || '#64748b'}
                      onChange={(e) => updateSetting('branding.secondary_color', e.target.value)}
                    />
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="theme">Theme</Label>
                    <Select 
                      value={settings?.branding?.theme || 'light'} 
                      onValueChange={(value) => updateSetting('branding.theme', value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="light">Light</SelectItem>
                        <SelectItem value="dark">Dark</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="logoUrl">Logo URL</Label>
                    <Input
                      id="logoUrl"
                      type="url"
                      value={settings?.branding?.logo_url || ''}
                      onChange={(e) => updateSetting('branding.logo_url', e.target.value)}
                      placeholder="https://example.com/logo.png"
                    />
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