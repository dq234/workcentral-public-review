import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';

export interface CandidateProfile {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  phone?: string;
  resume_url?: string;
  linkedin_url?: string;
  skills: string[];
  preferred_locations: string[];
  bio?: string;
  created_at: string;
  updated_at: string;
}

export const useCandidateProfile = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: profile, isLoading } = useQuery({
    queryKey: ['candidate-profile', user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      const { data, error } = await supabase
        .from('candidate_profiles')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) throw error;
      return data as CandidateProfile | null;
    },
    enabled: !!user?.id,
  });

  const upsertProfile = useMutation({
    mutationFn: async (profileData: Partial<CandidateProfile>) => {
      if (!user?.id) throw new Error('Not authenticated');

      const payload = {
        user_id: user.id,
        full_name: profileData.full_name || '',
        email: profileData.email || user.email || '',
        phone: profileData.phone || null,
        resume_url: profileData.resume_url || null,
        linkedin_url: profileData.linkedin_url || null,
        skills: profileData.skills || [],
        preferred_locations: profileData.preferred_locations || [],
        bio: profileData.bio || null,
      };

      if (profile?.id) {
        const { data, error } = await supabase
          .from('candidate_profiles')
          .update(payload)
          .eq('id', profile.id)
          .select()
          .single();
        if (error) throw error;
        return data;
      } else {
        const { data, error } = await supabase
          .from('candidate_profiles')
          .insert([payload])
          .select()
          .single();
        if (error) throw error;
        return data;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['candidate-profile'] });
      toast({ title: 'Profile saved', description: 'Your candidate profile has been updated.' });
    },
    onError: (error: any) => {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    },
  });

  return { profile, isLoading, upsertProfile };
};

export const useMyApplications = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['my-applications', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];

      // Get candidate records linked to the user's email
      const { data: profile } = await supabase
        .from('candidate_profiles')
        .select('email')
        .eq('user_id', user.id)
        .maybeSingle();

      if (!profile?.email) return [];

      // Find candidates with matching email
      const { data: candidates } = await supabase
        .from('candidates')
        .select('id')
        .eq('email', profile.email);

      if (!candidates?.length) return [];

      const candidateIds = candidates.map(c => c.id);

      // Get applications for those candidates
      const { data: applications, error } = await supabase
        .from('applications')
        .select(`
          id,
          status,
          created_at,
          application_data,
          jobs:job_id (
            id,
            title,
            location,
            employment_type,
            department
          )
        `)
        .in('candidate_id', candidateIds)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return applications || [];
    },
    enabled: !!user?.id,
  });
};
