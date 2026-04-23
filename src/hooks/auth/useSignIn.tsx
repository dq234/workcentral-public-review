
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const useSignIn = () => {
  const signIn = async (email: string, password: string) => {
    console.log('useSignIn: Starting sign in process for email:', email);
    
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      
      console.log('useSignIn: Supabase response:', { data: !!data, error });
      
      if (error) {
        console.error("Sign in error:", error.message);
        toast.error("Sign in failed", {
          description: error.message,
        });
        return { success: false, error: error.message };
      }

      if (data.user) {
        console.log('useSignIn: Sign in successful for user:', data.user.id);
        toast.success("Welcome back!", {
          description: "You have been signed in successfully.",
        });
        return { success: true, user: data.user };
      }

      return { success: false, error: "Unknown sign in error" };
    } catch (error: any) {
      console.error("Unexpected sign in error:", error);
      toast.error("An unexpected error occurred");
      return { success: false, error: error.message };
    }
  };

  const signInWithGoogle = async () => {
    console.log('useSignIn: Starting Google sign in');
    
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth?type=google-callback`,
        },
      });
      
      if (error) {
        console.error("Google sign in error:", error.message);
        toast.error("Google sign in failed", {
          description: error.message,
        });
        return { success: false, error: error.message };
      }

      return { success: true };
    } catch (error: any) {
      console.error("Google sign in error:", error.message);
      toast.error("Google sign in failed", {
        description: error.message,
      });
      return { success: false, error: error.message };
    }
  };

  return {
    signIn,
    signInWithGoogle,
  };
};
