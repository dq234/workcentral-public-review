import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface CustomerWorkspace {
  workspace_id: string;
  workspace_name: string;
  workspace_slug: string;
  customer_id: string;
  business_name: string;
  contact_person: string;
  customer_email: string;
  created_at: string;
  is_customer_workspace: boolean;
}

export interface WorkspaceStats {
  total_workspaces: number;
  customer_workspaces: number;
  internal_workspaces: number;
  active_workspaces: number;
  inactive_workspaces: number;
  workspaces_with_customers: number;
  customers_without_workspace: number;
}

export const useCustomerWorkspaces = () => {
  const queryClient = useQueryClient();

  const customerWorkspaces = useQuery({
    queryKey: ["customer-workspaces"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("get_customer_workspaces", {
        p_limit: 100,
        p_offset: 0,
      });

      if (error) throw error;
      return data as CustomerWorkspace[];
    },
  });

  const workspaceStats = useQuery({
    queryKey: ["workspace-statistics"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("get_workspace_statistics");

      if (error) throw error;
      return data ? (data as unknown as WorkspaceStats) : null;
    },
  });

  const migrateCustomerWorkspaces = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.rpc("migrate_customers_to_individual_workspaces");

      if (error) throw error;
      return data;
    },
    onSuccess: (data: any) => {
      const migration_summary = data?.migration_summary;
      if (migration_summary) {
        toast.success(
          `Migration completed! ${migration_summary.successful}/${migration_summary.total_processed} customers migrated successfully`
        );
        
        if (migration_summary.failed > 0) {
          toast.warning(`${migration_summary.failed} customers failed to migrate. Check logs for details.`);
        }
      } else {
        toast.success("Migration completed successfully!");
      }

      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: ["customer-workspaces"] });
      queryClient.invalidateQueries({ queryKey: ["workspace-statistics"] });
      queryClient.invalidateQueries({ queryKey: ["workspaces"] });
    },
    onError: (error) => {
      console.error("Migration error:", error);
      toast.error("Failed to migrate customer workspaces");
    },
  });

  const searchCustomerWorkspaces = async (search: string, limit = 50, offset = 0) => {
    const { data, error } = await supabase.rpc("get_customer_workspaces", {
      p_search: search,
      p_limit: limit,
      p_offset: offset,
    });

    if (error) throw error;
    return data as CustomerWorkspace[];
  };

  return {
    customerWorkspaces: customerWorkspaces.data || [],
    workspaceStats: workspaceStats.data,
    isLoading: customerWorkspaces.isLoading || workspaceStats.isLoading,
    error: customerWorkspaces.error || workspaceStats.error,
    migrateCustomerWorkspaces,
    searchCustomerWorkspaces,
    refetch: () => {
      customerWorkspaces.refetch();
      workspaceStats.refetch();
    },
  };
};