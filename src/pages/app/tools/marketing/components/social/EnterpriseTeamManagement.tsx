import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Users, Shield, Settings, Plus, Edit, Trash2, UserPlus, Crown, Eye, Edit3, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'manager' | 'editor' | 'viewer';
  avatar?: string;
  status: 'active' | 'pending' | 'inactive';
  lastActive: string;
  permissions: string[];
}

interface Brand {
  id: string;
  name: string;
  logo?: string;
  color: string;
  members: string[];
  status: 'active' | 'paused';
}

const EnterpriseTeamManagement: React.FC = () => {
  const [members, setMembers] = useState<TeamMember[]>([
    {
      id: '1',
      name: 'Sarah Johnson',
      email: 'sarah@company.com',
      role: 'admin',
      status: 'active',
      lastActive: '2 minutes ago',
      permissions: ['create_posts', 'approve_posts', 'manage_team', 'view_analytics']
    },
    {
      id: '2',
      name: 'Mike Chen',
      email: 'mike@company.com',
      role: 'manager',
      status: 'active',
      lastActive: '1 hour ago',
      permissions: ['create_posts', 'approve_posts', 'view_analytics']
    },
    {
      id: '3',
      name: 'Emma Davis',
      email: 'emma@company.com',
      role: 'editor',
      status: 'active',
      lastActive: '3 hours ago',
      permissions: ['create_posts', 'view_analytics']
    }
  ]);

  const [brands, setBrands] = useState<Brand[]>([
    {
      id: '1',
      name: 'Primary Brand',
      color: '#3b82f6',
      members: ['1', '2', '3'],
      status: 'active'
    },
    {
      id: '2',
      name: 'Sub Brand A',
      color: '#10b981',
      members: ['2', '3'],
      status: 'active'
    }
  ]);

  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<string>('editor');
  const [selectedBrand, setSelectedBrand] = useState<string>('1');

  const roleColors = {
    admin: 'bg-red-100 text-red-800',
    manager: 'bg-blue-100 text-blue-800',
    editor: 'bg-green-100 text-green-800',
    viewer: 'bg-gray-100 text-gray-800'
  };

  const roleIcons = {
    admin: Crown,
    manager: Shield,
    editor: Edit3,
    viewer: Eye
  };

  const permissions = {
    create_posts: 'Create Posts',
    approve_posts: 'Approve Posts',
    manage_team: 'Manage Team',
    view_analytics: 'View Analytics',
    manage_brands: 'Manage Brands',
    export_data: 'Export Data'
  };

  const inviteMember = () => {
    if (!inviteEmail || !inviteRole) {
      toast.error('Please fill in all fields');
      return;
    }

    const newMember: TeamMember = {
      id: Date.now().toString(),
      name: inviteEmail.split('@')[0],
      email: inviteEmail,
      role: inviteRole as TeamMember['role'],
      status: 'pending',
      lastActive: 'Never',
      permissions: getDefaultPermissions(inviteRole)
    };

    setMembers([...members, newMember]);
    setInviteEmail('');
    toast.success('Invitation sent successfully');
  };

  const getDefaultPermissions = (role: string): string[] => {
    switch (role) {
      case 'admin':
        return ['create_posts', 'approve_posts', 'manage_team', 'view_analytics', 'manage_brands', 'export_data'];
      case 'manager':
        return ['create_posts', 'approve_posts', 'view_analytics', 'export_data'];
      case 'editor':
        return ['create_posts', 'view_analytics'];
      case 'viewer':
        return ['view_analytics'];
      default:
        return [];
    }
  };

  const updateMemberRole = (memberId: string, newRole: TeamMember['role']) => {
    setMembers(members.map(member => 
      member.id === memberId 
        ? { ...member, role: newRole, permissions: getDefaultPermissions(newRole) }
        : member
    ));
    toast.success('Member role updated');
  };

  const removeMember = (memberId: string) => {
    setMembers(members.filter(member => member.id !== memberId));
    toast.success('Member removed from team');
  };

  return (
    <div className="space-y-6">
      <Tabs defaultValue="members" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="members">Team Members</TabsTrigger>
          <TabsTrigger value="brands">Brand Management</TabsTrigger>
          <TabsTrigger value="permissions">Permissions</TabsTrigger>
        </TabsList>

        <TabsContent value="members" className="space-y-4">
          {/* Invite Member */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserPlus className="h-5 w-5" />
                Invite Team Member
              </CardTitle>
              <CardDescription>
                Add new team members and assign roles
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Input
                  placeholder="Email address"
                  type="email"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                />
                <Select value={inviteRole} onValueChange={setInviteRole}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin">Admin</SelectItem>
                    <SelectItem value="manager">Manager</SelectItem>
                    <SelectItem value="editor">Editor</SelectItem>
                    <SelectItem value="viewer">Viewer</SelectItem>
                  </SelectContent>
                </Select>
                <Button onClick={inviteMember}>
                  <Plus className="mr-2 h-4 w-4" />
                  Invite
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Team Members List */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Team Members ({members.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {members.map((member) => {
                  const RoleIcon = roleIcons[member.role];
                  return (
                    <div key={member.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <Avatar>
                          <AvatarImage src={member.avatar} />
                          <AvatarFallback>
                            {member.name.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-medium">{member.name}</h4>
                            {member.status === 'pending' && (
                              <Badge variant="outline">Pending</Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">{member.email}</p>
                          <p className="text-xs text-muted-foreground">Last active: {member.lastActive}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <Badge className={roleColors[member.role]}>
                          <RoleIcon className="mr-1 h-3 w-3" />
                          {member.role}
                        </Badge>
                        
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="outline" size="sm">
                              <Edit className="h-4 w-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Edit Team Member</DialogTitle>
                              <DialogDescription>
                                Update role and permissions for {member.name}
                              </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4">
                              <div>
                                <label className="text-sm font-medium">Role</label>
                                <Select 
                                  value={member.role} 
                                  onValueChange={(value) => updateMemberRole(member.id, value as TeamMember['role'])}
                                >
                                  <SelectTrigger>
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="admin">Admin</SelectItem>
                                    <SelectItem value="manager">Manager</SelectItem>
                                    <SelectItem value="editor">Editor</SelectItem>
                                    <SelectItem value="viewer">Viewer</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                              
                              <div>
                                <label className="text-sm font-medium mb-2 block">Permissions</label>
                                <div className="space-y-2">
                                  {Object.entries(permissions).map(([key, label]) => (
                                    <div key={key} className="flex items-center gap-2">
                                      <CheckCircle 
                                        className={`h-4 w-4 ${
                                          member.permissions.includes(key) 
                                            ? 'text-green-600' 
                                            : 'text-gray-300'
                                        }`} 
                                      />
                                      <span className="text-sm">{label}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </DialogContent>
                        </Dialog>
                        
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => removeMember(member.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="brands" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Multi-Brand Management</CardTitle>
              <CardDescription>
                Manage multiple brands and assign team members
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {brands.map((brand) => (
                  <div key={brand.id} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold"
                          style={{ backgroundColor: brand.color }}
                        >
                          {brand.name[0]}
                        </div>
                        <h4 className="font-medium">{brand.name}</h4>
                        <Badge variant={brand.status === 'active' ? 'default' : 'secondary'}>
                          {brand.status}
                        </Badge>
                      </div>
                      <Button variant="outline" size="sm">
                        <Settings className="h-4 w-4" />
                      </Button>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">Team members:</span>
                      <div className="flex -space-x-2">
                        {brand.members.map((memberId) => {
                          const member = members.find(m => m.id === memberId);
                          return member ? (
                            <Avatar key={memberId} className="w-6 h-6 border-2 border-background">
                              <AvatarFallback className="text-xs">
                                {member.name.split(' ').map(n => n[0]).join('')}
                              </AvatarFallback>
                            </Avatar>
                          ) : null;
                        })}
                      </div>
                      <span className="text-sm text-muted-foreground">
                        ({brand.members.length} members)
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="permissions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Permission Matrix</CardTitle>
              <CardDescription>
                Overview of role-based permissions across your organization
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-2">Permission</th>
                      <th className="text-center p-2">Admin</th>
                      <th className="text-center p-2">Manager</th>
                      <th className="text-center p-2">Editor</th>
                      <th className="text-center p-2">Viewer</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(permissions).map(([key, label]) => (
                      <tr key={key} className="border-b">
                        <td className="p-2 font-medium">{label}</td>
                        <td className="text-center p-2">
                          <CheckCircle className="h-4 w-4 text-green-600 mx-auto" />
                        </td>
                        <td className="text-center p-2">
                          {['create_posts', 'approve_posts', 'view_analytics', 'export_data'].includes(key) ? (
                            <CheckCircle className="h-4 w-4 text-green-600 mx-auto" />
                          ) : (
                            <div className="h-4 w-4 bg-gray-200 rounded-full mx-auto" />
                          )}
                        </td>
                        <td className="text-center p-2">
                          {['create_posts', 'view_analytics'].includes(key) ? (
                            <CheckCircle className="h-4 w-4 text-green-600 mx-auto" />
                          ) : (
                            <div className="h-4 w-4 bg-gray-200 rounded-full mx-auto" />
                          )}
                        </td>
                        <td className="text-center p-2">
                          {key === 'view_analytics' ? (
                            <CheckCircle className="h-4 w-4 text-green-600 mx-auto" />
                          ) : (
                            <div className="h-4 w-4 bg-gray-200 rounded-full mx-auto" />
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default EnterpriseTeamManagement;