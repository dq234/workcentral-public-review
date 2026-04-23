
import { supabase } from "@/integrations/supabase/client";
import { PasswordResetData } from "../validation/passwordResetSchema";

export const checkUserPermission = async (userId: string) => {
  // Use the get_user_role_securely function with explicit type casting
  const { data: roleData, error: roleError } = await supabase
    .rpc('get_user_role_securely', { user_id: userId });
  
  if (roleError) throw roleError;
  
  return roleData === "admin";
};

export const getUserIdByEmail = async (email: string) => {
  const { data: userData, error: userError } = await supabase
    .rpc('get_user_id_by_email', { email_address: email });

  if (userError) throw userError;
  
  return userData;
};

export const resetPassword = async (
  email: string, 
  password: string, 
  adminKey: string
) => {
  try {
    console.log("Initiating password reset for email:", email);
    
    // Include authentication and API key in the function call
    const { data, error } = await supabase.functions.invoke("reset-password", {
      body: { 
        email, 
        password,
        adminKey
      },
      headers: {
        // This is critical - ensure the request includes the API key
        apikey: import.meta.env.VITE_SUPABASE_ANON_KEY || ''
      }
    });

    console.log("Edge function response data:", data);

    if (error) {
      console.error("Edge function error:", error);
      throw new Error(`Edge function error: ${error.message}`);
    }

    if (!data || data.error) {
      throw new Error(data?.error || "Unknown error occurred during password reset");
    }

    return { data };
  } catch (error: any) {
    console.error("Reset password error:", error);
    throw error;
  }
};
