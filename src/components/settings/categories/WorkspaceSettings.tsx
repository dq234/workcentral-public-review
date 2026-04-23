import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { 
  Building2, 
  Clock, 
  Shield, 
  Users, 
  Globe, 
  Upload,
  Settings,
  Mail,
  Bell
} from 'lucide-react';
import { useUnifiedSettings } from '@/hooks/settings/useUnifiedSettings';

interface WorkspaceSettingsProps {
  workspaceId?: string;
}

export const WorkspaceSettings: React.FC<WorkspaceSettingsProps> = ({ workspaceId }) => {
  const { settings, getSetting, updateSetting, isUpdating } = useUnifiedSettings('workspace', workspaceId);

  const handleSettingChange = (key: string, value: any) => {
    updateSetting({ settingKey: key, value, scope: 'workspace' });
  };

  return (
    <div className="space-y-6">
      {/* General Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-4 w-4" />
            Workspace Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Workspace Name</Label>
              <Input
                value={getSetting('workspace_name', '')}
                onChange={(e) => handleSettingChange('workspace_name', e.target.value)}
                placeholder="Your Workspace Name"
              />
            </div>

            <div className="space-y-2">
              <Label>Workspace URL</Label>
              <Input
                value={getSetting('workspace_url', '')}
                onChange={(e) => handleSettingChange('workspace_url', e.target.value)}
                placeholder="workspace-name"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea
              value={getSetting('workspace_description', '')}
              onChange={(e) => handleSettingChange('workspace_description', e.target.value)}
              placeholder="Brief description of your workspace"
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Industry</Label>
              <Select
                value={getSetting('industry', '')}
                onValueChange={(value) => handleSettingChange('industry', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select industry" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="technology">Technology</SelectItem>
                  <SelectItem value="finance">Finance</SelectItem>
                  <SelectItem value="healthcare">Healthcare</SelectItem>
                  <SelectItem value="education">Education</SelectItem>
                  <SelectItem value="retail">Retail</SelectItem>
                  <SelectItem value="manufacturing">Manufacturing</SelectItem>
                  <SelectItem value="consulting">Consulting</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Company Size</Label>
              <Select
                value={getSetting('company_size', '')}
                onValueChange={(value) => handleSettingChange('company_size', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select size" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1-10">1-10 employees</SelectItem>
                  <SelectItem value="11-50">11-50 employees</SelectItem>
                  <SelectItem value="51-200">51-200 employees</SelectItem>
                  <SelectItem value="201-1000">201-1000 employees</SelectItem>
                  <SelectItem value="1000+">1000+ employees</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Working Hours */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            Working Hours & Schedule
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Start Time</Label>
              <Input
                type="time"
                value={getSetting('working_hours_start', '09:00')}
                onChange={(e) => handleSettingChange('working_hours_start', e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>End Time</Label>
              <Input
                type="time"
                value={getSetting('working_hours_end', '17:00')}
                onChange={(e) => handleSettingChange('working_hours_end', e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>Timezone</Label>
              <Select
                value={getSetting('working_hours_timezone', 'UTC')}
                onValueChange={(value) => handleSettingChange('working_hours_timezone', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="UTC">UTC</SelectItem>
                  <SelectItem value="America/New_York">Eastern Time</SelectItem>
                  <SelectItem value="America/Chicago">Central Time</SelectItem>
                  <SelectItem value="America/Denver">Mountain Time</SelectItem>
                  <SelectItem value="America/Los_Angeles">Pacific Time</SelectItem>
                  <SelectItem value="Europe/London">London</SelectItem>
                  <SelectItem value="Europe/Paris">Paris</SelectItem>
                  <SelectItem value="Asia/Tokyo">Tokyo</SelectItem>
                  <SelectItem value="Africa/Lagos">Lagos</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-3">
            <Label>Working Days</Label>
            <div className="flex gap-2 flex-wrap">
              {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day) => {
                const workingDays = getSetting('working_days', ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']);
                const isSelected = workingDays.includes(day);
                
                return (
                  <Button
                    key={day}
                    variant={isSelected ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => {
                      const newDays = isSelected 
                        ? workingDays.filter((d: string) => d !== day)
                        : [...workingDays, day];
                      handleSettingChange('working_days', newDays);
                    }}
                  >
                    {day.slice(0, 3)}
                  </Button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Enforce Working Hours</Label>
              <p className="text-sm text-muted-foreground">
                Restrict access outside working hours
              </p>
            </div>
            <Switch
              checked={getSetting('enforce_working_hours', false)}
              onCheckedChange={(checked) => handleSettingChange('enforce_working_hours', checked)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Security Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-4 w-4" />
            Security & Access Control
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Require Two-Factor Authentication</Label>
              <p className="text-sm text-muted-foreground">
                Force all users to enable 2FA
              </p>
            </div>
            <Switch
              checked={getSetting('require_2fa', false)}
              onCheckedChange={(checked) => handleSettingChange('require_2fa', checked)}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Session Timeout (Minutes)</Label>
              <p className="text-sm text-muted-foreground">
                Auto-logout after inactivity
              </p>
            </div>
            <Select
              value={getSetting('session_timeout_minutes', '480')}
              onValueChange={(value) => handleSettingChange('session_timeout_minutes', value)}
            >
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="30">30 min</SelectItem>
                <SelectItem value="60">1 hour</SelectItem>
                <SelectItem value="240">4 hours</SelectItem>
                <SelectItem value="480">8 hours</SelectItem>
                <SelectItem value="1440">24 hours</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Password Policy</Label>
              <p className="text-sm text-muted-foreground">
                Password complexity requirements
              </p>
            </div>
            <Select
              value={getSetting('password_policy', 'medium')}
              onValueChange={(value) => handleSettingChange('password_policy', value)}
            >
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="basic">Basic</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="strong">Strong</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Failed Login Attempts</Label>
              <p className="text-sm text-muted-foreground">
                Lock account after failed attempts
              </p>
            </div>
            <Select
              value={getSetting('max_login_attempts', '5')}
              onValueChange={(value) => handleSettingChange('max_login_attempts', value)}
            >
              <SelectTrigger className="w-24">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="3">3</SelectItem>
                <SelectItem value="5">5</SelectItem>
                <SelectItem value="10">10</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Allow Guest Access</Label>
              <p className="text-sm text-muted-foreground">
                Enable limited access for external users
              </p>
            </div>
            <Switch
              checked={getSetting('allow_guest_access', false)}
              onCheckedChange={(checked) => handleSettingChange('allow_guest_access', checked)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Member Management */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Member Management
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Open Invitations</Label>
              <p className="text-sm text-muted-foreground">
                Allow members to invite others without approval
              </p>
            </div>
            <Switch
              checked={getSetting('open_invitations', false)}
              onCheckedChange={(checked) => handleSettingChange('open_invitations', checked)}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Domain Restriction</Label>
              <p className="text-sm text-muted-foreground">
                Only allow signups from specific email domains
              </p>
            </div>
            <Switch
              checked={getSetting('domain_restriction', false)}
              onCheckedChange={(checked) => handleSettingChange('domain_restriction', checked)}
            />
          </div>

          {getSetting('domain_restriction', false) && (
            <div className="space-y-2 pl-4 border-l-2 border-muted">
              <Label>Allowed Domains</Label>
              <Input
                value={getSetting('allowed_domains', '')}
                onChange={(e) => handleSettingChange('allowed_domains', e.target.value)}
                placeholder="company.com, partner.org"
              />
            </div>
          )}

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Maximum Members</Label>
              <p className="text-sm text-muted-foreground">
                Limit the number of workspace members
              </p>
            </div>
            <Input
              type="number"
              min="1"
              className="w-24"
              value={getSetting('max_members', 100)}
              onChange={(e) => handleSettingChange('max_members', parseInt(e.target.value) || 100)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Communication Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="h-4 w-4" />
            Communication & Notifications
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Workspace-wide Announcements</Label>
              <p className="text-sm text-muted-foreground">
                Send announcements to all members
              </p>
            </div>
            <Switch
              checked={getSetting('allow_announcements', true)}
              onCheckedChange={(checked) => handleSettingChange('allow_announcements', checked)}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Activity Notifications</Label>
              <p className="text-sm text-muted-foreground">
                Notify members of workspace activity
              </p>
            </div>
            <Switch
              checked={getSetting('activity_notifications', true)}
              onCheckedChange={(checked) => handleSettingChange('activity_notifications', checked)}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Weekly Reports</Label>
              <p className="text-sm text-muted-foreground">
                Send weekly activity summaries
              </p>
            </div>
            <Switch
              checked={getSetting('weekly_reports', true)}
              onCheckedChange={(checked) => handleSettingChange('weekly_reports', checked)}
            />
          </div>

          <div className="space-y-2">
            <Label>Support Email</Label>
            <Input
              type="email"
              value={getSetting('support_email', '')}
              onChange={(e) => handleSettingChange('support_email', e.target.value)}
              placeholder="support@yourcompany.com"
            />
          </div>
        </CardContent>
      </Card>

      {/* Data & Storage */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-4 w-4" />
            Data & Storage
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Data Retention Period (Days)</Label>
              <p className="text-sm text-muted-foreground">
                How long to keep deleted data
              </p>
            </div>
            <Input
              type="number"
              min="1"
              className="w-24"
              value={getSetting('data_retention_days', 365)}
              onChange={(e) => handleSettingChange('data_retention_days', parseInt(e.target.value) || 365)}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>File Upload Limit (MB)</Label>
              <p className="text-sm text-muted-foreground">
                Maximum file size for uploads
              </p>
            </div>
            <Select
              value={getSetting('file_upload_limit_mb', '50')}
              onValueChange={(value) => handleSettingChange('file_upload_limit_mb', value)}
            >
              <SelectTrigger className="w-24">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10 MB</SelectItem>
                <SelectItem value="25">25 MB</SelectItem>
                <SelectItem value="50">50 MB</SelectItem>
                <SelectItem value="100">100 MB</SelectItem>
                <SelectItem value="500">500 MB</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Auto-backup</Label>
              <p className="text-sm text-muted-foreground">
                Automatically backup workspace data
              </p>
            </div>
            <Switch
              checked={getSetting('auto_backup', true)}
              onCheckedChange={(checked) => handleSettingChange('auto_backup', checked)}
            />
          </div>

          {getSetting('auto_backup', true) && (
            <div className="space-y-2 pl-4 border-l-2 border-muted">
              <Label>Backup Frequency</Label>
              <Select
                value={getSetting('backup_frequency', 'daily')}
                onValueChange={(value) => handleSettingChange('backup_frequency', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily">Daily</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Save Actions */}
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