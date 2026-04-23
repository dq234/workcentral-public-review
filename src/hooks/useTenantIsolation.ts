
import { useCallback } from 'react';
import { useWorkspace } from './useWorkspace';
import { supabase } from '@/integrations/supabase/client';

export const useTenantIsolation = () => {
  const { activeWorkspace } = useWorkspace();

  const getWorkspaceQuery = useCallback((tableName: string) => {
    if (!activeWorkspace?.id) {
      throw new Error('No active workspace');
    }

    // Create a generic query builder for any table
    const queryBuilder = supabase
      .from(tableName as any)
      .select('*')
      .eq('workspace_id', activeWorkspace.id);

    return queryBuilder;
  }, [activeWorkspace?.id]);

  const insertWithWorkspace = useCallback((tableName: string, data: any) => {
    if (!activeWorkspace?.id) {
      throw new Error('No active workspace');
    }

    return supabase
      .from(tableName as any)
      .insert({
        ...data,
        workspace_id: activeWorkspace.id,
      });
  }, [activeWorkspace?.id]);

  const updateWithWorkspace = useCallback((tableName: string, id: string, data: any) => {
    if (!activeWorkspace?.id) {
      throw new Error('No active workspace');
    }

    return supabase
      .from(tableName as any)
      .update(data)
      .eq('id', id)
      .eq('workspace_id', activeWorkspace.id);
  }, [activeWorkspace?.id]);

  const deleteWithWorkspace = useCallback((tableName: string, id: string) => {
    if (!activeWorkspace?.id) {
      throw new Error('No active workspace');
    }

    return supabase
      .from(tableName as any)
      .delete()
      .eq('id', id)
      .eq('workspace_id', activeWorkspace.id);
  }, [activeWorkspace?.id]);

  return {
    activeWorkspaceId: activeWorkspace?.id,
    getWorkspaceQuery,
    insertWithWorkspace,
    updateWithWorkspace,
    deleteWithWorkspace,
  };
};
