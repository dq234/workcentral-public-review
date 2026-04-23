import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { 
  Settings, Users, Lock, Shield, 
  Database, Palette, Layout, FileText,
  Bell, Mail, Download, Share2
} from 'lucide-react';
import { toast } from 'sonner';

const TemplateSettings: React.FC = () => {
  const [settings, setSettings] = useState({
    general: {
      autoSave: true,
      versionControl: true,
      collaborativeEditing: false,
      publicTemplates: true
    },
    permissions: {
      defaultSharing: 'private',
      allowPublicSharing: true,
      requireApproval: false,
      adminOnly: false
    },
    notifications: {
      templateUpdates: true,
      newComments: true,
      sharedWithMe: true,
      systemUpdates: false
    },
    export: {
      defaultFormat: 'pdf',
      includeMetadata: true,
      watermark: false,
      compression: 'medium'
    }
  });

  const handleSaveSettings = () => {
    // Save settings logic
    toast.success('Settings saved successfully');
  };

  const handleResetSettings = () => {
    // Reset to defaults
    toast.info('Settings reset to defaults');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Template Settings</h1>
          <p className="text-muted-foreground">Configure template system preferences and permissions</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handleResetSettings}>
            Reset to Defaults
          </Button>
          <Button onClick={handleSaveSettings}>
            Save Settings
          </Button>
        </div>
      </div>

      <Tabs defaultValue="general" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="permissions">Permissions</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="export">Export</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                General Settings
              </CardTitle>
              <CardDescription>
                Configure basic template system behavior
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Auto-save</Label>
                  <p className="text-sm text-muted-foreground">
                    Automatically save template changes every few seconds
                  </p>
                </div>
                <Switch
                  checked={settings.general.autoSave}
                  onCheckedChange={(checked) => setSettings(prev => ({
                    ...prev,
                    general: { ...prev.general, autoSave: checked }
                  }))}
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Version Control</Label>
                  <p className="text-sm text-muted-foreground">
                    Keep track of template versions and changes
                  </p>
                </div>
                <Switch
                  checked={settings.general.versionControl}
                  onCheckedChange={(checked) => setSettings(prev => ({
                    ...prev,
                    general: { ...prev.general, versionControl: checked }
                  }))}
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Collaborative Editing</Label>
                  <p className="text-sm text-muted-foreground">
                    Allow multiple users to edit templates simultaneously
                  </p>
                </div>
                <Switch
                  checked={settings.general.collaborativeEditing}
                  onCheckedChange={(checked) => setSettings(prev => ({
                    ...prev,
                    general: { ...prev.general, collaborativeEditing: checked }
                  }))}
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Public Template Gallery</Label>
                  <p className="text-sm text-muted-foreground">
                    Show public templates from the community
                  </p>
                </div>
                <Switch
                  checked={settings.general.publicTemplates}
                  onCheckedChange={(checked) => setSettings(prev => ({
                    ...prev,
                    general: { ...prev.general, publicTemplates: checked }
                  }))}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="permissions" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Permission Settings
              </CardTitle>
              <CardDescription>
                Control template access and sharing permissions
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label>Default Sharing Level</Label>
                <Select
                  value={settings.permissions.defaultSharing}
                  onValueChange={(value) => setSettings(prev => ({
                    ...prev,
                    permissions: { ...prev.permissions, defaultSharing: value }
                  }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="private">Private</SelectItem>
                    <SelectItem value="team">Team</SelectItem>
                    <SelectItem value="organization">Organization</SelectItem>
                    <SelectItem value="public">Public</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  Default visibility for new templates
                </p>
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Allow Public Sharing</Label>
                  <p className="text-sm text-muted-foreground">
                    Users can make their templates publicly visible
                  </p>
                </div>
                <Switch
                  checked={settings.permissions.allowPublicSharing}
                  onCheckedChange={(checked) => setSettings(prev => ({
                    ...prev,
                    permissions: { ...prev.permissions, allowPublicSharing: checked }
                  }))}
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Require Approval</Label>
                  <p className="text-sm text-muted-foreground">
                    Admin approval required for public templates
                  </p>
                </div>
                <Switch
                  checked={settings.permissions.requireApproval}
                  onCheckedChange={(checked) => setSettings(prev => ({
                    ...prev,
                    permissions: { ...prev.permissions, requireApproval: checked }
                  }))}
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Admin Only Creation</Label>
                  <p className="text-sm text-muted-foreground">
                    Only administrators can create new templates
                  </p>
                </div>
                <Switch
                  checked={settings.permissions.adminOnly}
                  onCheckedChange={(checked) => setSettings(prev => ({
                    ...prev,
                    permissions: { ...prev.permissions, adminOnly: checked }
                  }))}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Notification Settings
              </CardTitle>
              <CardDescription>
                Choose which template-related notifications to receive
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Template Updates</Label>
                  <p className="text-sm text-muted-foreground">
                    Notify when templates you use are updated
                  </p>
                </div>
                <Switch
                  checked={settings.notifications.templateUpdates}
                  onCheckedChange={(checked) => setSettings(prev => ({
                    ...prev,
                    notifications: { ...prev.notifications, templateUpdates: checked }
                  }))}
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>New Comments</Label>
                  <p className="text-sm text-muted-foreground">
                    Notify when someone comments on your templates
                  </p>
                </div>
                <Switch
                  checked={settings.notifications.newComments}
                  onCheckedChange={(checked) => setSettings(prev => ({
                    ...prev,
                    notifications: { ...prev.notifications, newComments: checked }
                  }))}
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Shared With Me</Label>
                  <p className="text-sm text-muted-foreground">
                    Notify when templates are shared with you
                  </p>
                </div>
                <Switch
                  checked={settings.notifications.sharedWithMe}
                  onCheckedChange={(checked) => setSettings(prev => ({
                    ...prev,
                    notifications: { ...prev.notifications, sharedWithMe: checked }
                  }))}
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>System Updates</Label>
                  <p className="text-sm text-muted-foreground">
                    Notify about template system updates and new features
                  </p>
                </div>
                <Switch
                  checked={settings.notifications.systemUpdates}
                  onCheckedChange={(checked) => setSettings(prev => ({
                    ...prev,
                    notifications: { ...prev.notifications, systemUpdates: checked }
                  }))}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="export" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Download className="h-5 w-5" />
                Export Settings
              </CardTitle>
              <CardDescription>
                Configure default export and download options
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label>Default Export Format</Label>
                <Select
                  value={settings.export.defaultFormat}
                  onValueChange={(value) => setSettings(prev => ({
                    ...prev,
                    export: { ...prev.export, defaultFormat: value }
                  }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pdf">PDF</SelectItem>
                    <SelectItem value="docx">Word Document</SelectItem>
                    <SelectItem value="html">HTML</SelectItem>
                    <SelectItem value="txt">Plain Text</SelectItem>
                    <SelectItem value="json">JSON</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Include Metadata</Label>
                  <p className="text-sm text-muted-foreground">
                    Include creation date, author, and version info
                  </p>
                </div>
                <Switch
                  checked={settings.export.includeMetadata}
                  onCheckedChange={(checked) => setSettings(prev => ({
                    ...prev,
                    export: { ...prev.export, includeMetadata: checked }
                  }))}
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Add Watermark</Label>
                  <p className="text-sm text-muted-foreground">
                    Add organization watermark to exported documents
                  </p>
                </div>
                <Switch
                  checked={settings.export.watermark}
                  onCheckedChange={(checked) => setSettings(prev => ({
                    ...prev,
                    export: { ...prev.export, watermark: checked }
                  }))}
                />
              </div>

              <Separator />

              <div className="space-y-2">
                <Label>Compression Level</Label>
                <Select
                  value={settings.export.compression}
                  onValueChange={(value) => setSettings(prev => ({
                    ...prev,
                    export: { ...prev.export, compression: value }
                  }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  Higher compression reduces file size but may affect quality
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default TemplateSettings;