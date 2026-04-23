import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';

export interface ReceptionSettings {
  id: string;
  workspace_id: string;
  company_name: string;
  company_logo: string;
  reception_message: string;
  operating_hours: any;
  branding: any;
  features: any;
  notifications: any;
  security_config: any;
  created_at: string;
  updated_at: string;
}

export const useReceptionSettings = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Get workspace
  const { data: profile } = useQuery({
    queryKey: ['profile'],
    queryFn: async () => {
      const { data } = await supabase
        .from('profiles')
        .select('workspace_id')
        .eq('id', user?.id)
        .single();
      return data;
    },
    enabled: !!user,
  });

  // Fetch settings
  const { data: settings, isLoading } = useQuery({
    queryKey: ['reception_settings', profile?.workspace_id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('visitor_management_settings')
        .select('*')
        .eq('workspace_id', profile.workspace_id)
        .maybeSingle();

      if (error) throw error;
      
      // Return null if none exist (will be created on first update)
      if (!data) {
        return null;
      }
      
      return data as ReceptionSettings;
    },
    enabled: !!profile?.workspace_id,
  });

  // Update settings
  const updateSettings = useMutation({
    mutationFn: async (newSettings: Partial<ReceptionSettings>) => {
      const { error } = await supabase
        .from('visitor_management_settings')
        .upsert({
          workspace_id: profile.workspace_id,
          ...newSettings,
        });

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reception_settings'] });
      toast({
        title: "Settings Updated",
        description: "Reception settings have been saved successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update settings.",
        variant: "destructive",
      });
    },
  });

  return {
    settings,
    isLoading,
    updateSettings: updateSettings.mutate,
    isUpdating: updateSettings.isPending,
  };
};
