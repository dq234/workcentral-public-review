import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { useSettingsPermissions } from './useSettingsPermissions';

export type SettingsCategory = 
  | 'personal' 
  | 'workspace' 
  | 'finance' 
  | 'sales' 
  | 'crm' 
  | 'support' 
  | 'hr' 
  | 'legal' 
  | 'marketing' 
  | 'security' 
  | 'integrations' 
  | 'billing' 
  | 'branding';

export type SettingsScope = 'user' | 'workspace' | 'organization' | 'global';

export interface UnifiedSetting {
  id: string;
  user_id?: string;
  workspace_id?: string;
  category: SettingsCategory;
  scope: SettingsScope;
  setting_key: string;
  setting_value: any;
  metadata?: any;
  is_encrypted: boolean;
  version: number;
  created_at: string;
  updated_at: string;
  created_by?: string;
}

export interface SettingsTemplate {
  id: string;
  name: string;
  description?: string;
  category: SettingsCategory;
  template_data: any;
  is_default: boolean;
  created_at: string;
  updated_at: string;
  created_by?: string;
}

export const useUnifiedSettings = (category: SettingsCategory, workspaceId?: string) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { 
    canCreateSettings, 
    canUpdateSettings, 
    canDeleteSettings, 
    canViewSettings,
    isLoading: permissionsLoading 
  } = useSettingsPermissions(category);

  // Fetch settings for a category
  const { data: settings, isLoading, error } = useQuery({
    queryKey: ['unified-settings', category, workspaceId, user?.id],
    queryFn: async () => {
      if (!user) return [];

      let query = supabase
        .from('unified_settings')
        .select('*')
        .eq('category', category);

      if (workspaceId) {
        query = query.eq('workspace_id', workspaceId);
      } else {
        query = query.eq('user_id', user.id);
      }

      const { data, error } = await query.order('setting_key');

      if (error) throw error;
      return data as UnifiedSetting[];
    },
    enabled: !!user,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  // Fetch settings templates
  const { data: templates } = useQuery({
    queryKey: ['settings-templates', category],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('settings_templates')
        .select('*')
        .eq('category', category)
        .order('name');

      if (error) throw error;
      return data as SettingsTemplate[];
    },
    enabled: !!user,
  });

  // Update setting mutation
  const updateSettingMutation = useMutation({
    mutationFn: async ({ 
      settingKey, 
      value, 
      scope = 'user' 
    }: { 
      settingKey: string; 
      value: any; 
      scope?: SettingsScope;
    }) => {
      if (!user) throw new Error('User not authenticated');
      if (!canUpdateSettings) throw new Error('No permission to update settings');

      const settingData = {
        user_id: scope === 'user' ? user.id : null,
        workspace_id: scope === 'workspace' ? workspaceId : null,
        category,
        scope,
        setting_key: settingKey,
        setting_value: value,
        created_by: user.id
      };

      const { data, error } = await supabase
        .from('unified_settings')
        .upsert(settingData, {
          onConflict: 'user_id,workspace_id,category,setting_key'
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ 
        queryKey: ['unified-settings', category, workspaceId, user?.id] 
      });
      toast.success('Setting updated successfully');
    },
    onError: (error) => {
      console.error('Failed to update setting:', error);
      toast.error('Failed to update setting');
    },
  });

  // Bulk update mutation
  const bulkUpdateMutation = useMutation({
    mutationFn: async ({ 
      updates, 
      scope = 'user' 
    }: { 
      updates: Record<string, any>; 
      scope?: SettingsScope;
    }) => {
      if (!user) throw new Error('User not authenticated');
      if (!canUpdateSettings) throw new Error('No permission to update settings');

      const settingsData = Object.entries(updates).map(([key, value]) => ({
        user_id: scope === 'user' ? user.id : null,
        workspace_id: scope === 'workspace' ? workspaceId : null,
        category,
        scope,
        setting_key: key,
        setting_value: value,
        created_by: user.id
      }));

      const { data, error } = await supabase
        .from('unified_settings')
        .upsert(settingsData, {
          onConflict: 'user_id,workspace_id,category,setting_key'
        })
        .select();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ 
        queryKey: ['unified-settings', category, workspaceId, user?.id] 
      });
      toast.success('Settings updated successfully');
    },
    onError: (error) => {
      console.error('Failed to update settings:', error);
      toast.error('Failed to update settings');
    },
  });

  // Apply template mutation
  const applyTemplateMutation = useMutation({
    mutationFn: async ({ templateId, scope = 'user' }: { templateId: string; scope?: SettingsScope }) => {
      if (!user) throw new Error('User not authenticated');

      const template = templates?.find(t => t.id === templateId);
      if (!template) throw new Error('Template not found');

      const updates = template.template_data;
      return bulkUpdateMutation.mutateAsync({ updates, scope });
    },
  });

  // Helper functions
  const getSetting = (key: string, defaultValue?: any) => {
    const setting = settings?.find(s => s.setting_key === key);
    return setting ? setting.setting_value : defaultValue;
  };

  const getSettingsObject = () => {
    const settingsObj: Record<string, any> = {};
    settings?.forEach(setting => {
      settingsObj[setting.setting_key] = setting.setting_value;
    });
    return settingsObj;
  };

  return {
    settings,
    templates,
    isLoading: isLoading || permissionsLoading,
    error,
    updateSetting: updateSettingMutation.mutate,
    bulkUpdate: bulkUpdateMutation.mutate,
    applyTemplate: applyTemplateMutation.mutate,
    isUpdating: updateSettingMutation.isPending || bulkUpdateMutation.isPending,
    getSetting,
    getSettingsObject,
    // Permissions
    canViewSettings,
    canCreateSettings,
    canUpdateSettings,
    canDeleteSettings,
  };
};