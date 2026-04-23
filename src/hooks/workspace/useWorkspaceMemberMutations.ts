
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const useWorkspaceMemberMutations = (userId: string | undefined, workspaceName?: string) => {
  const queryClient = useQueryClient();

  const inviteMember = useMutation({
    mutationFn: async ({ 
      email, 
      role = "member",
      workspaceId 
    }: { 
      email: string; 
      role?: string;
      workspaceId: string;
    }) => {
      if (!userId) throw new Error("No user logged in");

      const { data, error } = await supabase
        .from("workspace_invites")
        .insert({
          email,
          role,
          workspace_id: workspaceId,
          invited_by: userId,
        })
        .select()
        .single();

      if (error) throw error;

      // Try to send email via Edge Function, but don't fail if it's not available
      try {
        const { error: functionError } = await supabase.functions.invoke("send-invite-email", {
          body: {
            email,
            inviteToken: data.id,
            workspaceName,
          },
        });
        
        if (functionError) {
          console.warn("Email sending failed, but invitation was created:", functionError);
        }
      } catch (emailError) {
        console.warn("Email service unavailable, but invitation was created:", emailError);
      }

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workspace-invites"] });
      toast.success("Invitation sent successfully!");
    },
    onError: (error: any) => {
      if (error?.code === "23505" && error?.message?.includes("workspace_invites_workspace_id_email_key")) {
        toast.error("This email address already has a pending invitation");
      } else {
        toast.error("Failed to send invitation");
      }
      console.error("Error sending invitation:", error);
    },
  });

  const updateMemberRole = useMutation({
    mutationFn: async ({ 
      memberId, 
      role 
    }: { 
      memberId: string; 
      role: string;
    }) => {
      const { error } = await supabase
        .from("workspace_members")
        .update({ role })
        .eq("id", memberId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workspace-members"] });
      toast.success("Member role updated successfully");
    },
    onError: (error) => {
      toast.error("Failed to update member role");
      console.error("Error updating member role:", error);
    },
  });

  const removeMember = useMutation({
    mutationFn: async (memberId: string) => {
      const { error } = await supabase
        .from("workspace_members")
        .delete()
        .eq("id", memberId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workspace-members"] });
      toast.success("Member removed successfully");
    },
    onError: (error) => {
      toast.error("Failed to remove member");
      console.error("Error removing member:", error);
    },
  });

  return {
    inviteMember,
    updateMemberRole,
    removeMember,
  };
};
