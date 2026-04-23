import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';
import { useToast } from '@/hooks/use-toast';
import {
  User,
  Settings,
  Building,
  Shield,
  Zap,
  Moon,
  Sun,
  Globe,
  Clock,
  Camera,
  Key,
  Trash2,
  Download,
  AlertTriangle,
  CheckCircle,
  Monitor,
  Smartphone,
  Mail,
  Bell,
  Link2,
  LogOut,
  Eye,
  EyeOff
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface UserProfile {
  id: string;
  user_id: string;
  first_name: string;
  last_name: string;
  email: string;
  avatar_url?: string;
  job_title?: string;
  phone?: string;
  last_login?: string;
}

interface UserPreferences {
  id: string;
  user_id: string;
  theme: 'light' | 'dark' | 'system';
  language: 'en' | 'fr' | 'ha';
  timezone: string;
  date_format: string;
  default_page: string;
  dashboard_layout: 'compact' | 'spacious';
  ai_voice: 'male' | 'female' | 'system';
}

interface WorkspaceSettings {
  id: string;
  workspace_id: string;
  name: string;
  logo_url?: string;
  industry: string;
  default_timezone: string;
  default_currency: string;
  default_language: string;
  modules_enabled: string[];
  onboarding_complete: boolean;
  billing_contact_email: string;
  registered_address?: string;
}

interface NotificationSettings {
  id: string;
  user_id: string;
  email_notifications: boolean;
  sms_notifications: boolean;
  push_notifications: boolean;
  marketing_emails: boolean;
  security_alerts: boolean;
  billing_updates: boolean;
  feature_updates: boolean;
}

interface IntegrationSettings {
  id: string;
  user_id: string;
  api_keys: { name: string; key: string; created_at: string; last_used?: string }[];
  connected_services: { service: string; connected_at: string; status: 'active' | 'inactive' }[];
}

const SettingsModule: React.FC = () => {
  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);
  const [workspaceSettings, setWorkspaceSettings] = useState<WorkspaceSettings | null>(null);
  const [notifications, setNotifications] = useState<NotificationSettings | null>(null);
  const [integrations, setIntegrations] = useState<IntegrationSettings | null>(null);
  const [showApiKey, setShowApiKey] = useState<{ [key: string]: boolean }>({});
  const { toast } = useToast();

  useEffect(() => {
    loadSettingsData();
  }, []);

  const loadSettingsData = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Load profile
      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (profileData) {
        setProfile({
          ...profileData,
          user_id: profileData.id,
          email: user.email || ''
        });
      }

      // Load user preferences (with defaults)
      setPreferences({
        id: '',
        user_id: user.id,
        theme: 'system',
        language: 'en',
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        date_format: 'MM/DD/YYYY',
        default_page: '/app/dashboard',
        dashboard_layout: 'spacious',
        ai_voice: 'system'
      });

      // Load workspace settings
      const { data: workspaceData } = await supabase
        .from('workspaces')
        .select('*')
        .eq('created_by', user.id)
        .single();

      if (workspaceData) {
        setWorkspaceSettings({
          id: workspaceData.id,
          workspace_id: workspaceData.id,
          name: workspaceData.name,
          logo_url: workspaceData.logo_url,
          industry: 'Technology', // Default since industry field doesn't exist in workspace table
          default_timezone: 'UTC',
          default_currency: 'USD',
          default_language: 'en',
          modules_enabled: ['crm', 'finance', 'hr'],
          onboarding_complete: false,
          billing_contact_email: user.email || '',
          registered_address: ''
        });
      }

      // Load notification settings (with defaults)
      setNotifications({
        id: '',
        user_id: user.id,
        email_notifications: true,
        sms_notifications: false,
        push_notifications: true,
        marketing_emails: false,
        security_alerts: true,
        billing_updates: true,
        feature_updates: true
      });

      // Load integration settings (with defaults)
      setIntegrations({
        id: '',
        user_id: user.id,
        api_keys: [],
        connected_services: []
      });

    } catch (error) {
      console.error('Error loading settings:', error);
      toast({
        title: 'Error',
        description: 'Failed to load settings',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const saveProfile = async () => {
    if (!profile) return;
    
    try {
      setSaving(true);
      const { error } = await supabase
        .from('profiles')
        .upsert({
          id: profile.user_id,
          first_name: profile.first_name,
          last_name: profile.last_name,
          job_title: profile.job_title,
          phone: profile.phone,
          avatar_url: profile.avatar_url
        });

      if (error) throw error;

      toast({
        title: 'Success',
        description: 'Profile updated successfully',
      });
    } catch (error) {
      console.error('Error saving profile:', error);
      toast({
        title: 'Error',
        description: 'Failed to update profile',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  const generateApiKey = () => {
    const newKey = `wc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const newApiKey = {
      name: `API Key ${(integrations?.api_keys.length || 0) + 1}`,
      key: newKey,
      created_at: new Date().toISOString()
    };

    setIntegrations(prev => prev ? {
      ...prev,
      api_keys: [...prev.api_keys, newApiKey]
    } : null);

    toast({
      title: 'API Key Generated',
      description: 'New API key created successfully',
    });
  };

  const revokeApiKey = (keyToRevoke: string) => {
    setIntegrations(prev => prev ? {
      ...prev,
      api_keys: prev.api_keys.filter(key => key.key !== keyToRevoke)
    } : null);

    toast({
      title: 'API Key Revoked',
      description: 'API key has been removed',
    });
  };

  const exportData = () => {
    const exportData = {
      profile,
      preferences,
      workspaceSettings,
      notifications,
      integrations,
      exportedAt: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `workcentral-data-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast({
      title: 'Data Exported',
      description: 'Your data has been downloaded as JSON',
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-muted-foreground">
          Manage your account, workspace, and preferences
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="profile" className="flex items-center gap-2">
            <User className="h-4 w-4" />
            Profile
          </TabsTrigger>
          <TabsTrigger value="preferences" className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            Preferences
          </TabsTrigger>
          <TabsTrigger value="workspace" className="flex items-center gap-2">
            <Building className="h-4 w-4" />
            Workspace
          </TabsTrigger>
          <TabsTrigger value="privacy" className="flex items-center gap-2">
            <Shield className="h-4 w-4" />
            Privacy
          </TabsTrigger>
          <TabsTrigger value="integrations" className="flex items-center gap-2">
            <Zap className="h-4 w-4" />
            Integrations
          </TabsTrigger>
        </TabsList>

        {/* Profile Settings */}
        <TabsContent value="profile" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Profile Information</CardTitle>
              <CardDescription>Update your personal information and profile picture</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {profile && (
                <>
                  <div className="flex items-center gap-4">
                    <Avatar className="h-20 w-20">
                      <AvatarImage src={profile.avatar_url} />
                      <AvatarFallback>
                        {profile.first_name?.[0]}{profile.last_name?.[0]}
                      </AvatarFallback>
                    </Avatar>
                    <div className="space-y-2">
                      <Button variant="outline" size="sm">
                        <Camera className="h-4 w-4 mr-2" />
                        Change Photo
                      </Button>
                      <p className="text-sm text-muted-foreground">
                        JPG, PNG or GIF. Max 2MB.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="firstName">First Name</Label>
                      <Input
                        id="firstName"
                        value={profile.first_name || ''}
                        onChange={(e) => setProfile({
                          ...profile,
                          first_name: e.target.value
                        })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lastName">Last Name</Label>
                      <Input
                        id="lastName"
                        value={profile.last_name || ''}
                        onChange={(e) => setProfile({
                          ...profile,
                          last_name: e.target.value
                        })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        value={profile.email}
                        disabled
                      />
                      <p className="text-sm text-muted-foreground">
                        Contact support to change your email
                      </p>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone Number</Label>
                      <Input
                        id="phone"
                        value={profile.phone || ''}
                        onChange={(e) => setProfile({
                          ...profile,
                          phone: e.target.value
                        })}
                      />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="jobTitle">Job Title</Label>
                      <Input
                        id="jobTitle"
                        value={profile.job_title || ''}
                        onChange={(e) => setProfile({
                          ...profile,
                          job_title: e.target.value
                        })}
                      />
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Button onClick={saveProfile} disabled={saving}>
                      {saving && <LoadingSpinner />}
                      Save Changes
                    </Button>
                    <Button variant="outline">
                      Change Password
                    </Button>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* User Preferences */}
        <TabsContent value="preferences" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Appearance & Behavior</CardTitle>
              <CardDescription>Customize your experience across Workcentral</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {preferences && (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label>Theme</Label>
                      <Select value={preferences.theme} onValueChange={(value: any) => 
                        setPreferences({...preferences, theme: value})
                      }>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="light">
                            <div className="flex items-center gap-2">
                              <Sun className="h-4 w-4" />
                              Light
                            </div>
                          </SelectItem>
                          <SelectItem value="dark">
                            <div className="flex items-center gap-2">
                              <Moon className="h-4 w-4" />
                              Dark
                            </div>
                          </SelectItem>
                          <SelectItem value="system">
                            <div className="flex items-center gap-2">
                              <Monitor className="h-4 w-4" />
                              System
                            </div>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Language</Label>
                      <Select value={preferences.language} onValueChange={(value: any) => 
                        setPreferences({...preferences, language: value})
                      }>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="en">
                            <div className="flex items-center gap-2">
                              <Globe className="h-4 w-4" />
                              English
                            </div>
                          </SelectItem>
                          <SelectItem value="fr">Français</SelectItem>
                          <SelectItem value="ha">Hausa</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Timezone</Label>
                      <Select value={preferences.timezone} onValueChange={(value) => 
                        setPreferences({...preferences, timezone: value})
                      }>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Africa/Lagos">Lagos (WAT)</SelectItem>
                          <SelectItem value="Africa/Cairo">Cairo (EET)</SelectItem>
                          <SelectItem value="UTC">UTC</SelectItem>
                          <SelectItem value="America/New_York">New York (EST)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Date Format</Label>
                      <Select value={preferences.date_format} onValueChange={(value) => 
                        setPreferences({...preferences, date_format: value})
                      }>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="MM/DD/YYYY">MM/DD/YYYY</SelectItem>
                          <SelectItem value="DD/MM/YYYY">DD/MM/YYYY</SelectItem>
                          <SelectItem value="YYYY-MM-DD">YYYY-MM-DD</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Default Landing Page</Label>
                      <Select value={preferences.default_page} onValueChange={(value) => 
                        setPreferences({...preferences, default_page: value})
                      }>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="/app/dashboard">Dashboard</SelectItem>
                          <SelectItem value="/app/crm">CRM</SelectItem>
                          <SelectItem value="/app/finance">Finance</SelectItem>
                          <SelectItem value="/app/office">Office Booking</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Dashboard Layout</Label>
                      <Select value={preferences.dashboard_layout} onValueChange={(value: any) => 
                        setPreferences({...preferences, dashboard_layout: value})
                      }>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="compact">Compact</SelectItem>
                          <SelectItem value="spacious">Spacious</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <Button>Save Preferences</Button>
                </>
              )}
            </CardContent>
          </Card>

          {/* Notification Preferences */}
          <Card>
            <CardHeader>
              <CardTitle>Notifications</CardTitle>
              <CardDescription>Control how and when you receive notifications</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {notifications && (
                <>
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Email Notifications</Label>
                      <p className="text-sm text-muted-foreground">
                        Receive updates via email
                      </p>
                    </div>
                    <Switch
                      checked={notifications.email_notifications}
                      onCheckedChange={(checked) => 
                        setNotifications({...notifications, email_notifications: checked})
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Push Notifications</Label>
                      <p className="text-sm text-muted-foreground">
                        Receive browser notifications
                      </p>
                    </div>
                    <Switch
                      checked={notifications.push_notifications}
                      onCheckedChange={(checked) => 
                        setNotifications({...notifications, push_notifications: checked})
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Security Alerts</Label>
                      <p className="text-sm text-muted-foreground">
                        Important security notifications
                      </p>
                    </div>
                    <Switch
                      checked={notifications.security_alerts}
                      onCheckedChange={(checked) => 
                        setNotifications({...notifications, security_alerts: checked})
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Marketing Emails</Label>
                      <p className="text-sm text-muted-foreground">
                        Product updates and offers
                      </p>
                    </div>
                    <Switch
                      checked={notifications.marketing_emails}
                      onCheckedChange={(checked) => 
                        setNotifications({...notifications, marketing_emails: checked})
                      }
                    />
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Workspace Settings */}
        <TabsContent value="workspace" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Workspace Configuration</CardTitle>
              <CardDescription>Manage your workspace settings and team preferences</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {workspaceSettings && (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="workspaceName">Workspace Name</Label>
                      <Input
                        id="workspaceName"
                        value={workspaceSettings.name}
                        onChange={(e) => setWorkspaceSettings({
                          ...workspaceSettings,
                          name: e.target.value
                        })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="industry">Industry</Label>
                      <Select value={workspaceSettings.industry} onValueChange={(value) => 
                        setWorkspaceSettings({...workspaceSettings, industry: value})
                      }>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Technology">Technology</SelectItem>
                          <SelectItem value="Finance">Finance</SelectItem>
                          <SelectItem value="Healthcare">Healthcare</SelectItem>
                          <SelectItem value="Education">Education</SelectItem>
                          <SelectItem value="Retail">Retail</SelectItem>
                          <SelectItem value="Manufacturing">Manufacturing</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <Label>Enabled Modules</Label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {['CRM', 'Finance', 'HR', 'Inventory', 'Projects', 'Training', 'Recruitment', 'Analytics'].map((module) => (
                        <div key={module} className="flex items-center space-x-2">
                          <Switch
                            checked={workspaceSettings.modules_enabled.includes(module.toLowerCase())}
                            onCheckedChange={(checked) => {
                              const modules = checked
                                ? [...workspaceSettings.modules_enabled, module.toLowerCase()]
                                : workspaceSettings.modules_enabled.filter(m => m !== module.toLowerCase());
                              setWorkspaceSettings({...workspaceSettings, modules_enabled: modules});
                            }}
                          />
                          <Label className="text-sm">{module}</Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Button>Save Workspace Settings</Button>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Privacy & Security */}
        <TabsContent value="privacy" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Privacy & Security</CardTitle>
              <CardDescription>Manage your data privacy and account security</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="space-y-1">
                    <p className="font-medium">Two-Factor Authentication</p>
                    <p className="text-sm text-muted-foreground">
                      Add an extra layer of security to your account
                    </p>
                  </div>
                  <Button variant="outline">Enable 2FA</Button>
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="space-y-1">
                    <p className="font-medium">Active Sessions</p>
                    <p className="text-sm text-muted-foreground">
                      View and manage your active login sessions
                    </p>
                  </div>
                  <Button variant="outline">
                    <LogOut className="h-4 w-4 mr-2" />
                    View Sessions
                  </Button>
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="space-y-1">
                    <p className="font-medium">Export Account Data</p>
                    <p className="text-sm text-muted-foreground">
                      Download a copy of your data
                    </p>
                  </div>
                  <Button variant="outline" onClick={exportData}>
                    <Download className="h-4 w-4 mr-2" />
                    Export Data
                  </Button>
                </div>

                <Separator />

                <Alert variant="destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    <strong>Danger Zone</strong> - These actions cannot be undone
                  </AlertDescription>
                </Alert>

                <div className="flex items-center justify-between p-4 border border-red-200 rounded-lg">
                  <div className="space-y-1">
                    <p className="font-medium text-red-600">Delete Account</p>
                    <p className="text-sm text-muted-foreground">
                      Permanently delete your account and all data
                    </p>
                  </div>
                  <Button variant="destructive">
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete Account
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Integrations & API */}
        <TabsContent value="integrations" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>API Keys</CardTitle>
              <CardDescription>Manage your API keys for third-party integrations</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center">
                <p className="text-sm text-muted-foreground">
                  Use these keys to integrate with external applications
                </p>
                <Button onClick={generateApiKey}>
                  <Key className="h-4 w-4 mr-2" />
                  Generate New Key
                </Button>
              </div>

              {integrations?.api_keys.map((apiKey, index) => (
                <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="space-y-1">
                    <p className="font-medium">{apiKey.name}</p>
                    <div className="flex items-center gap-2">
                      <code className="text-sm bg-muted px-2 py-1 rounded">
                        {showApiKey[apiKey.key] ? apiKey.key : '•'.repeat(32)}
                      </code>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowApiKey(prev => ({
                          ...prev,
                          [apiKey.key]: !prev[apiKey.key]
                        }))}
                      >
                        {showApiKey[apiKey.key] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Created {new Date(apiKey.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => revokeApiKey(apiKey.key)}
                  >
                    Revoke
                  </Button>
                </div>
              ))}

              {integrations?.api_keys.length === 0 && (
                <div className="text-center py-8">
                  <Key className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-muted-foreground">No API keys generated yet</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Connected Services</CardTitle>
              <CardDescription>Manage your third-party service integrations</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { name: 'Google Calendar', icon: '📅', connected: false },
                  { name: 'Slack', icon: '💬', connected: true },
                  { name: 'Gmail', icon: '📧', connected: false },
                  { name: 'LinkedIn', icon: '💼', connected: true },
                  { name: 'WhatsApp Business', icon: '📱', connected: false },
                  { name: 'Zoom', icon: '🎥', connected: false },
                ].map((service) => (
                  <div key={service.name} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{service.icon}</span>
                      <div>
                        <p className="font-medium">{service.name}</p>
                        <div className="flex items-center gap-2">
                          {service.connected ? (
                            <>
                              <CheckCircle className="h-4 w-4 text-green-500" />
                              <span className="text-sm text-green-600">Connected</span>
                            </>
                          ) : (
                            <>
                              <div className="h-4 w-4 rounded-full bg-gray-300" />
                              <span className="text-sm text-muted-foreground">Not connected</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                    <Button variant={service.connected ? "destructive" : "default"} size="sm">
                      <Link2 className="h-4 w-4 mr-2" />
                      {service.connected ? 'Disconnect' : 'Connect'}
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SettingsModule;