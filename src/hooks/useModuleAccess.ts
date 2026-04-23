import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

interface ModuleAccess {
  module_key: string;
  module_name: string;
  category: string;
  allowed_actions: {
    read: boolean;
    write: boolean;
    approve: boolean;
    admin: boolean;
  };
  access_source: 'super_admin' | 'executive' | 'department' | 'override';
}

export const useModuleAccess = () => {
  const { user } = useAuth();
  const [accessibleModules, setAccessibleModules] = useState<ModuleAccess[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchModuleAccess = useCallback(async () => {
    if (!user) {
      setAccessibleModules([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const { data, error: rpcError } = await supabase.rpc('get_user_accessible_modules', {
        p_user_id: user.id
      });

      if (rpcError) {
        console.error('Error fetching module access:', rpcError);
        setError(rpcError.message);
        setAccessibleModules([]);
      } else {
        const modules = (data || []).map((item: any) => ({
          module_key: item.module_key,
          module_name: item.module_name,
          category: item.category,
          allowed_actions: item.allowed_actions || { read: false, write: false, approve: false, admin: false },
          access_source: item.access_source
        }));
        setAccessibleModules(modules);
        setError(null);
      }
    } catch (err) {
      console.error('Error in fetchModuleAccess:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
      setAccessibleModules([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchModuleAccess();
  }, [fetchModuleAccess]);

  const hasModuleAccess = useCallback(async (
    moduleKey: string, 
    action: 'read' | 'write' | 'approve' | 'admin' = 'read'
  ): Promise<boolean> => {
    if (!user) return false;

    try {
      const { data, error } = await supabase.rpc('has_module_access', {
        p_user_id: user.id,
        p_module_key: moduleKey,
        p_action: action
      });

      if (error) {
        console.error('Error checking module access:', error);
        return false;
      }

      return data || false;
    } catch (err) {
      console.error('Error in hasModuleAccess:', err);
      return false;
    }
  }, [user]);

  const canAccessModule = useCallback((moduleKey: string, action: 'read' | 'write' | 'approve' | 'admin' = 'read'): boolean => {
    // Synchronous check using cached data
    const module = accessibleModules.find(m => m.module_key === moduleKey);
    if (!module) return false;
    return module.allowed_actions[action] || false;
  }, [accessibleModules]);

  const canAccessCategory = useCallback((category: string): boolean => {
    return accessibleModules.some(m => m.category === category);
  }, [accessibleModules]);

  const isFullAccess = useCallback((): boolean => {
    return accessibleModules.some(m => 
      m.access_source === 'super_admin' || m.access_source === 'executive'
    );
  }, [accessibleModules]);

  return {
    accessibleModules,
    loading,
    error,
    hasModuleAccess,
    canAccessModule,
    canAccessCategory,
    isFullAccess,
    refresh: fetchModuleAccess
  };
};
