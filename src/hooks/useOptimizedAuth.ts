
import { useAuth } from './useAuth';
import { useWorkspace } from './useWorkspace';
import { useMemo } from 'react';

export const useOptimizedAuth = () => {
  const { user, loading: authLoading } = useAuth();
  const { activeWorkspace, isLoading: workspaceLoading } = useWorkspace();

  const isFullyLoaded = useMemo(() => {
    return !authLoading && !workspaceLoading;
  }, [authLoading, workspaceLoading]);

  const isAuthenticated = useMemo(() => {
    return !!user;
  }, [user]);

  const hasActiveWorkspace = useMemo(() => {
    return !!activeWorkspace;
  }, [activeWorkspace]);

  const isSetupComplete = useMemo(() => {
    if (!activeWorkspace?.settings) return false;
    
    // Handle settings as Json type from Supabase
    if (typeof activeWorkspace.settings === 'string') {
      try {
        const settings = JSON.parse(activeWorkspace.settings);
        return settings?.setup_completed || false;
      } catch {
        return false;
      }
    }
    
    if (typeof activeWorkspace.settings === 'object' && activeWorkspace.settings !== null) {
      return (activeWorkspace.settings as any)?.setup_completed || false;
    }
    
    return false;
  }, [activeWorkspace?.settings]);

  return {
    user,
    activeWorkspace,
    isFullyLoaded,
    isAuthenticated,
    hasActiveWorkspace,
    isSetupComplete,
    authLoading,
    workspaceLoading
  };
};
