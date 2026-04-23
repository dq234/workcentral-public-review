
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { useUnifiedRoleAccess } from "@/hooks/useUnifiedRoleAccess";

type AppRole = 'super_admin' | 'admin' | 'manager' | 'member' | 'trial';

type UserProfile = {
  id: string;
  email: string | null;
  first_name: string | null;
  last_name: string | null;
  department: string | null;
  position: string | null;
  avatar_url: string | null;
  phone_number: string | null;
  company_id: string | null;
  company_role: string | null;
  created_at: string | null;
  updated_at: string | null;
  user_roles: Array<{
    role: AppRole;
    is_active: boolean;
  }>;
}

export const UsersList = () => {
  const { user: currentUser } = useAuth();
  const { isSuperAdmin, currentUserRole } = useUnifiedRoleAccess();
  const queryClient = useQueryClient();

  const { data: users, isLoading } = useQuery({
    queryKey: ["users"],
    queryFn: async () => {
      const { data: profiles, error: profilesError } = await supabase
        .from("profiles")
        .select('*');

      if (profilesError) throw profilesError;

      // Get user roles separately to avoid the query error
      const profilesWithRoles = await Promise.all(
        (profiles || []).map(async (profile) => {
          const { data: roles } = await supabase
            .from("user_roles")
            .select('role, is_active')
            .eq('user_id', profile.id)
            .eq('is_active', true);

          return {
            ...profile,
            user_roles: roles || []
          };
        })
      );

      return profilesWithRoles as UserProfile[];
    },
  });

  const updateUserRoleMutation = useMutation({
    mutationFn: async ({ userId, newRole }: { userId: string; newRole: AppRole }) => {
      // First, deactivate existing roles
      await supabase
        .from('user_roles')
        .update({ is_active: false })
        .eq('user_id', userId);

      // Then insert or update the new role
      const { error } = await supabase
        .from('user_roles')
        .upsert({
          user_id: userId,
          role: newRole,
          is_active: true,
          granted_by: currentUser?.id,
          granted_at: new Date().toISOString()
        });

      if (error) throw error;
    },
    onSuccess: () => {
      toast.success('User role updated successfully');
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
    onError: (error) => {
      toast.error('Failed to update user role');
      console.error('Error updating user role:', error);
    }
  });

  const canManageUser = (userRole: AppRole): boolean => {
    if (!isSuperAdmin()) return false;
    
    // Super admins can manage everyone except other super admins
    if (userRole === 'super_admin' && currentUserRole !== 'super_admin') {
      return false;
    }
    
    return true;
  };

  const getUserRole = (userRoles: UserProfile['user_roles']): AppRole => {
    const activeRole = userRoles.find(ur => ur.is_active);
    return activeRole?.role || 'trial';
  };

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">User Management</h1>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Department</TableHead>
            <TableHead>Position</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users?.map((user) => {
            const userRole = getUserRole(user.user_roles);
            const canEdit = canManageUser(userRole) && currentUser?.id !== user.id;
            
            return (
              <TableRow key={user.id}>
                <TableCell>
                  {user.first_name} {user.last_name}
                </TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>
                  {canEdit ? (
                    <Select
                      defaultValue={userRole}
                      onValueChange={(value: AppRole) => 
                        updateUserRoleMutation.mutate({ userId: user.id, newRole: value })
                      }
                    >
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="trial">Trial</SelectItem>
                        <SelectItem value="member">Member</SelectItem>
                        <SelectItem value="manager">Manager</SelectItem>
                        <SelectItem value="admin">Admin</SelectItem>
                        {isSuperAdmin() && (
                          <SelectItem value="super_admin">Super Admin</SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                  ) : (
                    <Badge variant={userRole === 'super_admin' ? 'destructive' : 'default'}>
                      {userRole.replace('_', ' ')}
                    </Badge>
                  )}
                </TableCell>
                <TableCell>{user.department || '-'}</TableCell>
                <TableCell>{user.position || '-'}</TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
};
