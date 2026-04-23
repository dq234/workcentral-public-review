
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { User, Session } from "@supabase/supabase-js";

export const useAuthState = () => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    let isInitialized = false;
    
    // Set up auth state listener FIRST to catch all events
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      console.log('🔐 Auth state change:', event, session?.user?.id);
      
      // Prevent rapid state cycling by checking if state actually changed
      const newUserId = session?.user?.id ?? null;
      const currentUserId = user?.id ?? null;
      
      if (newUserId !== currentUserId || !isInitialized) {
        setSession(session);
        setUser(session?.user ?? null);
        
        // Only set loading to false after initialization is complete
        if (isInitialized) {
          setLoading(false);
        }
        
        // Security: Log authentication events for monitoring
        if (event === 'SIGNED_IN' && session?.user) {
          console.log('✅ User signed in:', session.user.id);
        } else if (event === 'SIGNED_OUT') {
          console.log('🚪 User signed out');
        }
      }
    });

    // THEN check for existing session
    const initializeAuth = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        if (error) {
          console.error("Error getting auth session:", error);
        } else {
          setSession(session);
          setUser(session?.user ?? null);
        }
      } catch (error) {
        console.error("Error getting auth session:", error);
      } finally {
        // Mark initialization complete
        isInitialized = true;
        setLoading(false);
        setAuthReady(true);
      }
    };

    initializeAuth();

    return () => subscription.unsubscribe();
  }, []);

  return {
    user,
    session,
    loading,
    authReady,
    isLoading: loading,
  };
};
