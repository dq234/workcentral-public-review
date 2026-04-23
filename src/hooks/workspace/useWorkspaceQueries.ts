
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useEffect } from "react";

export const useWorkspaceQueries = (userId: string | undefined) => {
  const activeWorkspace = useQuery({
    queryKey: ["active-workspace", userId],
    queryFn: async () => {
      if (!userId) return null;
      
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("workspace_id, active_workspace")
        .eq("id", userId)
        .single();

      if (profileError) throw profileError;
      
      let workspaceId = profile?.active_workspace || profile?.workspace_id;

      // Fallback: If profile doesn't have workspace_id, get from workspace_members
      if (!workspaceId) {
        const { data: membership, error: membershipError } = await supabase
          .from("workspace_members")
          .select("workspace_id")
          .eq("user_id", userId)
          .order("created_at", { ascending: true })
          .limit(1)
          .single();

        if (!membershipError && membership) {
          workspaceId = membership.workspace_id;
          
          // Update profile with the found workspace_id for future queries
          await supabase
            .from("profiles")
            .update({ 
              workspace_id: workspaceId,
              active_workspace: workspaceId 
            })
            .eq("id", userId);
        }
      }

      if (!workspaceId) return null;

      const { data: workspace, error: workspaceError } = await supabase
        .from("workspaces")
        .select("*")
        .eq("id", workspaceId)
        .single();

      if (workspaceError) throw workspaceError;
      return workspace;
    },
    enabled: !!userId,
  });

  const workspaceMembers = useQuery({
    queryKey: ["workspace-members", activeWorkspace.data?.id],
    queryFn: async () => {
      if (!activeWorkspace.data?.id) return [];
      
      try {
        // Get workspace members
        const { data: members, error: membersError } = await supabase
          .from("workspace_members")
          .select("*")
          .eq("workspace_id", activeWorkspace.data.id);

        if (membersError) {
          console.error("Error fetching workspace members:", membersError);
          return [];
        }

        if (!members || members.length === 0) return [];

        // Get profile data for each member
        const memberIds = members.map(member => member.user_id).filter(Boolean);
        
        if (memberIds.length === 0) {
          return members.map(member => ({
            ...member,
            profile: null
          }));
        }

        const { data: profiles, error: profilesError } = await supabase
          .from("profiles")
          .select("id, first_name, last_name, email, avatar_url")
          .in("id", memberIds);

        if (profilesError) {
          console.error("Error fetching member profiles:", profilesError);
          return members.map(member => ({
            ...member,
            profile: null
          }));
        }

        // Combine member data with profile data
        return members.map(member => ({
          ...member,
          profile: profiles?.find(profile => profile.id === member.user_id) || null
        }));
      } catch (error) {
        console.error("Error in workspaceMembers query:", error);
        return [];
      }
    },
    enabled: !!activeWorkspace.data?.id,
  });

  const workspaces = useQuery({
    queryKey: ["workspaces", userId],
    queryFn: async () => {
      // If no user is authenticated, return empty array
      // Kiosk uses its dedicated get_kiosk_companies() function via useKioskCompanies hook
      if (!userId) {
        return [];
      }
      
      const { data, error } = await supabase
        .from("workspace_members")
        .select(`
          workspace_id,
          role,
          workspaces:workspace_id (
            id,
            name,
            slug,
            description,
            created_at,
            status,
            is_disable,
            created_by,
            updated_at,
            settings
          )
        `)
        .eq("user_id", userId);

      if (error) throw error;
      
      return data?.map(item => ({
        ...item.workspaces,
        role: item.role,
        // Provide default values for missing properties
        description: item.workspaces?.description || null,
        status: item.workspaces?.status || 'active',
        is_disable: item.workspaces?.is_disable || false,
        created_by: item.workspaces?.created_by || '',
        updated_at: item.workspaces?.updated_at || item.workspaces?.created_at || '',
        settings: item.workspaces?.settings || {},
        slug: item.workspaces?.slug || `workspace-${item.workspaces?.id}`
      })) || [];
    },
    enabled: !!userId,
  });

  const workspaceInvites = useQuery({
    queryKey: ["workspace-invites", activeWorkspace.data?.id],
    queryFn: async () => {
      if (!activeWorkspace.data?.id) return [];
      
      const { data, error } = await supabase
        .from("workspace_invites")
        .select("*")
        .eq("workspace_id", activeWorkspace.data.id)
        .eq("status", "pending");

      if (error) throw error;
      return data || [];
    },
    enabled: !!activeWorkspace.data?.id,
  });

  const activityLogs = useQuery({
    queryKey: ["workspace-activity-logs", activeWorkspace.data?.id],
    queryFn: async () => {
      if (!activeWorkspace.data?.id) return [];
      
      const { data, error } = await supabase
        .from("workspace_activity_logs")
        .select("*")
        .eq("workspace_id", activeWorkspace.data.id)
        .order("created_at", { ascending: false })
        .limit(50);

      if (error) throw error;
      return data || [];
    },
    enabled: !!activeWorkspace.data?.id,
  });

  // Set up real-time subscriptions
  useEffect(() => {
    if (!activeWorkspace.data?.id) return;

    const workspaceChannel = supabase
      .channel(`workspace-${activeWorkspace.data.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'workspaces',
          filter: `id=eq.${activeWorkspace.data.id}`
        },
        () => {
          // Invalidate workspace queries when workspace data changes
          activeWorkspace.refetch();
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'workspace_members',
          filter: `workspace_id=eq.${activeWorkspace.data.id}`
        },
        () => {
          // Invalidate member queries when members change
          workspaceMembers.refetch();
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'workspace_invites',
          filter: `workspace_id=eq.${activeWorkspace.data.id}`
        },
        () => {
          // Invalidate invites when they change
          workspaceInvites.refetch();
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'workspace_activity_logs',
          filter: `workspace_id=eq.${activeWorkspace.data.id}`
        },
        () => {
          // Invalidate activity logs when new activities are logged
          activityLogs.refetch();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(workspaceChannel);
    };
  }, [activeWorkspace.data?.id]);

  return {
    activeWorkspace: activeWorkspace.data,
    workspaceMembers: workspaceMembers.data,
    workspaces: workspaces.data,
    workspaceInvites: workspaceInvites.data,
    activityLogs: activityLogs.data,
    isLoading: activeWorkspace.isLoading,
    isLoadingMembers: workspaceMembers.isLoading,
    isLoadingActivityLogs: activityLogs.isLoading,
  };
};
