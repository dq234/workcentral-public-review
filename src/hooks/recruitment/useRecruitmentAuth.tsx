
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';

interface RecruitmentProfile {
  id: string;
  email: string;
  first_name?: string;
  last_name?: string;
  role: 'SuperAdmin' | 'Employer' | 'Recruiter' | 'HiringManager' | 'Interviewer' | 'Candidate';
  organization_id?: string;
  workspace_id?: string; // Add this property
  avatar_url?: string;
  phone?: string;
  is_onboarded: boolean;
  canViewCandidates?: boolean;
}

interface Organization {
  id: string;
  name: string;
  slug: string;
  logo_url?: string;
  primary_color?: string;
  secondary_color?: string;
  website?: string;
  description?: string;
  industry?: string;
  company_size?: string;
}

export const useRecruitmentAuth = () => {
  const { user, loading: authLoading } = useAuth();

  const { data: profile, isLoading: profileLoading } = useQuery({
    queryKey: ['recruitment-profile', user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      
      const { data, error } = await supabase
        .from('profiles')
        .select(`
          id,
          email,
          first_name,
          last_name,
          avatar_url,
          company_role,
          company_id,
          workspace_id
        `)
        .eq('id', user.id)
        .single();

      if (error) throw error;
      
      // Transform the data to match our RecruitmentProfile interface
      const transformedData: RecruitmentProfile = {
        id: data.id,
        email: data.email,
        first_name: data.first_name,
        last_name: data.last_name,
        role: (data.company_role as RecruitmentProfile['role']) || 'Candidate',
        organization_id: data.company_id,
        workspace_id: data.workspace_id,
        avatar_url: data.avatar_url,
        phone: '', // Default empty since column doesn't exist yet
        is_onboarded: false, // Default false since column doesn't exist yet
      };
      
      return transformedData;
    },
    enabled: !!user?.id,
  });

  const { data: organization, isLoading: orgLoading } = useQuery({
    queryKey: ['organization', profile?.organization_id],
    queryFn: async () => {
      if (!profile?.organization_id) return null;
      
      const { data, error } = await supabase
        .from('organizations')
        .select('*')
        .eq('id', profile.organization_id)
        .single();

      if (error) throw error;
      return data as Organization;
    },
    enabled: !!profile?.organization_id,
  });

  const isEmployer = profile?.role === 'Employer';
  const isRecruiter = profile?.role === 'Recruiter';
  const isHiringManager = profile?.role === 'HiringManager';
  const isInterviewer = profile?.role === 'Interviewer';
  const isCandidate = profile?.role === 'Candidate';
  const isSuperAdmin = profile?.role === 'SuperAdmin';

  const canManageJobs = isEmployer || isRecruiter || isHiringManager || isSuperAdmin;
  const canViewCandidates = isEmployer || isRecruiter || isHiringManager || isInterviewer || isSuperAdmin;
  const canManageOrganization = isEmployer || isSuperAdmin;

  // Add canViewCandidates to profile
  if (profile) {
    profile.canViewCandidates = canViewCandidates;
  }

  return {
    user,
    profile,
    organization,
    loading: authLoading || profileLoading || orgLoading,
    isEmployer,
    isRecruiter,
    isHiringManager,
    isInterviewer,
    isCandidate,
    isSuperAdmin,
    canManageJobs,
    canViewCandidates,
    canManageOrganization,
  };
};
