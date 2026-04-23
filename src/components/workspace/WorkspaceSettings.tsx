
import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Settings, Users, Shield, Trash2 } from 'lucide-react';
import { useWorkspace } from '@/hooks/useWorkspace';
import { useUnifiedRoleAccess } from '@/hooks/useUnifiedRoleAccess';
import WorkspaceMembersList from './WorkspaceMembersList';
import InviteMemberDialog from './InviteMemberDialog';

const WorkspaceSettings: React.FC = () => {
  const { activeWorkspace, updateWorkspace, deleteWorkspace } = useWorkspace();
  const { isAdminOrOwner } = useUnifiedRoleAccess();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: activeWorkspace?.name || '',
    description: activeWorkspace?.description || '',
  });

  const handleSave = async () => {
    if (!activeWorkspace) return;
    
    try {
      await updateWorkspace.mutateAsync({
        id: activeWorkspace.id,
        ...formData,
      });
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating workspace:', error);
    }
  };

  const handleDelete = async () => {
    if (!activeWorkspace) return;
    
    const confirmed = window.confirm(
      'Are you sure you want to delete this workspace? This action cannot be undone.'
    );
    
    if (confirmed) {
      try {
        await deleteWorkspace.mutateAsync(activeWorkspace.id);
      } catch (error) {
        console.error('Error deleting workspace:', error);
      }
    }
  };

  if (!activeWorkspace) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-gray-500">No workspace selected</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Settings className="h-6 w-6" />
        <h1 className="text-2xl font-bold">Workspace Settings</h1>
      </div>

      <Tabs defaultValue="general" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="members">Members</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Workspace Information</CardTitle>
              <CardDescription>
                Manage your workspace name and description
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Workspace Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  disabled={!isEditing || !isAdminOrOwner()}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  disabled={!isEditing || !isAdminOrOwner()}
                  className="resize-none"
                />
              </div>

              {isAdminOrOwner() && (
                <div className="flex gap-2">
                  {isEditing ? (
                    <>
                      <Button onClick={handleSave} disabled={updateWorkspace.isPending}>
                        {updateWorkspace.isPending ? 'Saving...' : 'Save Changes'}
                      </Button>
                      <Button variant="outline" onClick={() => setIsEditing(false)}>
                        Cancel
                      </Button>
                    </>
                  ) : (
                    <Button onClick={() => setIsEditing(true)}>
                      Edit Workspace
                    </Button>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {isAdminOrOwner() && (
            <Card className="border-red-200">
              <CardHeader>
                <CardTitle className="text-red-600">Danger Zone</CardTitle>
                <CardDescription>
                  Permanently delete this workspace and all its data
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button 
                  variant="destructive" 
                  onClick={handleDelete}
                  disabled={deleteWorkspace.isPending}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  {deleteWorkspace.isPending ? 'Deleting...' : 'Delete Workspace'}
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="members" className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Team Members</CardTitle>
                <CardDescription>
                  Manage who has access to this workspace
                </CardDescription>
              </div>
              {isAdminOrOwner() && <InviteMemberDialog />}
            </CardHeader>
            <CardContent>
              <WorkspaceMembersList />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Security Settings</CardTitle>
              <CardDescription>
                Configure security policies for your workspace
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">Two-Factor Authentication</h4>
                  <p className="text-sm text-gray-600">Require 2FA for all members</p>
                </div>
                <Badge variant="secondary">Enhancement in Progress</Badge>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">Session Timeout</h4>
                  <p className="text-sm text-gray-600">Automatically log out inactive users</p>
                </div>
                <Badge variant="secondary">Enhancement in Progress</Badge>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">Audit Logging</h4>
                  <p className="text-sm text-gray-600">Track all workspace activities</p>
                </div>
                <Badge variant="outline">Active</Badge>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default WorkspaceSettings;
