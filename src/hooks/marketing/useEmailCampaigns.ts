import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

export const useEmailCampaigns = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: emailCampaigns = [], isLoading } = useQuery({
    queryKey: ['email-campaigns', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('email_campaigns')
        .select('*')
        .eq('user_id', user?.id!)
        .order('created_at', { ascending: false });
      if (error) { console.error('Error fetching email campaigns:', error); return []; }
      return data;
    },
    enabled: !!user?.id,
  });

  const createEmailCampaign = useMutation({
    mutationFn: async (data: { name: string; subject: string; body_html: string; description?: string }) => {
      const { data: result, error } = await supabase
        .from('email_campaigns')
        .insert({ ...data, user_id: user?.id! })
        .select()
        .single();
      if (error) throw error;
      return result;
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['email-campaigns'] }); toast.success('Email campaign created'); },
    onError: () => toast.error('Failed to create email campaign'),
  });

  return { emailCampaigns, isLoading, createEmailCampaign };
};
