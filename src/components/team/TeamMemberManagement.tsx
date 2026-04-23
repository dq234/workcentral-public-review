import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Search, UserPlus, MoreHorizontal, Crown, Shield, User, Trash2, Mail } from 'lucide-react';
import { useWorkspace } from '@/hooks/useWorkspace';
import { useUnifiedRoleAccess } from '@/hooks/useUnifiedRoleAccess';

export const TeamMemberManagement: React.FC = () => {
  const { workspaceMembers, workspaceInvites, inviteMember, updateMemberRole, removeMember, activeWorkspace } = useWorkspace();
  const { hasRoleOrHigher, currentUserRole } = useUnifiedRoleAccess();
  const [newMemberEmail, setNewMemberEmail] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const handleInviteMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMemberEmail.trim() || !activeWorkspace) return;
    
    inviteMember.mutate({
      email: newMemberEmail,
      role: "member",
      workspaceId: activeWorkspace.id
    });
    setNewMemberEmail("");
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'owner':
        return <Crown className="h-4 w-4" />;
      case 'admin':
        return <Shield className="h-4 w-4" />;
      default:
        return <User className="h-4 w-4" />;
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'owner':
        return 'bg-gradient-to-r from-yellow-100 to-yellow-200 text-yellow-800 border-yellow-300';
      case 'admin':
        return 'bg-gradient-to-r from-blue-100 to-blue-200 text-blue-800 border-blue-300';
      default:
        return 'bg-gradient-to-r from-gray-100 to-gray-200 text-gray-800 border-gray-300';
    }
  };

  const canManageMember = (memberRole: string) => {
    if (!hasRoleOrHigher('admin')) return false;
    if (currentUserRole === 'super_admin') return true;
    if (currentUserRole === 'admin' && memberRole !== 'owner') return true;
    return false;
  };

  const filteredMembers = workspaceMembers?.filter(member => {
    if (!searchTerm) return true;
    const fullName = `${member.profile?.first_name || ''} ${member.profile?.last_name || ''}`.toLowerCase();
    const email = member.profile?.email?.toLowerCase() || '';
    return fullName.includes(searchTerm.toLowerCase()) || email.includes(searchTerm.toLowerCase());
  });

  return (
    <div className="space-y-6">
      {/* Header with Invite Form */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <UserPlus className="h-5 w-5" />
                Team Member Management
              </CardTitle>
              <CardDescription>
                Invite new team members and manage their roles and permissions
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleInviteMember} className="flex gap-2">
            <Input
              type="email"
              placeholder="Enter email address to invite"
              value={newMemberEmail}
              onChange={(e) => setNewMemberEmail(e.target.value)}
              className="flex-1"
              required
            />
            <Button 
              type="submit" 
              disabled={inviteMember.isPending || !newMemberEmail.trim() || !hasRoleOrHigher('admin')}
              className="flex items-center gap-2"
            >
              <Mail className="h-4 w-4" />
              {inviteMember.isPending ? 'Sending...' : 'Invite Member'}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Team Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Members</p>
                <p className="text-2xl font-bold">{workspaceMembers?.length || 0}</p>
              </div>
              <User className="h-4 w-4 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Pending Invites</p>
                <p className="text-2xl font-bold">{workspaceInvites?.length || 0}</p>
              </div>
              <Mail className="h-4 w-4 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Admins</p>
                <p className="text-2xl font-bold">
                  {workspaceMembers?.filter(m => ['admin', 'owner'].includes(m.role)).length || 0}
                </p>
              </div>
              <Shield className="h-4 w-4 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Member List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Team Members</CardTitle>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search members..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-64"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {!filteredMembers || filteredMembers.length === 0 ? (
            <div className="text-center py-8">
              <User className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">
                {searchTerm ? 'No members found matching your search' : 'No team members found'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredMembers.map((member) => (
                <div key={member.id} className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-accent/50 transition-colors">
                  <div className="flex items-center gap-4">
                    <Avatar className="h-10 w-10">
                      <AvatarFallback className="bg-primary/10 text-primary font-medium">
                        {member.profile?.first_name?.[0] || '?'}{member.profile?.last_name?.[0] || ''}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">
                        {member.profile?.first_name || 'Unknown'} {member.profile?.last_name || ''}
                      </p>
                      <p className="text-sm text-muted-foreground">{member.profile?.email || 'No email'}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <Badge className={getRoleColor(member.role)}>
                      {getRoleIcon(member.role)}
                      <span className="ml-1 capitalize">{member.role}</span>
                    </Badge>
                    
                    {canManageMember(member.role) && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          {member.role !== 'admin' && (
                            <DropdownMenuItem
                              onClick={() => updateMemberRole.mutate({
                                memberId: member.id,
                                role: 'admin'
                              })}
                              disabled={updateMemberRole.isPending}
                            >
                              <Shield className="h-4 w-4 mr-2" />
                              Promote to Admin
                            </DropdownMenuItem>
                          )}
                          {member.role !== 'member' && member.role !== 'owner' && (
                            <DropdownMenuItem
                              onClick={() => updateMemberRole.mutate({
                                memberId: member.id,
                                role: 'member'
                              })}
                              disabled={updateMemberRole.isPending}
                            >
                              <User className="h-4 w-4 mr-2" />
                              Demote to Member
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem
                            onClick={() => removeMember.mutate(member.id)}
                            className="text-destructive"
                            disabled={removeMember.isPending}
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Remove Member
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pending Invites */}
          {workspaceInvites && workspaceInvites.length > 0 && (
            <div className="mt-8">
              <h4 className="font-medium mb-4 flex items-center gap-2">
                <Mail className="h-4 w-4" />
                Pending Invitations
              </h4>
              <div className="space-y-3">
                {workspaceInvites.map((invite) => (
                  <div key={invite.id} className="flex items-center justify-between p-3 border border-dashed border-border rounded-lg opacity-60">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="bg-muted text-muted-foreground">
                          {invite.email[0].toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{invite.email}</p>
                        <p className="text-sm text-muted-foreground">
                          Invitation sent • Role: {invite.role}
                        </p>
                      </div>
                    </div>
                    <Badge variant="outline" className="text-orange-600 border-orange-300">
                      Pending
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};