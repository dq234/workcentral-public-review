import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Users, Plus, Mail, MoreVertical, UserCheck, UserX, Search } from 'lucide-react';
import { useTenantAwareQuery } from '@/hooks/useTenantAwareQuery';
import { useTenant } from '@/contexts/TenantContext';
import { useWorkspaceMemberMutations } from '@/hooks/workspace/useWorkspaceMemberMutations';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface TenantAwareTeamManagementProps {
  className?: string;
}

export const TenantAwareTeamManagement: React.FC<TenantAwareTeamManagementProps> = ({ className }) => {
  const { tenantId, tenantName } = useTenant();
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<string>('member');

  const { inviteMember, updateMemberRole, removeMember } = useWorkspaceMemberMutations(undefined, tenantName || '');

  // Fetch workspace members
  const { data: members, isLoading, refetch } = useTenantAwareQuery({
    queryKey: ['workspace-members'],
    queryFn: async (tenantId: string) => {
      const { data, error } = await supabase
        .from('workspace_members')
        .select('*')
        .eq('workspace_id', tenantId);
      
      if (error) throw error;
      
      // Fetch profiles separately
      if (data && data.length > 0) {
        const userIds = data.map(m => m.user_id);
        const { data: profiles } = await supabase
          .from('profiles')
          .select('id, first_name, last_name, email, avatar_url')
          .in('id', userIds);
        
        // Merge profiles with members
        return data.map(member => ({
          ...member,
          profile: profiles?.find(p => p.id === member.user_id) || null
        }));
      }
      
      return data || [];
    },
  });

  // Fetch pending invites
  const { data: invites } = useTenantAwareQuery({
    queryKey: ['workspace-invites'],
    queryFn: async (tenantId: string) => {
      const { data, error } = await supabase
        .from('workspace_invites')
        .select('*')
        .eq('workspace_id', tenantId)
        .eq('status', 'pending');
      
      if (error) throw error;
      return data || [];
    },
  });

  const handleInviteMember = async () => {
    if (!inviteEmail.trim()) {
      toast.error('Please enter an email address');
      return;
    }

    if (!tenantId) {
      toast.error('No workspace selected');
      return;
    }

    try {
      await inviteMember.mutateAsync({
        email: inviteEmail,
        role: inviteRole as any,
        workspaceId: tenantId,
      });
      setInviteEmail('');
      refetch();
    } catch (error) {
      console.error('Failed to invite member:', error);
    }
  };

  const handleRoleChange = async (memberId: string, newRole: string) => {
    try {
      await updateMemberRole.mutateAsync({
        memberId,
        role: newRole as any,
      });
      refetch();
    } catch (error) {
      console.error('Failed to update role:', error);
    }
  };

  const handleRemoveMember = async (memberId: string) => {
    if (confirm('Are you sure you want to remove this member?')) {
      try {
        await removeMember.mutateAsync(memberId);
        refetch();
      } catch (error) {
        console.error('Failed to remove member:', error);
      }
    }
  };

  // Filter members based on search and filters
  const filteredMembers = members?.filter(member => {
    const profile = (member as any).profile;
    const name = `${profile?.first_name || ''} ${profile?.last_name || ''}`.toLowerCase();
    const email = profile?.email?.toLowerCase() || '';
    
    const matchesSearch = name.includes(searchTerm.toLowerCase()) || 
                         email.includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'all' || member.role === roleFilter;
    const matchesStatus = statusFilter === 'all' || 
                         (statusFilter === 'active' && member.created_at) ||
                         (statusFilter === 'pending' && !member.created_at);

    return matchesSearch && matchesRole && matchesStatus;
  }) || [];

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'owner':
        return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300';
      case 'admin':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-300';
      case 'manager':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300';
      case 'member':
        return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300';
    }
  };

  const getStatusIcon = (member: any) => {
    return member.created_at ? (
      <UserCheck className="h-4 w-4 text-green-600" />
    ) : (
      <Mail className="h-4 w-4 text-yellow-600" />
    );
  };

  if (isLoading) {
    return (
      <Card className={className}>
        <CardContent className="flex items-center justify-center h-64">
          <div className="text-center">Loading team members...</div>
        </CardContent>
      </Card>
    );
  }

  const activeMembers = filteredMembers.filter(m => m.created_at);
  const pendingCount = (invites?.length || 0) + filteredMembers.filter(m => !m.created_at).length;

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          Team Management
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Team Stats */}
        <div className="grid grid-cols-3 gap-4 p-4 bg-muted/50 rounded-lg">
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">{filteredMembers.length}</div>
            <p className="text-xs text-muted-foreground">Total Members</p>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{activeMembers.length}</div>
            <p className="text-xs text-muted-foreground">Active</p>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-600">{pendingCount}</div>
            <p className="text-xs text-muted-foreground">Pending</p>
          </div>
        </div>

        {/* Invite New Member */}
        <div className="p-4 border rounded-lg space-y-3">
          <h4 className="font-medium">Invite New Member</h4>
          <div className="flex gap-2">
            <Input
              placeholder="Email address"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              className="flex-1"
            />
            <Select value={inviteRole} onValueChange={setInviteRole}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="member">Member</SelectItem>
                <SelectItem value="manager">Manager</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={handleInviteMember} disabled={inviteMember.isPending}>
              <Plus className="h-4 w-4 mr-1" />
              Invite
            </Button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex gap-2 flex-wrap">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search members..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={roleFilter} onValueChange={setRoleFilter}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Role" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Roles</SelectItem>
              <SelectItem value="owner">Owner</SelectItem>
              <SelectItem value="admin">Admin</SelectItem>
              <SelectItem value="manager">Manager</SelectItem>
              <SelectItem value="member">Member</SelectItem>
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Team Members List */}
        <div className="space-y-2">
          {filteredMembers.map((member) => {
            const profile = (member as any).profile;
            const displayName = profile ? `${profile.first_name || ''} ${profile.last_name || ''}`.trim() : 'Unknown User';
            
            return (
              <div key={member.id} className="flex items-center justify-between p-3 border rounded-lg hover:shadow-sm transition-shadow">
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={profile?.avatar_url || undefined} alt={displayName} />
                    <AvatarFallback>
                      {displayName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium">{displayName}</h4>
                      {getStatusIcon(member)}
                    </div>
                    <p className="text-sm text-muted-foreground">{profile?.email}</p>
                    <p className="text-xs text-muted-foreground">
                      {member.created_at ? `Joined ${new Date(member.created_at).toLocaleDateString()}` : 'Invitation pending'}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <Select value={member.role} onValueChange={(value) => handleRoleChange(member.id, value)}>
                    <SelectTrigger className="w-24">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="member">Member</SelectItem>
                      <SelectItem value="manager">Manager</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                  <Badge className={`text-xs ${getRoleColor(member.role)}`}>
                    {member.role}
                  </Badge>
                  {member.role !== 'owner' && (
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => handleRemoveMember(member.id)}
                      disabled={removeMember.isPending}
                    >
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {filteredMembers.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            No team members found matching your criteria.
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default TenantAwareTeamManagement;