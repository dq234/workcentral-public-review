
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const useSignUp = () => {
  const signUp = async (email: string, password: string, metadata?: Record<string, any>) => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth?type=confirmation`,
          data: {
            ...metadata,
            // Include service context for personalized emails
            first_name: metadata?.firstName || '',
            last_name: metadata?.lastName || '',
            selectedPlan: metadata?.selectedPlan || null,
            billingCycle: metadata?.billingCycle || null,
            serviceType: metadata?.serviceType || null,
          },
        },
      });

      if (error) {
        console.error("Sign up error:", error.message);
        toast.error(error.message || "Registration failed");
        return { success: false, error: error.message };
      }

      if (data.user) {
        // Store additional metadata in profiles table for email personalization
        if (data.user.id && metadata) {
          const { error: profileError } = await supabase
            .from("profiles")
            .upsert({
              id: data.user.id,
              email: email,
              first_name: metadata.firstName || '',
              last_name: metadata.lastName || '',
              selected_plan: metadata.selectedPlan || null,
              billing_cycle: metadata.billingCycle || null,
              service_type: metadata.serviceType || null,
              from_pricing_page: !!metadata.selectedPlan,
            });

          if (profileError) {
            console.error("Profile creation error:", profileError);
            // Don't fail the signup for profile errors
          }
        }

        // Trigger welcome email
        try {
          await supabase.functions.invoke('send-welcome-email', {
            body: {
              user: {
                id: data.user.id,
                email: email,
                user_metadata: {
                  first_name: metadata?.firstName || '',
                  last_name: metadata?.lastName || '',
                  selectedPlan: metadata?.selectedPlan || null,
                  billingCycle: metadata?.billingCycle || null,
                  serviceType: metadata?.serviceType || null,
                }
              }
            }
          });
        } catch (welcomeError) {
          console.error("Welcome email error:", welcomeError);
          // Don't fail signup for email errors
        }

        toast.success("Registration successful! Please check your email for verification.");
        return { success: true, user: data.user };
      }

      return { success: false, error: "Unknown registration error" };
    } catch (error: any) {
      console.error("Unexpected sign up error:", error);
      toast.error("An unexpected error occurred");
      return { success: false, error: error.message };
    }
  };

  return { signUp };
};
