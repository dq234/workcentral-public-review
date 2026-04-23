
import { useEffect, useState, useRef } from 'react';
import { useAuth } from './useAuth';
import { useWorkspace } from './useWorkspace';
import { useUnifiedRoleAccess } from './useUnifiedRoleAccess';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export const useWorkspaceSetup = () => {
  const { user } = useAuth();
  const { activeWorkspace, workspaces, isLoading } = useWorkspace();
  const { isSuperAdmin, isAdmin } = useUnifiedRoleAccess();
  const [initializationComplete, setInitializationComplete] = useState(false);
  const [hasWorkspaceError, setHasWorkspaceError] = useState(false);
  const setupAttemptedRef = useRef(false);

  useEffect(() => {
    const ensureUserHasWorkspace = async () => {
      if (!user) {
        console.log('No user, skipping workspace setup');
        setInitializationComplete(false);
        setupAttemptedRef.current = false;
        return;
      }

      if (isLoading) {
        console.log('Workspace data still loading');
        return;
      }

      // Prevent multiple concurrent setup attempts
      if (setupAttemptedRef.current) {
        console.log('Workspace setup already in progress or completed');
        return;
      }

      setupAttemptedRef.current = true;

      try {
        // For super admins, bypass workspace setup entirely
        if (isSuperAdmin()) {
          console.log('Super admin detected - bypassing workspace setup');
          setInitializationComplete(true);
          setHasWorkspaceError(false);
          return;
        }

        // For regular admins, they might not need a workspace but still benefit from having one
        if (isAdmin()) {
          console.log('Admin user detected');
          
          // Check if they have any workspace access
          const { data: hasWorkspaceAccess, error: accessError } = await supabase
            .from('workspace_members')
            .select('role')
            .eq('user_id', user.id)
            .limit(1);

          if (accessError) {
            console.warn('Could not check workspace access for admin:', accessError);
          }

          // Allow access regardless of workspace setup for admins
          setInitializationComplete(true);
          setHasWorkspaceError(false);
          return;
        }
      } catch (error) {
        console.error('Error checking admin workspace access:', error);
        // Still allow access for super admins and admins even if there's an error
        if (isSuperAdmin() || isAdmin()) {
          setInitializationComplete(true);
          setHasWorkspaceError(false);
          return;
        }
      }

      if (activeWorkspace) {
        console.log('User has active workspace:', activeWorkspace.name);
        setInitializationComplete(true);
        return;
      }

      console.log('Starting workspace setup for user:', user.email);
      console.log('Available workspaces:', workspaces?.length || 0);

      try {
        // Special handling for super admins
        if (isSuperAdmin()) {
          console.log('Super admin detected, checking for super admin workspace');
          
          // Look for the super admin workspace
          const superAdminWorkspace = workspaces?.find(w => w.name === 'Super Admin Workspace');
          
          if (superAdminWorkspace) {
            console.log('Found super admin workspace, setting as active');
            const { error } = await supabase
              .from('profiles')
              .update({ active_workspace: superAdminWorkspace.id })
              .eq('id', user.id);

            if (error) throw error;

            toast.success('Super admin workspace activated');
            setInitializationComplete(true);
            return;
          }
        }

        // FIX 4: Do NOT auto-create workspaces on login.
        // If user has no workspaces, fail gracefully — require admin action.
        if (!workspaces || workspaces.length === 0) {
          console.log('No workspaces found for user:', user.email, '— workspace must be created by admin via RPC');
          setHasWorkspaceError(true);
          setInitializationComplete(true);
        } else if (!activeWorkspace && workspaces.length > 0) {
          // User has workspaces but no active one, set the first one as active
          const firstWorkspace = workspaces[0];
          
          console.log('Setting first workspace as active:', firstWorkspace.name);
          
          const { error } = await supabase
            .from('profiles')
            .update({ active_workspace: firstWorkspace.id })
            .eq('id', user.id);

          if (error) throw error;

          toast.success('Active workspace set successfully');
          setInitializationComplete(true);
        }
      } catch (error) {
        console.error('Error in workspace setup:', error);
        setHasWorkspaceError(true);
        setInitializationComplete(true); // Allow dashboard to load even with workspace errors
        setupAttemptedRef.current = false; // Reset to allow retry
        toast.error('Workspace setup encountered an issue, but you can still access your dashboard');
      }
    };

    ensureUserHasWorkspace();
  }, [user, activeWorkspace, workspaces, isSuperAdmin, isAdmin, isLoading]);

  return { 
    activeWorkspace, 
    workspaces, 
    initializationComplete,
    hasWorkspaceError,
    isLoading 
  };
};
