
import { supabase } from "@/integrations/supabase/client";

export const usePasswordReset = () => {
  const resetPassword = async (email: string) => {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth?type=reset`,
      });
      if (error) throw error;
      return { success: true };
    } catch (error: any) {
      console.error("Reset password error:", error.message);
      return { success: false, error: error.message };
    }
  };

  const updatePassword = async (newPassword: string) => {
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });
      if (error) throw error;
      return { success: true };
    } catch (error: any) {
      console.error("Update password error:", error.message);
      return { success: false, error: error.message };
    }
  };

  return {
    resetPassword,
    updatePassword,
  };
};
