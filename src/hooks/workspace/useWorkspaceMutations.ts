
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import type { Workspace } from "@/pages/workspaces/types";

export const useWorkspaceMutations = (userId: string | undefined) => {
  const queryClient = useQueryClient();

  const createWorkspace = useMutation({
    mutationFn: async ({ 
      name, 
      description,
      timezone = "UTC",
    }: { 
      name: string;
      description?: string;
      timezone?: string;
    }) => {
      if (!userId) throw new Error("No user logged in");

      const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");

      // Use the database function for proper workspace creation with membership
      const { data, error } = await supabase
        .rpc('create_workspace_with_membership', {
          workspace_name: name,
          workspace_slug: slug,
          workspace_description: description,
          workspace_timezone: timezone
        });

      if (error) throw error;
      return data?.[0]; // Return the first row from the function result
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workspaces"] });
      queryClient.invalidateQueries({ queryKey: ["active-workspace"] });
      toast.success("Workspace created successfully");
    },
    onError: (error) => {
      toast.error("Failed to create workspace");
      console.error("Error creating workspace:", error);
    },
  });

  const updateWorkspace = useMutation({
    mutationFn: async (workspace: Partial<Workspace> & { id: string }) => {
      const { data, error } = await supabase
        .from("workspaces")
        .update(workspace)
        .eq("id", workspace.id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workspaces"] });
      queryClient.invalidateQueries({ queryKey: ["active-workspace"] });
      toast.success("Workspace updated successfully");
    },
    onError: (error) => {
      toast.error("Failed to update workspace");
      console.error("Error updating workspace:", error);
    },
  });

  const deleteWorkspace = useMutation({
    mutationFn: async (workspaceId: string) => {
      const { error } = await supabase
        .from("workspaces")
        .delete()
        .eq("id", workspaceId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workspaces"] });
      queryClient.invalidateQueries({ queryKey: ["active-workspace"] });
      toast.success("Workspace deleted successfully");
    },
    onError: (error) => {
      toast.error("Failed to delete workspace");
      console.error("Error deleting workspace:", error);
    },
  });

  return {
    createWorkspace,
    updateWorkspace,
    deleteWorkspace,
  };
};
