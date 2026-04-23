
import { useEffect } from "react";
import { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface CompanyCheckerProps {
  user: User | null;
  inviteToken: string | null;
  isCheckingCompany: boolean;
  onCheckingStart: () => void;
  onCheckingComplete: () => void;
  onShowCompanyForm: () => void;
  onShowOnboarding: () => void;
}

export const CompanyChecker = ({
  user,
  inviteToken,
  isCheckingCompany,
  onCheckingStart,
  onCheckingComplete,
  onShowCompanyForm,
  onShowOnboarding,
}: CompanyCheckerProps) => {
  useEffect(() => {
    const checkCompany = async () => {
      if (!user || isCheckingCompany) return;

      onCheckingStart();
      try {
        if (inviteToken) {
          const { data: invite, error: inviteError } = await supabase
            .from("invites")
            .select("company_id, role")
            .eq("id", inviteToken)
            .single();

          if (inviteError) throw inviteError;

          const { error: profileError } = await supabase
            .from("profiles")
            .update({
              company_id: invite.company_id,
            })
            .eq("id", user.id);

          if (profileError) throw profileError;

          const userRole = invite.role === "admin" ? "admin" : "member";

          const { error: roleError } = await supabase
            .from("user_roles")
            .insert({
              user_id: user.id,
              role: userRole,
            });

          if (roleError) throw roleError;

          const { error: updateInviteError } = await supabase
            .from("invites")
            .update({ status: "accepted" })
            .eq("id", inviteToken);

          if (updateInviteError) throw updateInviteError;

          toast.success("Successfully joined the company!");
        } else {
          const { data } = await supabase
            .from("profiles")
            .select("company_id, onboarding_completed")
            .eq("id", user.id)
            .single();

          if (!data?.company_id) {
            onShowCompanyForm();
            return;
          }

          if (!data?.onboarding_completed) {
            onShowOnboarding();
            return;
          }
        }
      } catch (error) {
        console.error("Error in company check:", error);
        toast.error("An error occurred while processing your request");
      } finally {
        onCheckingComplete();
      }
    };

    checkCompany();
  }, [user, inviteToken, isCheckingCompany, onCheckingStart, onCheckingComplete, onShowCompanyForm, onShowOnboarding]);

  return null;
};
