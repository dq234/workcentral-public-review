
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

interface AdminUser {
  id: string;
  email: string;
  first_name?: string;
  last_name?: string;
  role: string;
  avatar_url?: string;
  phone_number?: string;
  created_at?: string;
}

export const useAdminCredentials = () => {
  const { user } = useAuth();
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [workspaceOwners, setWorkspaceOwners] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAdminCredentials = async () => {
      if (!user) return;

      try {
        setLoading(true);
        
        // Get users with admin role - join through user_id
        const { data: adminRoles, error: adminError } = await supabase
          .from('user_roles')
          .select('user_id, role')
          .eq('role', 'admin');

        if (adminError) throw adminError;

        // Get workspace owners - join through user_id
        const { data: ownerRoles, error: ownersError } = await supabase
          .from('workspace_members')
          .select('user_id, role')
          .eq('role', 'owner');

        if (ownersError) throw ownersError;

        // Get all unique user IDs
        const adminUserIds = adminRoles?.map(role => role.user_id) || [];
        const ownerUserIds = ownerRoles?.map(role => role.user_id) || [];
        const allUserIds = [...new Set([...adminUserIds, ...ownerUserIds])];

        if (allUserIds.length === 0) {
          setAdmins([]);
          setWorkspaceOwners([]);
          return;
        }

        // Fetch profiles for these users
        const { data: profiles, error: profilesError } = await supabase
          .from('profiles')
          .select('id, email, first_name, last_name, avatar_url, phone_number, created_at')
          .in('id', allUserIds);

        if (profilesError) throw profilesError;

        // Create a map of user profiles
        const profileMap = new Map(profiles?.map(profile => [profile.id, profile]) || []);

        // Format admin users
        const formattedAdmins: AdminUser[] = adminUserIds
          .map(userId => {
            const profile = profileMap.get(userId);
            if (!profile) return null;
            
            return {
              id: profile.id,
              email: profile.email || '',
              first_name: profile.first_name || '',
              last_name: profile.last_name || '',
              role: 'admin',
              avatar_url: profile.avatar_url || '',
              phone_number: profile.phone_number || '',
              created_at: profile.created_at || ''
            };
          })
          .filter(Boolean) as AdminUser[];

        // Format workspace owners
        const formattedOwners: AdminUser[] = ownerUserIds
          .map(userId => {
            const profile = profileMap.get(userId);
            if (!profile) return null;
            
            return {
              id: profile.id,
              email: profile.email || '',
              first_name: profile.first_name || '',
              last_name: profile.last_name || '',
              role: 'owner',
              avatar_url: profile.avatar_url || '',
              phone_number: profile.phone_number || '',
              created_at: profile.created_at || ''
            };
          })
          .filter(Boolean) as AdminUser[];

        setAdmins(formattedAdmins);
        setWorkspaceOwners(formattedOwners);
        
      } catch (err) {
        console.error('Error fetching admin credentials:', err);
        setError('Failed to fetch admin credentials');
      } finally {
        setLoading(false);
      }
    };

    fetchAdminCredentials();
  }, [user]);

  // Get the first available super admin (owner or admin)
  const getSuperAdmin = (): AdminUser | null => {
    if (workspaceOwners.length > 0) {
      return workspaceOwners[0];
    }
    if (admins.length > 0) {
      return admins[0];
    }
    return null;
  };

  // Check if current user is admin or owner
  const isCurrentUserAdmin = (): boolean => {
    if (!user) return false;
    
    const isAdmin = admins.some(admin => admin.id === user.id);
    const isOwner = workspaceOwners.some(owner => owner.id === user.id);
    
    return isAdmin || isOwner;
  };

  return {
    admins,
    workspaceOwners,
    loading,
    error,
    getSuperAdmin,
    isCurrentUserAdmin,
    // Helper to get all admin-level users
    getAllAdminUsers: () => [...workspaceOwners, ...admins]
  };
};
