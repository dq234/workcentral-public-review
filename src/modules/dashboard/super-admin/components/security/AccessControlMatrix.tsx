import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Lock, Users, Settings, Shield, Check, X, Eye } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';

interface UserRole {
  id: string;
  user_id: string;
  role: string;
  is_active: boolean;
  granted_at: string;
  profiles?: {
    email: string;
    first_name: string;
    last_name: string;
  };
}

interface Permission {
  resource: string;
  actions: string[];
  description: string;
}

const AccessControlMatrix: React.FC = () => {
  const [selectedRole, setSelectedRole] = useState<string>('all');

  // Role-based permissions matrix
  const permissionsMatrix: Record<string, Permission[]> = {
    super_admin: [
      { resource: 'System', actions: ['read', 'write', 'delete', 'manage'], description: 'Full system access' },
      { resource: 'Users', actions: ['read', 'write', 'delete', 'manage'], description: 'Complete user management' },
      { resource: 'Security', actions: ['read', 'write', 'delete', 'manage'], description: 'Security configuration' },
      { resource: 'Audit Logs', actions: ['read', 'export'], description: 'View and export audit trails' },
      { resource: 'Database', actions: ['read', 'write', 'backup'], description: 'Database administration' },
    ],
    admin: [
      { resource: 'Users', actions: ['read', 'write'], description: 'User management (limited)' },
      { resource: 'Content', actions: ['read', 'write', 'delete'], description: 'Content management' },
      { resource: 'Reports', actions: ['read', 'export'], description: 'Generate and export reports' },
      { resource: 'Settings', actions: ['read', 'write'], description: 'Application settings' },
    ],
    manager: [
      { resource: 'Team', actions: ['read', 'write'], description: 'Team member management' },
      { resource: 'Reports', actions: ['read'], description: 'View team reports' },
      { resource: 'Content', actions: ['read', 'write'], description: 'Content creation and editing' },
    ],
    member: [
      { resource: 'Profile', actions: ['read', 'write'], description: 'Own profile management' },
      { resource: 'Content', actions: ['read', 'write'], description: 'Basic content access' },
      { resource: 'Services', actions: ['read', 'use'], description: 'Access platform services' },
    ],
    trial: [
      { resource: 'Profile', actions: ['read', 'write'], description: 'Limited profile access' },
      { resource: 'Services', actions: ['read'], description: 'Read-only service access' },
    ],
  };

  const { data: userRoles = [], isLoading: rolesLoading } = useQuery({
    queryKey: ['user-roles'],
    queryFn: async (): Promise<UserRole[]> => {
      const { data, error } = await supabase
        .from('user_roles')
        .select(`
          id,
          user_id,
          role,
          is_active,
          granted_at
        `)
        .eq('is_active', true)
        .order('granted_at', { ascending: false })
        .limit(50);

      if (error) throw error;
      
      // Get profiles separately to avoid complex join issues
      const userIds = data?.map(ur => ur.user_id) || [];
      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, email, first_name, last_name')
        .in('id', userIds);

      // Combine the data
      return (data || []).map(userRole => ({
        ...userRole,
        profiles: profiles?.find(p => p.id === userRole.user_id) || {
          email: 'Unknown',
          first_name: 'Unknown',
          last_name: 'User'
        }
      }));
    },
    refetchInterval: 60000,
  });

  const filteredUsers = userRoles.filter(userRole => 
    selectedRole === 'all' || userRole.role === selectedRole
  );

  const roleStats = userRoles.reduce((acc, userRole) => {
    acc[userRole.role] = (acc[userRole.role] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'super_admin': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'admin': return 'bg-red-100 text-red-800 border-red-200';
      case 'manager': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'member': return 'bg-green-100 text-green-800 border-green-200';
      case 'trial': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'read': return <Eye className="h-3 w-3" />;
      case 'write': return <Settings className="h-3 w-3" />;
      case 'delete': return <X className="h-3 w-3" />;
      case 'manage': return <Shield className="h-3 w-3" />;
      default: return <Check className="h-3 w-3" />;
    }
  };

  if (rolesLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lock className="h-5 w-5" />
            Access Control Matrix
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <LoadingSpinner />
            <span className="ml-2">Loading access control data...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Role Distribution Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Role Distribution
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            {Object.entries(roleStats).map(([role, count]) => (
              <div key={role} className="text-center p-3 rounded-lg border">
                <div className="text-2xl font-bold">{count}</div>
                <Badge className={`text-xs mt-1 ${getRoleColor(role)}`}>
                  {role.replace('_', ' ')}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Permissions Matrix */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lock className="h-5 w-5" />
            Permissions Matrix
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6">
            {Object.entries(permissionsMatrix).map(([role, permissions]) => (
              <div key={role} className="border rounded-lg p-4">
                <div className="flex items-center gap-2 mb-4">
                  <Badge className={`${getRoleColor(role)}`}>
                    {role.replace('_', ' ').toUpperCase()}
                  </Badge>
                  <span className="text-sm text-muted-foreground">
                    ({roleStats[role] || 0} users)
                  </span>
                </div>
                
                <div className="space-y-3">
                  {permissions.map((permission, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                      <div>
                        <div className="font-medium text-sm">{permission.resource}</div>
                        <div className="text-xs text-muted-foreground">{permission.description}</div>
                      </div>
                      <div className="flex gap-1">
                        {permission.actions.map((action) => (
                          <Badge key={action} variant="outline" className="flex items-center gap-1 text-xs">
                            {getActionIcon(action)}
                            {action}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Active Users by Role */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Active Users by Role
            </div>
            <Select value={selectedRole} onValueChange={setSelectedRole}>
              <SelectTrigger className="w-[140px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Roles</SelectItem>
                <SelectItem value="super_admin">Super Admin</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
                <SelectItem value="manager">Manager</SelectItem>
                <SelectItem value="member">Member</SelectItem>
                <SelectItem value="trial">Trial</SelectItem>
              </SelectContent>
            </Select>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {filteredUsers.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No users found for the selected role</p>
              </div>
            ) : (
              filteredUsers.map((userRole) => (
                <div key={userRole.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div>
                      <div className="font-medium text-sm">
                        {userRole.profiles?.first_name} {userRole.profiles?.last_name}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {userRole.profiles?.email}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={`text-xs ${getRoleColor(userRole.role)}`}>
                      {userRole.role.replace('_', ' ')}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      Since {new Date(userRole.granted_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AccessControlMatrix;