
import { supabase } from "@/integrations/supabase/client";

export const useSignOut = () => {
  const signOut = async () => {
    try {
      // Clear all portal preferences and role cache on logout
      const user = (await supabase.auth.getUser()).data.user;
      if (user) {
        // Clear portal preferences
        const storageKeys = Object.keys(localStorage).filter(key => 
          key.startsWith('portal-preferences-') || 
          key.startsWith('role-cache-')
        );
        storageKeys.forEach(key => localStorage.removeItem(key));
        console.log('🧹 Cleared portal preferences and cache on logout');
      }

      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      
      return { success: true };
    } catch (error: any) {
      console.error("Sign out error:", error.message);
      return { success: false, error: error.message };
    }
  };

  return { signOut };
};
