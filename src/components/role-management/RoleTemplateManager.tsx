import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RoleTemplate } from '@/hooks/useRoleManagement';
import { Plus, Edit, Shield, Settings, Users } from 'lucide-react';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';

interface RoleTemplateManagerProps {
  templates: RoleTemplate[];
  onCreate: (template: Omit<RoleTemplate, 'id' | 'created_at' | 'updated_at' | 'created_by'>) => Promise<any>;
  onUpdate: (id: string, updates: Partial<RoleTemplate>) => Promise<any>;
  loading: boolean;
}

const RoleTemplateManager: React.FC<RoleTemplateManagerProps> = ({
  templates,
  onCreate,
  onUpdate,
  loading
}) => {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<RoleTemplate | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    base_role: 'member' as string,
    permissions: [] as string[],
    restrictions: {},
    auto_assignment_rules: {},
    is_active: true
  });

  const baseRoles = ['super_admin', 'admin', 'manager', 'member', 'trial'];

  const handleCreateTemplate = async () => {
    try {
      await onCreate(formData);
      setIsCreateDialogOpen(false);
      setFormData({
        name: '',
        description: '',
        base_role: 'member',
        permissions: [],
        restrictions: {},
        auto_assignment_rules: {},
        is_active: true
      });
    } catch (error) {
      console.error('Error creating template:', error);
    }
  };

  const handleUpdateTemplate = async () => {
    if (!editingTemplate) return;
    
    try {
      await onUpdate(editingTemplate.id, formData);
      setEditingTemplate(null);
      setFormData({
        name: '',
        description: '',
        base_role: 'member',
        permissions: [],
        restrictions: {},
        auto_assignment_rules: {},
        is_active: true
      });
    } catch (error) {
      console.error('Error updating template:', error);
    }
  };

  const handleEditTemplate = (template: RoleTemplate) => {
    setEditingTemplate(template);
    setFormData({
      name: template.name,
      description: template.description,
      base_role: template.base_role,
      permissions: template.permissions,
      restrictions: template.restrictions,
      auto_assignment_rules: template.auto_assignment_rules,
      is_active: template.is_active
    });
  };

  const addPermission = () => {
    const permission = prompt('Enter permission key:');
    if (permission && !formData.permissions.includes(permission)) {
      setFormData({
        ...formData,
        permissions: [...formData.permissions, permission]
      });
    }
  };

  const removePermission = (permission: string) => {
    setFormData({
      ...formData,
      permissions: formData.permissions.filter(p => p !== permission)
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
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Role Templates</h2>
          <p className="text-muted-foreground">
            Manage predefined role configurations for easy assignment
          </p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Create Template
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Create Role Template</DialogTitle>
              <DialogDescription>
                Define a new role template with specific permissions and settings
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Template Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Senior Developer"
                />
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe this role template..."
                />
              </div>

              <div>
                <Label htmlFor="base_role">Base Role</Label>
                <Select 
                  value={formData.base_role} 
                  onValueChange={(value) => setFormData({ ...formData, base_role: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {baseRoles.map(role => (
                      <SelectItem key={role} value={role}>
                        {role.replace('_', ' ').toUpperCase()}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Permissions</Label>
                <div className="space-y-2">
                  <div className="flex flex-wrap gap-2">
                    {formData.permissions.map(permission => (
                      <Badge 
                        key={permission} 
                        variant="secondary"
                        className="cursor-pointer"
                        onClick={() => removePermission(permission)}
                      >
                        {permission} ×
                      </Badge>
                    ))}
                  </div>
                  <Button 
                    type="button" 
                    variant="outline" 
                    size="sm"
                    onClick={addPermission}
                  >
                    Add Permission
                  </Button>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="is_active"
                  checked={formData.is_active}
                  onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
                />
                <Label htmlFor="is_active">Active Template</Label>
              </div>

              <Button onClick={handleCreateTemplate} className="w-full">
                Create Template
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {templates.map(template => (
          <Card key={template.id} className={`${!template.is_active ? 'opacity-50' : ''}`}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Shield className="w-5 h-5" />
                  {template.name}
                </CardTitle>
                <div className="flex items-center gap-2">
                  <Badge variant={template.is_active ? 'default' : 'secondary'}>
                    {template.is_active ? 'Active' : 'Inactive'}
                  </Badge>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleEditTemplate(template)}
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              <CardDescription>{template.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Base Role:</span>
                  <Badge variant="outline">
                    {template.base_role.replace('_', ' ').toUpperCase()}
                  </Badge>
                </div>

                <div>
                  <span className="text-sm font-medium">Permissions:</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {template.permissions.slice(0, 3).map(permission => (
                      <Badge key={permission} variant="secondary" className="text-xs">
                        {permission}
                      </Badge>
                    ))}
                    {template.permissions.length > 3 && (
                      <Badge variant="secondary" className="text-xs">
                        +{template.permissions.length - 3} more
                      </Badge>
                    )}
                  </div>
                </div>

                <div className="text-xs text-muted-foreground">
                  Created {new Date(template.created_at).toLocaleDateString()}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Edit Dialog */}
      <Dialog open={!!editingTemplate} onOpenChange={() => setEditingTemplate(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Role Template</DialogTitle>
            <DialogDescription>
              Update the role template configuration
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="edit-name">Template Name</Label>
              <Input
                id="edit-name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>

            <div>
              <Label htmlFor="edit-description">Description</Label>
              <Textarea
                id="edit-description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>

            <div>
              <Label htmlFor="edit-base_role">Base Role</Label>
              <Select 
                value={formData.base_role} 
                onValueChange={(value) => setFormData({ ...formData, base_role: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {baseRoles.map(role => (
                    <SelectItem key={role} value={role}>
                      {role.replace('_', ' ').toUpperCase()}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Permissions</Label>
              <div className="space-y-2">
                <div className="flex flex-wrap gap-2">
                  {formData.permissions.map(permission => (
                    <Badge 
                      key={permission} 
                      variant="secondary"
                      className="cursor-pointer"
                      onClick={() => removePermission(permission)}
                    >
                      {permission} ×
                    </Badge>
                  ))}
                </div>
                <Button 
                  type="button" 
                  variant="outline" 
                  size="sm"
                  onClick={addPermission}
                >
                  Add Permission
                </Button>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="edit-is_active"
                checked={formData.is_active}
                onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
              />
              <Label htmlFor="edit-is_active">Active Template</Label>
            </div>

            <Button onClick={handleUpdateTemplate} className="w-full">
              Update Template
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default RoleTemplateManager;