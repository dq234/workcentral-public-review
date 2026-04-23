
import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface InviteHandlerProps {
  inviteToken: string | null;
  onValidInvite: () => void;
}

export const InviteHandler = ({ inviteToken, onValidInvite }: InviteHandlerProps) => {
  useEffect(() => {
    const checkInvite = async () => {
      if (inviteToken) {
        try {
          const { data: invite, error: inviteError } = await supabase
            .from("invites")
            .select("*, companies(name)")
            .eq("id", inviteToken)
            .single();

          if (inviteError) throw inviteError;

          if (!invite) {
            toast.error("Invalid invitation link");
            return;
          }

          if (new Date(invite.expires_at) < new Date()) {
            toast.error("This invitation has expired");
            return;
          }

          if (invite.status !== "pending") {
            toast.error("This invitation has already been used");
            return;
          }

          onValidInvite();
          toast.success(`You've been invited to join ${invite.companies.name}`);
        } catch (error) {
          console.error("Error checking invite:", error);
          toast.error("Failed to validate invitation");
        }
      }
    };

    checkInvite();
  }, [inviteToken, onValidInvite]);

  return null;
};
