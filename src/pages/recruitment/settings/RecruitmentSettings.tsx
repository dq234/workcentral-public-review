
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import {
  Settings,
  Mail,
  Bell,
  Globe,
  Shield,
  Users,
  Briefcase,
  Save
} from 'lucide-react';

const RecruitmentSettings: React.FC = () => {
  const [settings, setSettings] = useState({
    // General Settings
    companyName: 'TechCorp Inc.',
    companyWebsite: 'https://techcorp.com',
    companyDescription: 'Leading technology company focused on innovation.',
    timezone: 'UTC',
    language: 'en',
    
    // Email Settings
    emailNotifications: true,
    candidateAutoResponder: true,
    interviewReminders: true,
    applicationNotifications: true,
    weeklyReports: false,
    
    // Privacy Settings
    dataRetention: '365',
    anonymizeData: false,
    gdprCompliant: true,
    
    // Application Settings
    requireCoverLetter: false,
    allowFileUploads: true,
    maxFileSize: '5',
    autoScreening: false,
    
    // Interview Settings
    defaultInterviewDuration: '60',
    bufferTime: '15',
    allowRescheduling: true,
    recordInterviews: false
  });

  const handleSave = () => {
    console.log('Saving settings:', settings);
    // Implement save functionality
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Recruitment Settings</h1>
          <p className="text-gray-600">Configure your recruitment platform preferences</p>
        </div>
        <Button onClick={handleSave}>
          <Save className="h-4 w-4 mr-2" />
          Save Changes
        </Button>
      </div>

      <Tabs defaultValue="general" className="space-y-4">
        <TabsList>
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="applications">Applications</TabsTrigger>
          <TabsTrigger value="interviews">Interviews</TabsTrigger>
          <TabsTrigger value="privacy">Privacy</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Briefcase className="h-5 w-5" />
                <span>Company Information</span>
              </CardTitle>
              <CardDescription>
                Basic information about your organization
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="companyName">Company Name</Label>
                  <Input
                    id="companyName"
                    value={settings.companyName}
                    onChange={(e) => setSettings(prev => ({ ...prev, companyName: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="companyWebsite">Company Website</Label>
                  <Input
                    id="companyWebsite"
                    type="url"
                    value={settings.companyWebsite}
                    onChange={(e) => setSettings(prev => ({ ...prev, companyWebsite: e.target.value }))}
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="companyDescription">Company Description</Label>
                <Textarea
                  id="companyDescription"
                  value={settings.companyDescription}
                  onChange={(e) => setSettings(prev => ({ ...prev, companyDescription: e.target.value }))}
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Globe className="h-5 w-5" />
                <span>Localization</span>
              </CardTitle>
              <CardDescription>
                Set your timezone and language preferences
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="timezone">Timezone</Label>
                  <Select value={settings.timezone} onValueChange={(value) => setSettings(prev => ({ ...prev, timezone: value }))}>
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
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="language">Language</Label>
                  <Select value={settings.language} onValueChange={(value) => setSettings(prev => ({ ...prev, language: value }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="en">English</SelectItem>
                      <SelectItem value="es">Spanish</SelectItem>
                      <SelectItem value="fr">French</SelectItem>
                      <SelectItem value="de">German</SelectItem>
                      <SelectItem value="it">Italian</SelectItem>
                      <SelectItem value="pt">Portuguese</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Bell className="h-5 w-5" />
                <span>Email Notifications</span>
              </CardTitle>
              <CardDescription>
                Configure when you want to receive email notifications
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="emailNotifications">Email Notifications</Label>
                    <p className="text-sm text-gray-600">Receive all notifications via email</p>
                  </div>
                  <Switch
                    id="emailNotifications"
                    checked={settings.emailNotifications}
                    onCheckedChange={(checked) => setSettings(prev => ({ ...prev, emailNotifications: checked }))}
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="applicationNotifications">New Applications</Label>
                    <p className="text-sm text-gray-600">Get notified when someone applies</p>
                  </div>
                  <Switch
                    id="applicationNotifications"
                    checked={settings.applicationNotifications}
                    onCheckedChange={(checked) => setSettings(prev => ({ ...prev, applicationNotifications: checked }))}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="interviewReminders">Interview Reminders</Label>
                    <p className="text-sm text-gray-600">Reminders for upcoming interviews</p>
                  </div>
                  <Switch
                    id="interviewReminders"
                    checked={settings.interviewReminders}
                    onCheckedChange={(checked) => setSettings(prev => ({ ...prev, interviewReminders: checked }))}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="weeklyReports">Weekly Reports</Label>
                    <p className="text-sm text-gray-600">Weekly recruitment summary</p>
                  </div>
                  <Switch
                    id="weeklyReports"
                    checked={settings.weeklyReports}
                    onCheckedChange={(checked) => setSettings(prev => ({ ...prev, weeklyReports: checked }))}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="applications" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Users className="h-5 w-5" />
                <span>Application Settings</span>
              </CardTitle>
              <CardDescription>
                Configure how candidates can apply to your jobs
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="requireCoverLetter">Require Cover Letter</Label>
                    <p className="text-sm text-gray-600">Make cover letter mandatory for all applications</p>
                  </div>
                  <Switch
                    id="requireCoverLetter"
                    checked={settings.requireCoverLetter}
                    onCheckedChange={(checked) => setSettings(prev => ({ ...prev, requireCoverLetter: checked }))}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="allowFileUploads">Allow File Uploads</Label>
                    <p className="text-sm text-gray-600">Let candidates upload resumes and portfolios</p>
                  </div>
                  <Switch
                    id="allowFileUploads"
                    checked={settings.allowFileUploads}
                    onCheckedChange={(checked) => setSettings(prev => ({ ...prev, allowFileUploads: checked }))}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="autoScreening">Auto Screening</Label>
                    <p className="text-sm text-gray-600">Automatically screen applications using AI</p>
                  </div>
                  <Switch
                    id="autoScreening"
                    checked={settings.autoScreening}
                    onCheckedChange={(checked) => setSettings(prev => ({ ...prev, autoScreening: checked }))}
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="maxFileSize">Maximum File Size (MB)</Label>
                <Input
                  id="maxFileSize"
                  type="number"
                  value={settings.maxFileSize}
                  onChange={(e) => setSettings(prev => ({ ...prev, maxFileSize: e.target.value }))}
                  className="w-32"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="interviews" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Interview Configuration</CardTitle>
              <CardDescription>
                Set default interview settings and preferences
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="defaultDuration">Default Duration (minutes)</Label>
                  <Input
                    id="defaultDuration"
                    type="number"
                    value={settings.defaultInterviewDuration}
                    onChange={(e) => setSettings(prev => ({ ...prev, defaultInterviewDuration: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="bufferTime">Buffer Time (minutes)</Label>
                  <Input
                    id="bufferTime"
                    type="number"
                    value={settings.bufferTime}
                    onChange={(e) => setSettings(prev => ({ ...prev, bufferTime: e.target.value }))}
                  />
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="allowRescheduling">Allow Rescheduling</Label>
                    <p className="text-sm text-gray-600">Let candidates reschedule interviews</p>
                  </div>
                  <Switch
                    id="allowRescheduling"
                    checked={settings.allowRescheduling}
                    onCheckedChange={(checked) => setSettings(prev => ({ ...prev, allowRescheduling: checked }))}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="recordInterviews">Record Interviews</Label>
                    <p className="text-sm text-gray-600">Automatically record video interviews</p>
                  </div>
                  <Switch
                    id="recordInterviews"
                    checked={settings.recordInterviews}
                    onCheckedChange={(checked) => setSettings(prev => ({ ...prev, recordInterviews: checked }))}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="privacy" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Shield className="h-5 w-5" />
                <span>Privacy & Data Protection</span>
              </CardTitle>
              <CardDescription>
                Configure data retention and privacy settings
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="dataRetention">Data Retention Period (days)</Label>
                <Input
                  id="dataRetention"
                  type="number"
                  value={settings.dataRetention}
                  onChange={(e) => setSettings(prev => ({ ...prev, dataRetention: e.target.value }))}
                  className="w-32"
                />
                <p className="text-sm text-gray-600 mt-1">
                  How long to keep candidate data after application is closed
                </p>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="gdprCompliant">GDPR Compliance</Label>
                    <p className="text-sm text-gray-600">Enable GDPR compliance features</p>
                  </div>
                  <Switch
                    id="gdprCompliant"
                    checked={settings.gdprCompliant}
                    onCheckedChange={(checked) => setSettings(prev => ({ ...prev, gdprCompliant: checked }))}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="anonymizeData">Anonymize Data</Label>
                    <p className="text-sm text-gray-600">Anonymize candidate data for analytics</p>
                  </div>
                  <Switch
                    id="anonymizeData"
                    checked={settings.anonymizeData}
                    onCheckedChange={(checked) => setSettings(prev => ({ ...prev, anonymizeData: checked }))}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default RecruitmentSettings;
