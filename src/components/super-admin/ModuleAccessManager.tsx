/**
 * ModuleAccessManager — Super Admin surface for granting/revoking
 * module access per organization or user.
 * 
 * Reads from: staff_profiles, user_roles, workspace_memberships
 * Writes to: user_roles, audit_logs
 */

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Shield, Search, Users } from 'lucide-react';
import { toast } from 'sonner';

interface RoleAssignment {
  id: string;
  user_id: string;
  role: string;
  is_active: boolean;
  created_at: string;
  profiles?: { email?: string; first_name?: string; last_name?: string };
}

export const ModuleAccessManager: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');

  const { data: assignments = [], isLoading } = useQuery({
    queryKey: ['super-admin-role-assignments', roleFilter],
    queryFn: async () => {
      let query = supabase
        .from('user_roles')
        .select('id, user_id, role, is_active')
        .order('role', { ascending: true })
        .limit(100);

      if (roleFilter !== 'all') {
        query = query.eq('role', roleFilter as any);
      }

      const { data, error } = await query;
      if (error) throw error;
      return (data || []) as unknown as RoleAssignment[];
    },
  });

  const toggleMutation = useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      const { error } = await supabase
        .from('user_roles')
        .update({ is_active: isActive })
        .eq('id', id);
      if (error) throw error;

      // Audit log
      await supabase.from('audit_logs').insert({
        user_id: user?.id,
        action: isActive ? 'role_activated' : 'role_deactivated',
        resource_type: 'user_role',
        resource_id: id,
        severity: 'high',
        details: { toggled_to: isActive },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['super-admin-role-assignments'] });
      toast.success('Role assignment updated');
    },
    onError: () => toast.error('Failed to update role assignment'),
  });

  const filtered = assignments.filter(a =>
    !searchTerm || a.user_id.includes(searchTerm) || a.role.includes(searchTerm)
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-5 w-5" />
          Module Access Manager
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by user ID or role..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={roleFilter} onValueChange={setRoleFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter role" />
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
        </div>

        {isLoading ? (
          <p className="text-muted-foreground text-sm">Loading role assignments...</p>
        ) : filtered.length === 0 ? (
          <div className="text-center py-8">
            <Users className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
            <p className="text-muted-foreground text-sm">No role assignments found</p>
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map((assignment) => (
              <div key={assignment.id} className="flex items-center justify-between p-3 rounded-lg border bg-card">
                <div className="flex items-center gap-3">
                  <Badge variant={assignment.is_active ? 'default' : 'secondary'}>
                    {assignment.role}
                  </Badge>
                  <span className="text-sm font-mono text-muted-foreground">
                    {assignment.user_id.slice(0, 8)}...
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">
                    {assignment.is_active ? 'Active' : 'Inactive'}
                  </span>
                  <Switch
                    checked={assignment.is_active}
                    onCheckedChange={(checked) =>
                      toggleMutation.mutate({ id: assignment.id, isActive: checked })
                    }
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ModuleAccessManager;
