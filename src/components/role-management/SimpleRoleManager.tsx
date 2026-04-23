import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Users, Shield, Edit, Crown, Settings } from 'lucide-react';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';

interface UserWithRole {
  user_id: string;
  email: string;
  first_name: string;
  last_name: string;
  role: string;
  granted_at: string;
}

const ROLES = [
  { value: 'super_admin', label: 'Super Admin', color: 'bg-red-100 text-red-800' },
  { value: 'admin', label: 'Admin', color: 'bg-purple-100 text-purple-800' },
  { value: 'manager', label: 'Manager', color: 'bg-blue-100 text-blue-800' },
  { value: 'member', label: 'Member', color: 'bg-green-100 text-green-800' },
  { value: 'trial', label: 'Trial', color: 'bg-gray-100 text-gray-800' },
];

const SimpleRoleManager: React.FC = () => {
  const { user: currentUser } = useAuth();
  const queryClient = useQueryClient();
  const [selectedUser, setSelectedUser] = useState<UserWithRole | null>(null);
  const [newRole, setNewRole] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Live query: user_roles joined with profiles
  const { data: users = [], isLoading } = useQuery({
    queryKey: ['role-manager-users'],
    queryFn: async (): Promise<UserWithRole[]> => {
      const { data: roleData, error: roleError } = await supabase
        .from('user_roles')
        .select('user_id, role, granted_at')
        .eq('is_active', true);

      if (roleError) throw roleError;

      const userIds = (roleData || []).map(r => r.user_id);
      if (userIds.length === 0) return [];

      const { data: profiles, error: profileError } = await supabase
        .from('profiles')
        .select('id, email, first_name, last_name')
        .in('id', userIds);

      if (profileError) throw profileError;

      const profileMap = new Map((profiles || []).map(p => [p.id, p]));

      return (roleData || []).map(r => {
        const profile = profileMap.get(r.user_id);
        return {
          user_id: r.user_id,
          email: profile?.email || `user-${r.user_id.slice(0, 8)}`,
          first_name: profile?.first_name || '',
          last_name: profile?.last_name || '',
          role: r.role,
          granted_at: r.granted_at || new Date().toISOString(),
        };
      });
    },
    staleTime: 30_000,
  });

  const updateUserRole = async (userId: string, role: string) => {
    try {
      // Deactivate old role
      await supabase
        .from('user_roles')
        .update({ is_active: false })
        .eq('user_id', userId);

      // Insert new role
      const { error } = await supabase
        .from('user_roles')
        .insert({
          user_id: userId,
          role: role as any,
          granted_by: currentUser?.id,
          is_active: true,
        });

      if (error) throw error;

      // Audit log
      await supabase.from('audit_logs').insert({
        user_id: currentUser?.id,
        action: 'role_updated',
        resource_type: 'user_role',
        resource_id: userId,
        severity: 'high',
        details: {
          target_user_id: userId,
          new_role: role,
          previous_role: users.find(u => u.user_id === userId)?.role,
        },
      });

      toast.success('Role updated successfully');
      queryClient.invalidateQueries({ queryKey: ['role-manager-users'] });
      queryClient.invalidateQueries({ queryKey: ['super-admin-users'] });
      setIsDialogOpen(false);
      setSelectedUser(null);
    } catch (error) {
      console.error('Error updating role:', error);
      toast.error('Failed to update role');
    }
  };

  const getRoleColor = (role: string) =>
    ROLES.find(r => r.value === role)?.color || 'bg-gray-100 text-gray-800';

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'super_admin': return <Crown className="w-4 h-4" />;
      case 'admin': return <Shield className="w-4 h-4" />;
      case 'manager': return <Settings className="w-4 h-4" />;
      default: return <Users className="w-4 h-4" />;
    }
  };

  if (isLoading) {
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
          <h2 className="text-2xl font-bold">Role Management</h2>
          <p className="text-muted-foreground">{users.length} users with active roles</p>
        </div>
        <Button onClick={() => queryClient.invalidateQueries({ queryKey: ['role-manager-users'] })}>
          Refresh
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>System Users</CardTitle>
          <CardDescription>Manage user roles and permissions across the system</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Current Role</TableHead>
                <TableHead>Assigned</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((u) => (
                <TableRow key={u.user_id}>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      {getRoleIcon(u.role)}
                      <div>
                        <span className="font-medium">
                          {u.first_name && u.last_name
                            ? `${u.first_name} ${u.last_name}`
                            : u.email}
                        </span>
                        {u.first_name && (
                          <div className="text-xs text-muted-foreground">{u.email}</div>
                        )}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={getRoleColor(u.role)}>
                      {ROLES.find(r => r.value === u.role)?.label || u.role}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {new Date(u.granted_at).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <Dialog
                      open={isDialogOpen && selectedUser?.user_id === u.user_id}
                      onOpenChange={setIsDialogOpen}
                    >
                      <DialogTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => { setSelectedUser(u); setNewRole(''); }}
                        >
                          <Edit className="w-4 h-4 mr-1" />
                          Edit Role
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Update User Role</DialogTitle>
                          <DialogDescription>
                            Change the role for {u.email}
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div>
                            <Label>Current Role</Label>
                            <Badge className={getRoleColor(u.role)}>
                              {ROLES.find(r => r.value === u.role)?.label || u.role}
                            </Badge>
                          </div>
                          <div>
                            <Label>New Role</Label>
                            <Select value={newRole} onValueChange={setNewRole}>
                              <SelectTrigger>
                                <SelectValue placeholder="Select new role" />
                              </SelectTrigger>
                              <SelectContent>
                                {ROLES.map((role) => (
                                  <SelectItem key={role.value} value={role.value}>
                                    {role.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="flex justify-end space-x-2">
                            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                              Cancel
                            </Button>
                            <Button
                              onClick={() => updateUserRole(u.user_id, newRole)}
                              disabled={!newRole || newRole === u.role}
                            >
                              Update Role
                            </Button>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </TableCell>
                </TableRow>
              ))}
              {users.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                    No users with active roles found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default SimpleRoleManager;
