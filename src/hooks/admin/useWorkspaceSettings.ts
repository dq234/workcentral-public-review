import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

export interface WorkspaceSettings {
  organizationName: string;
  description: string;
  website: string;
  supportEmail: string;
  timezone: string;
  language: string;
  notifications: {
    emailNotifications: boolean;
    smsNotifications: boolean;
    pushNotifications: boolean;
    weeklyReports: boolean;
  };
  security: {
    twoFactorRequired: boolean;
    sessionTimeout: number;
    passwordPolicy: string;
    loginAttempts: number;
  };
  branding: {
    primaryColor: string;
    logoUrl: string;
    customDomain: string;
  };
}

export const useWorkspaceSettings = (workspaceId?: string) => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['workspace-settings', workspaceId],
    queryFn: async () => {
      if (!workspaceId) throw new Error('Workspace ID required');

      const { data: workspace, error } = await supabase
        .from('workspaces')
        .select('name, description, settings')
        .eq('id', workspaceId)
        .single();

      if (error) throw error;

      // Parse settings JSON or provide defaults
      let settings: WorkspaceSettings;
      try {
        const parsedSettings = typeof workspace.settings === 'string' 
          ? JSON.parse(workspace.settings) 
          : workspace.settings || {};

        settings = {
          organizationName: workspace.name || 'Your Organization',
          description: workspace.description || 'Professional business services and solutions',
          website: parsedSettings.website || 'https://example.com',
          supportEmail: parsedSettings.supportEmail || 'support@example.com',
          timezone: parsedSettings.timezone || 'Africa/Lagos',
          language: parsedSettings.language || 'en',
          notifications: {
            emailNotifications: parsedSettings.notifications?.emailNotifications ?? true,
            smsNotifications: parsedSettings.notifications?.smsNotifications ?? false,
            pushNotifications: parsedSettings.notifications?.pushNotifications ?? true,
            weeklyReports: parsedSettings.notifications?.weeklyReports ?? true,
          },
          security: {
            twoFactorRequired: parsedSettings.security?.twoFactorRequired ?? false,
            sessionTimeout: parsedSettings.security?.sessionTimeout ?? 30,
            passwordPolicy: parsedSettings.security?.passwordPolicy ?? 'medium',
            loginAttempts: parsedSettings.security?.loginAttempts ?? 5,
          },
          branding: {
            primaryColor: parsedSettings.branding?.primaryColor ?? '#3b82f6',
            logoUrl: parsedSettings.branding?.logoUrl ?? '',
            customDomain: parsedSettings.branding?.customDomain ?? '',
          },
        };
      } catch {
        // Default settings if parsing fails
        settings = {
          organizationName: workspace.name || 'Your Organization',
          description: workspace.description || 'Professional business services and solutions',
          website: 'https://example.com',
          supportEmail: 'support@example.com',
          timezone: 'Africa/Lagos',
          language: 'en',
          notifications: {
            emailNotifications: true,
            smsNotifications: false,
            pushNotifications: true,
            weeklyReports: true,
          },
          security: {
            twoFactorRequired: false,
            sessionTimeout: 30,
            passwordPolicy: 'medium',
            loginAttempts: 5,
          },
          branding: {
            primaryColor: '#3b82f6',
            logoUrl: '',
            customDomain: '',
          },
        };
      }

      return settings;
    },
    enabled: !!user && !!workspaceId,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

export const useUpdateWorkspaceSettings = (workspaceId?: string) => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (settings: Partial<WorkspaceSettings>) => {
      if (!workspaceId) throw new Error('Workspace ID required');

      // Call admin operations edge function
      const { data, error } = await supabase.functions.invoke('admin-operations', {
        body: {
          operation: 'update_workspace_settings',
          workspaceId,
          settings
        }
      });

      if (error) throw error;
      if (!data.success) throw new Error(data.error);

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workspace-settings', workspaceId] });
      toast.success('Settings saved successfully');
    },
    onError: (error) => {
      console.error('Failed to save settings:', error);
      toast.error('Failed to save settings');
    },
  });
};