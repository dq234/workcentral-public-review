import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface Profile {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  workspace_id?: string;
  active_workspace?: string;
  avatar_url?: string;
  phone_number?: string;
  department?: string;
  position?: string;
  bio?: string;
}

export const useProfile = () => {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const getProfile = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        
        if (!user || !mounted) {
          setLoading(false);
          return;
        }

        const { data: profileData, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();

        if (error) {
          console.error('Error fetching profile:', error);
          setLoading(false);
          return;
        }

        if (mounted) {
          setProfile(profileData);
          setLoading(false);
        }
      } catch (error) {
        console.error('Error in getProfile:', error);
        if (mounted) {
          setLoading(false);
        }
      }
    };

    getProfile();

    return () => {
      mounted = false;
    };
  }, []);

  return { profile, loading };
};