
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import { toast } from "sonner";
import { useWorkspaceQueries } from "./workspace/useWorkspaceQueries";
import { useWorkspaceMutations } from "./workspace/useWorkspaceMutations";
import { useWorkspaceMemberMutations } from "./workspace/useWorkspaceMemberMutations";

export const useWorkspace = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const queries = useWorkspaceQueries(user?.id);
  const mutations = useWorkspaceMutations(user?.id);
  const memberMutations = useWorkspaceMemberMutations(user?.id, queries.activeWorkspace?.name);

  const switchWorkspace = useMutation({
    mutationFn: async (workspaceId: string) => {
      if (!user) throw new Error("No user logged in");

      const { error } = await supabase
        .from("profiles")
        .update({ active_workspace: workspaceId })
        .eq("id", user.id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["active-workspace"] });
      toast.success("Workspace switched successfully");
    },
    onError: (error) => {
      toast.error("Failed to switch workspace");
      console.error("Error switching workspace:", error);
    },
  });

  return {
    ...queries,
    ...mutations,
    ...memberMutations,
    switchWorkspace,
  };
};
