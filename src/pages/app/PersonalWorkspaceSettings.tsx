import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { 
  Settings, 
  Users, 
  Bell,
  Shield,
  Palette,
  Download,
  Upload,
  UserPlus,
  Eye
} from 'lucide-react';
import { useWorkspace } from '@/hooks/useWorkspace';

const PersonalWorkspaceSettings: React.FC = () => {
  const { activeWorkspace } = useWorkspace();

  return (
    <>
      <Helmet>
        <title>Workspace Settings | WorkCentral</title>
        <meta name="description" content="Personal workspace preferences and settings" />
      </Helmet>
      
      <div className="space-y-6">
        <div className="border-b pb-4">
          <h1 className="text-2xl font-bold">Workspace Settings</h1>
          <p className="text-muted-foreground">
            Manage your personal workspace preferences and settings
          </p>
        </div>

        {/* Workspace Overview */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Workspace Information
            </CardTitle>
            <CardDescription>
              Basic information about your current workspace
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="workspace-name">Workspace Name</Label>
                <Input 
                  id="workspace-name" 
                  value={activeWorkspace?.name || 'My Workspace'} 
                  readOnly 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="workspace-slug">Workspace URL</Label>
                <Input 
                  id="workspace-slug" 
                  value={activeWorkspace?.slug || 'my-workspace'} 
                  readOnly 
                />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="secondary">Personal Workspace</Badge>
              <Badge variant="outline">Active</Badge>
            </div>
          </CardContent>
        </Card>

        {/* Personal Preferences */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Palette className="h-5 w-5" />
              Personal Preferences
            </CardTitle>
            <CardDescription>
              Customize your workspace experience
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Dark Mode</Label>
                <p className="text-sm text-muted-foreground">Toggle dark theme for your workspace</p>
              </div>
              <Switch />
            </div>
            
            <Separator />
            
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Email Notifications</Label>
                <p className="text-sm text-muted-foreground">Receive email updates about workspace activity</p>
              </div>
              <Switch defaultChecked />
            </div>
            
            <Separator />
            
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Desktop Notifications</Label>
                <p className="text-sm text-muted-foreground">Show browser notifications for important updates</p>
              </div>
              <Switch defaultChecked />
            </div>
          </CardContent>
        </Card>

        {/* Member Management */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Workspace Members
            </CardTitle>
            <CardDescription>
              Manage who has access to your workspace
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Current Members</p>
                <p className="text-sm text-muted-foreground">1 member (you)</p>
              </div>
              <Button variant="outline" size="sm">
                <UserPlus className="h-4 w-4 mr-2" />
                Invite Member
              </Button>
            </div>
            
            <Separator />
            
            <div className="space-y-2">
              <Label htmlFor="invite-email">Invite by Email</Label>
              <div className="flex gap-2">
                <Input 
                  id="invite-email" 
                  placeholder="colleague@company.com" 
                  type="email"
                />
                <Button>Send Invite</Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Privacy & Security */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Privacy & Security
            </CardTitle>
            <CardDescription>
              Control your workspace privacy and security settings
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Workspace Visibility</Label>
                <p className="text-sm text-muted-foreground">Control who can discover your workspace</p>
              </div>
              <Badge variant="outline">Private</Badge>
            </div>
            
            <Separator />
            
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Two-Factor Authentication</Label>
                <p className="text-sm text-muted-foreground">Add an extra layer of security</p>
              </div>
              <Button variant="outline" size="sm">Configure</Button>
            </div>
          </CardContent>
        </Card>

        {/* Data Management */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Download className="h-5 w-5" />
              Data Management
            </CardTitle>
            <CardDescription>
              Export and manage your workspace data
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <Button variant="outline" className="h-auto flex-col p-4">
                <Download className="h-6 w-6 mb-2" />
                <span>Export Workspace Data</span>
                <span className="text-xs text-muted-foreground">Download all your data</span>
              </Button>
              
              <Button variant="outline" className="h-auto flex-col p-4">
                <Eye className="h-6 w-6 mb-2" />
                <span>Usage Statistics</span>
                <span className="text-xs text-muted-foreground">View workspace analytics</span>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Save Changes */}
        <div className="flex justify-end gap-2">
          <Button variant="outline">Cancel</Button>
          <Button>Save Changes</Button>
        </div>
      </div>
    </>
  );
};

export default PersonalWorkspaceSettings;