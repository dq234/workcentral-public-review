import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { 
  Shield, 
  Key, 
  Lock, 
  Eye, 
  UserCheck, 
  AlertTriangle, 
  Clock, 
  FileText,
  Globe,
  Smartphone,
  Settings
} from 'lucide-react';
import { useUnifiedSettings } from '@/hooks/settings/useUnifiedSettings';

interface SecuritySettingsProps {
  workspaceId?: string;
}

export const SecuritySettings: React.FC<SecuritySettingsProps> = ({ workspaceId }) => {
  const { settings, getSetting, updateSetting, isUpdating } = useUnifiedSettings('security', workspaceId);

  const handleSettingChange = (key: string, value: any) => {
    updateSetting({ settingKey: key, value, scope: workspaceId ? 'workspace' : 'user' });
  };

  return (
    <div className="space-y-6">
      {/* Authentication & Access Control */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserCheck className="h-4 w-4" />
            Authentication & Access Control
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="two-factor">Two-Factor Authentication</Label>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  Add an extra layer of security
                </span>
                <Switch
                  id="two-factor"
                  checked={getSetting('twoFactorEnabled', false)}
                  onCheckedChange={(checked) => handleSettingChange('twoFactorEnabled', checked)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="session-timeout">Session Timeout (minutes)</Label>
              <Select
                value={getSetting('sessionTimeout', '30')}
                onValueChange={(value) => handleSettingChange('sessionTimeout', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="15">15 minutes</SelectItem>
                  <SelectItem value="30">30 minutes</SelectItem>
                  <SelectItem value="60">1 hour</SelectItem>
                  <SelectItem value="120">2 hours</SelectItem>
                  <SelectItem value="480">8 hours</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password-policy">Password Policy</Label>
              <Select
                value={getSetting('passwordPolicy', 'standard')}
                onValueChange={(value) => handleSettingChange('passwordPolicy', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="basic">Basic (8+ characters)</SelectItem>
                  <SelectItem value="standard">Standard (8+ chars, mixed case, numbers)</SelectItem>
                  <SelectItem value="strong">Strong (12+ chars, symbols required)</SelectItem>
                  <SelectItem value="enterprise">Enterprise (16+ chars, complex rules)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="login-attempts">Max Login Attempts</Label>
              <Select
                value={getSetting('maxLoginAttempts', '5')}
                onValueChange={(value) => handleSettingChange('maxLoginAttempts', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="3">3 attempts</SelectItem>
                  <SelectItem value="5">5 attempts</SelectItem>
                  <SelectItem value="10">10 attempts</SelectItem>
                  <SelectItem value="unlimited">Unlimited</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Separator />

          <div className="space-y-4">
            <h4 className="font-medium flex items-center gap-2">
              <Smartphone className="h-4 w-4" />
              Device Management
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Remember Devices</Label>
                  <p className="text-xs text-muted-foreground">Trust devices for 30 days</p>
                </div>
                <Switch
                  checked={getSetting('rememberDevices', true)}
                  onCheckedChange={(checked) => handleSettingChange('rememberDevices', checked)}
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label>Device Notifications</Label>
                  <p className="text-xs text-muted-foreground">Alert on new device login</p>
                </div>
                <Switch
                  checked={getSetting('deviceNotifications', true)}
                  onCheckedChange={(checked) => handleSettingChange('deviceNotifications', checked)}
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* API Security */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Key className="h-4 w-4" />
            API Security
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="api-rate-limit">API Rate Limit (requests/minute)</Label>
              <Select
                value={getSetting('apiRateLimit', '100')}
                onValueChange={(value) => handleSettingChange('apiRateLimit', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="50">50/minute</SelectItem>
                  <SelectItem value="100">100/minute</SelectItem>
                  <SelectItem value="500">500/minute</SelectItem>
                  <SelectItem value="1000">1000/minute</SelectItem>
                  <SelectItem value="unlimited">Unlimited</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="api-key-expiry">API Key Expiry</Label>
              <Select
                value={getSetting('apiKeyExpiry', '90')}
                onValueChange={(value) => handleSettingChange('apiKeyExpiry', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="30">30 days</SelectItem>
                  <SelectItem value="90">90 days</SelectItem>
                  <SelectItem value="180">6 months</SelectItem>
                  <SelectItem value="365">1 year</SelectItem>
                  <SelectItem value="never">Never expire</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between col-span-2">
              <div>
                <Label>Require IP Whitelisting</Label>
                <p className="text-xs text-muted-foreground">Restrict API access to specific IPs</p>
              </div>
              <Switch
                checked={getSetting('requireIpWhitelist', false)}
                onCheckedChange={(checked) => handleSettingChange('requireIpWhitelist', checked)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Audit & Compliance */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Audit & Compliance
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center justify-between">
              <div>
                <Label>Enable Audit Logging</Label>
                <p className="text-xs text-muted-foreground">Track all user actions</p>
              </div>
              <Switch
                checked={getSetting('auditLogging', true)}
                onCheckedChange={(checked) => handleSettingChange('auditLogging', checked)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="audit-retention">Audit Log Retention</Label>
              <Select
                value={getSetting('auditRetention', '90')}
                onValueChange={(value) => handleSettingChange('auditRetention', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="30">30 days</SelectItem>
                  <SelectItem value="90">90 days</SelectItem>
                  <SelectItem value="180">6 months</SelectItem>
                  <SelectItem value="365">1 year</SelectItem>
                  <SelectItem value="indefinite">Indefinite</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label>Data Encryption at Rest</Label>
                <p className="text-xs text-muted-foreground">Encrypt sensitive data</p>
              </div>
              <Switch
                checked={getSetting('encryptionAtRest', true)}
                onCheckedChange={(checked) => handleSettingChange('encryptionAtRest', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label>GDPR Compliance Mode</Label>
                <p className="text-xs text-muted-foreground">Enable privacy controls</p>
              </div>
              <Switch
                checked={getSetting('gdprCompliance', false)}
                onCheckedChange={(checked) => handleSettingChange('gdprCompliance', checked)}
              />
            </div>
          </div>

          <Separator />

          <div className="space-y-4">
            <h4 className="font-medium flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              Security Alerts
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Failed Login Alerts</Label>
                  <p className="text-xs text-muted-foreground">Notify on suspicious activity</p>
                </div>
                <Switch
                  checked={getSetting('failedLoginAlerts', true)}
                  onCheckedChange={(checked) => handleSettingChange('failedLoginAlerts', checked)}
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label>Data Export Alerts</Label>
                  <p className="text-xs text-muted-foreground">Alert on bulk data exports</p>
                </div>
                <Switch
                  checked={getSetting('dataExportAlerts', true)}
                  onCheckedChange={(checked) => handleSettingChange('dataExportAlerts', checked)}
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Network Security */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-4 w-4" />
            Network Security
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="allowed-domains">Allowed Domains (CORS)</Label>
              <Input
                id="allowed-domains"
                placeholder="example.com, *.mydomain.com"
                value={getSetting('allowedDomains', '')}
                onChange={(e) => handleSettingChange('allowedDomains', e.target.value)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label>Force HTTPS</Label>
                <p className="text-xs text-muted-foreground">Redirect HTTP to HTTPS</p>
              </div>
              <Switch
                checked={getSetting('forceHttps', true)}
                onCheckedChange={(checked) => handleSettingChange('forceHttps', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label>Content Security Policy</Label>
                <p className="text-xs text-muted-foreground">Enable CSP headers</p>
              </div>
              <Switch
                checked={getSetting('contentSecurityPolicy', true)}
                onCheckedChange={(checked) => handleSettingChange('contentSecurityPolicy', checked)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="trusted-proxies">Trusted Proxy IPs</Label>
              <Input
                id="trusted-proxies"
                placeholder="10.0.0.1, 192.168.1.1"
                value={getSetting('trustedProxies', '')}
                onChange={(e) => handleSettingChange('trustedProxies', e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            Security Actions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm">
              <Eye className="h-4 w-4 mr-2" />
              View Security Log
            </Button>
            <Button variant="outline" size="sm">
              <FileText className="h-4 w-4 mr-2" />
              Export Audit Report
            </Button>
            <Button variant="outline" size="sm">
              <Lock className="h-4 w-4 mr-2" />
              Force Password Reset
            </Button>
            <Button variant="outline" size="sm">
              <AlertTriangle className="h-4 w-4 mr-2" />
              Security Scan
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};