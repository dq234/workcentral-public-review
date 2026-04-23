import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Shield, Users, UserCheck, Crown } from 'lucide-react';
import { useTenantAwareQuery } from '@/hooks/useTenantAwareQuery';
import { supabase } from '@/integrations/supabase/client';

interface UserRolesProps {
  className?: string;
}

interface RoleSummary {
  role: string;
  count: number;
  color: string;
  icon: React.ReactNode;
}

export const UserRoles: React.FC<UserRolesProps> = ({ className }) => {
  const { data: members, isLoading } = useTenantAwareQuery({
    queryKey: ['admin-user-roles'],
    queryFn: async (tenantId: string) => {
      const { data, error } = await supabase
        .from('workspace_members')
        .select('id, role, user_id, created_at')
        .eq('workspace_id', tenantId);

      if (error) throw error;

      // Fetch profiles for display
      if (data && data.length > 0) {
        const userIds = data.map(m => m.user_id);
        const { data: profiles } = await supabase
          .from('profiles')
          .select('id, first_name, last_name, email')
          .in('id', userIds);

        return data.map(member => ({
          ...member,
          profile: profiles?.find(p => p.id === member.user_id) || null,
        }));
      }

      return data || [];
    },
  });

  const getRoleConfig = (role: string) => {
    switch (role) {
      case 'owner':
        return { label: 'Owner', color: 'bg-destructive/10 text-destructive border-destructive/20', icon: <Crown className="h-4 w-4" /> };
      case 'admin':
        return { label: 'Administrator', color: 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-300 border-orange-200', icon: <Shield className="h-4 w-4" /> };
      case 'manager':
        return { label: 'Manager', color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300 border-blue-200', icon: <UserCheck className="h-4 w-4" /> };
      case 'member':
      default:
        return { label: 'Member', color: 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300 border-green-200', icon: <Users className="h-4 w-4" /> };
    }
  };

  // Aggregate role counts
  const roleSummary: RoleSummary[] = React.useMemo(() => {
    if (!members) return [];
    const counts: Record<string, number> = {};
    members.forEach((m: any) => {
      counts[m.role] = (counts[m.role] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([role, count]) => {
        const config = getRoleConfig(role);
        return { role: config.label, count, color: config.color, icon: config.icon };
      })
      .sort((a, b) => b.count - a.count);
  }, [members]);

  if (isLoading) {
    return (
      <Card className={className}>
        <CardContent className="flex items-center justify-center h-48">
          <div className="text-sm text-muted-foreground">Loading roles...</div>
        </CardContent>
      </Card>
    );
  }

  const totalMembers = members?.length || 0;

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-5 w-5" />
          User Roles & Permissions
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Role Distribution */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 p-4 bg-muted/50 rounded-lg">
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">{totalMembers}</div>
            <p className="text-xs text-muted-foreground">Total Members</p>
          </div>
          {roleSummary.slice(0, 3).map((role) => (
            <div key={role.role} className="text-center">
              <div className="text-2xl font-bold">{role.count}</div>
              <p className="text-xs text-muted-foreground">{role.role}s</p>
            </div>
          ))}
        </div>

        {/* Role Breakdown */}
        <div className="space-y-3">
          {roleSummary.map((role) => (
            <div key={role.role} className="flex items-center justify-between p-3 border rounded-lg">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-muted rounded-lg">{role.icon}</div>
                <div>
                  <h4 className="font-medium">{role.role}</h4>
                  <p className="text-xs text-muted-foreground">
                    {role.count} user{role.count !== 1 ? 's' : ''}
                  </p>
                </div>
              </div>
              <Badge className={`${role.color} border`}>{role.count}</Badge>
            </div>
          ))}
        </div>

        {/* Member List Preview */}
        {members && members.length > 0 && (
          <div className="mt-6">
            <h4 className="text-sm font-medium text-muted-foreground mb-3">Recent Members</h4>
            <div className="space-y-2">
              {(members as any[]).slice(0, 5).map((member) => {
                const config = getRoleConfig(member.role);
                const name = member.profile
                  ? `${member.profile.first_name || ''} ${member.profile.last_name || ''}`.trim() || member.profile.email
                  : 'Unknown';
                return (
                  <div key={member.id} className="flex items-center justify-between py-2 text-sm">
                    <span className="truncate">{name}</span>
                    <Badge variant="outline" className="text-xs">
                      {config.label}
                    </Badge>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {totalMembers === 0 && (
          <div className="text-center py-8 text-muted-foreground text-sm">
            No team members found.
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default UserRoles;
