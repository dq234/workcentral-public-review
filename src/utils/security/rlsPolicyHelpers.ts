
import { supabase } from '@/integrations/supabase/client';

/**
 * Consolidated RLS policy helper functions for cleaner maintenance
 */

export const checkUserOwnership = (userId: string | null, resourceUserId: string): boolean => {
  return userId === resourceUserId;
};

export const checkAdminRole = async (userId: string | null): Promise<boolean> => {
  if (!userId) return false;
  
  try {
    const { data } = await supabase.rpc('user_has_role_or_higher_safe', { 
      required_role: 'admin' 
    });
    return data === true;
  } catch (error) {
    console.error('Error checking admin role:', error);
    return false;
  }
};

export const checkWorkspaceAccess = async (userId: string | null, workspaceId: string): Promise<boolean> => {
  if (!userId) return false;
  
  try {
    const { data } = await supabase.rpc('user_has_workspace_access_safe', { 
      p_workspace_id: workspaceId,
      p_user_id: userId 
    });
    return data === true;
  } catch (error) {
    console.error('Error checking workspace access:', error);
    return false;
  }
};

export const checkResourcePermission = async (
  userId: string | null,
  resourceType: 'read' | 'write' | 'delete',
  resourceId?: string
): Promise<boolean> => {
  if (!userId) return false;
  
  // Implement resource-specific permission logic
  switch (resourceType) {
    case 'read':
      return true; // Basic read access for authenticated users
    case 'write':
    case 'delete':
      // Check if user is admin or resource owner
      return await checkAdminRole(userId);
    default:
      return false;
  }
};
