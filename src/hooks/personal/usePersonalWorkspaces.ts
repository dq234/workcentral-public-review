import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

export interface PersonalWorkspace {
  id: string;
  name: string;
  slug: string;
  description?: string;
  created_at: string;
  updated_at: string;
  role: 'owner' | 'admin' | 'member';
  member_count: number;
  last_activity?: string;
  is_active: boolean;
}

export const usePersonalWorkspaces = () => {
  const { user } = useAuth();
  const [workspaces, setWorkspaces] = useState<PersonalWorkspace[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchWorkspaces = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      setError(null);
      const { data, error } = await supabase
        .from('workspace_members')
        .select(`
          role,
          workspaces!inner (
            id,
            name,
            slug,
            description,
            created_at,
            updated_at
          )
        `)
        .eq('user_id', user.id);

      if (error) throw error;

      // Get member counts for each workspace
      const workspaceIds = data?.map(item => item.workspaces.id) || [];
      const { data: memberCounts } = await supabase
        .from('workspace_members')
        .select('workspace_id')
        .in('workspace_id', workspaceIds);

      const memberCountMap = memberCounts?.reduce((acc, member) => {
        acc[member.workspace_id] = (acc[member.workspace_id] || 0) + 1;
        return acc;
      }, {} as Record<string, number>) || {};

      const workspaceData: PersonalWorkspace[] = (data || []).map(item => ({
        id: item.workspaces.id,
        name: item.workspaces.name,
        slug: item.workspaces.slug,
        description: item.workspaces.description,
        created_at: item.workspaces.created_at,
        updated_at: item.workspaces.updated_at,
        role: item.role as 'owner' | 'admin' | 'member',
        member_count: memberCountMap[item.workspaces.id] || 0,
        is_active: true
      }));

      setWorkspaces(workspaceData);
    } catch (err) {
      console.error('Error fetching personal workspaces:', err);
      setError('Failed to load workspaces');
    } finally {
      setLoading(false);
    }
  };

  // Set up real-time subscription
  useEffect(() => {
    if (!user) return;

    fetchWorkspaces();

    const channel = supabase
      .channel('personal-workspaces-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'workspace_members',
          filter: `user_id=eq.${user.id}`
        },
        () => {
          fetchWorkspaces();
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'workspaces'
        },
        () => {
          fetchWorkspaces();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  return {
    workspaces,
    loading,
    error,
    refetch: fetchWorkspaces
  };
};