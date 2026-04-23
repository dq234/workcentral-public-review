
import React from 'react';
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { MoreHorizontal, Crown, Shield, User, Trash2 } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useWorkspace } from '@/hooks/useWorkspace';
import { useUnifiedRoleAccess } from '@/hooks/useUnifiedRoleAccess';

const WorkspaceMembersList: React.FC = () => {
  const { workspaceMembers, updateMemberRole, removeMember } = useWorkspace();
  const { hasRoleOrHigher, currentUserRole } = useUnifiedRoleAccess();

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
        return 'bg-yellow-100 text-yellow-800';
      case 'admin':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const canManageMember = (memberRole: string) => {
    // Only super admins and admins can manage workspace members
    if (!hasRoleOrHigher('admin')) return false;
    
    // Super admins can manage everyone
    if (currentUserRole === 'super_admin') return true;
    
    // Admins can manage non-owner members
    if (currentUserRole === 'admin' && memberRole !== 'owner') return true;
    
    return false;
  };

  if (!workspaceMembers || workspaceMembers.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">No members found</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {workspaceMembers.map((member) => (
        <div key={member.id} className="flex items-center justify-between p-4 border rounded-lg">
          <div className="flex items-center gap-3">
            <Avatar>
              <AvatarFallback>
                {member.profile?.first_name?.[0] || '?'}{member.profile?.last_name?.[0] || ''}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-medium">
                {member.profile?.first_name || 'Unknown'} {member.profile?.last_name || ''}
              </p>
              <p className="text-sm text-gray-600">{member.profile?.email || 'No email'}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Badge className={getRoleColor(member.role)}>
              {getRoleIcon(member.role)}
              <span className="ml-1 capitalize">{member.role}</span>
            </Badge>
            
            {canManageMember(member.role) && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm">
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
                    >
                      <Shield className="h-4 w-4 mr-2" />
                      Make Admin
                    </DropdownMenuItem>
                  )}
                  {member.role !== 'member' && (
                    <DropdownMenuItem
                      onClick={() => updateMemberRole.mutate({
                        memberId: member.id,
                        role: 'member'
                      })}
                    >
                      <User className="h-4 w-4 mr-2" />
                      Make Member
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem
                    onClick={() => removeMember.mutate(member.id)}
                    className="text-red-600"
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
  );
};

export default WorkspaceMembersList;
