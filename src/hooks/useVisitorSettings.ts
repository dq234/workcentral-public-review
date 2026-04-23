import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';

export interface VisitorSettings {
  id?: string;
  workspace_id: string;
  company_name: string;
  company_logo?: string;
  reception_message: string;
  operating_hours: {
    start: string;
    end: string;
    timezone: string;
  };
  features: {
    qr_checkin: boolean;
    photo_capture: boolean;
    badge_printing: boolean;
    sms_notifications: boolean;
    email_notifications: boolean;
    visitor_preregistration: boolean;
    host_notifications: boolean;
    security_verification: boolean;
    biometric_auth: boolean;
    facial_recognition: boolean;
  };
  notifications: {
    visitor_arrival: boolean;
    host_alert: boolean;
    security_alert: boolean;
    daily_report: boolean;
    weekly_analytics: boolean;
    overdue_visitors: boolean;
  };
  security_config: {
    require_id: boolean;
    photo_required: boolean;
    background_check: boolean;
    watchlist_check: boolean;
    max_visitors_daily: number;
    visitor_retention_days: number;
  };
  branding: {
    primary_color: string;
    secondary_color: string;
    logo_url?: string;
    background_image?: string;
    theme: 'light' | 'dark';
  };
}

export const useVisitorSettings = (workspaceId?: string) => {
  const [settings, setSettings] = useState<VisitorSettings | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();

  const fetchSettings = async () => {
    if (!workspaceId) return;

    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .rpc('get_visitor_settings', {
          p_workspace_id: workspaceId
        });

      if (error) throw error;

      if (data) {
        // Transform database format to component format
        const transformedSettings: VisitorSettings = {
          id: data.id,
          workspace_id: data.workspace_id,
          company_name: data.company_name,
          company_logo: data.company_logo,
          reception_message: data.reception_message,
          operating_hours: (data.operating_hours as any) || {
            start: '08:00',
            end: '18:00',
            timezone: 'UTC'
          },
          features: {
            qr_checkin: (data.features as any)?.qr_checkin ?? true,
            photo_capture: (data.features as any)?.photo_capture ?? true,
            badge_printing: (data.features as any)?.badge_printing ?? true,
            sms_notifications: (data.features as any)?.sms_notifications ?? true,
            email_notifications: (data.features as any)?.email_notifications ?? true,
            visitor_preregistration: (data.features as any)?.visitor_preregistration ?? true,
            host_notifications: (data.features as any)?.host_notifications ?? true,
            security_verification: (data.features as any)?.security_verification ?? true,
            biometric_auth: (data.features as any)?.biometric_auth ?? false,
            facial_recognition: (data.features as any)?.facial_recognition ?? false
          },
          notifications: {
            visitor_arrival: (data.notifications as any)?.visitor_arrival ?? true,
            host_alert: (data.notifications as any)?.host_alert ?? true,
            security_alert: (data.notifications as any)?.security_alert ?? true,
            daily_report: (data.notifications as any)?.daily_report ?? true,
            weekly_analytics: (data.notifications as any)?.weekly_analytics ?? true,
            overdue_visitors: (data.notifications as any)?.overdue_visitors ?? true
          },
          security_config: {
            require_id: (data.security_config as any)?.require_id ?? true,
            photo_required: (data.security_config as any)?.photo_required ?? true,
            background_check: (data.security_config as any)?.background_check ?? false,
            watchlist_check: (data.security_config as any)?.watchlist_check ?? true,
            max_visitors_daily: (data.security_config as any)?.max_visitors_daily ?? 100,
            visitor_retention_days: (data.security_config as any)?.visitor_retention_days ?? 90
          },
          branding: {
            primary_color: (data.branding as any)?.primary_color || '#3b82f6',
            secondary_color: (data.branding as any)?.secondary_color || '#10b981',
            logo_url: (data.branding as any)?.logo_url,
            background_image: (data.branding as any)?.background_image,
            theme: (data.branding as any)?.theme || 'light'
          }
        };

        setSettings(transformedSettings);
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
      toast({
        title: "Settings Error",
        description: "Failed to load visitor management settings",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const saveSettings = async (updatedSettings: Partial<VisitorSettings>) => {
    if (!workspaceId) return;

    setIsSaving(true);
    try {
      // Transform component format to database format
      const dbSettings = {
        company_name: updatedSettings.company_name,
        company_logo: updatedSettings.company_logo,
        reception_message: updatedSettings.reception_message,
        operating_hours: updatedSettings.operating_hours,
        features: updatedSettings.features,
        notifications: updatedSettings.notifications,
        security_config: updatedSettings.security_config,
        branding: updatedSettings.branding
      };

      const { data, error } = await supabase
        .from('visitor_management_settings')
        .upsert({
          workspace_id: workspaceId,
          ...dbSettings,
          updated_at: new Date().toISOString()
        }, { 
          onConflict: 'workspace_id' 
        })
        .select()
        .single();

      if (error) throw error;

      // Update local state
      setSettings(prev => prev ? { ...prev, ...updatedSettings } : null);

      toast({
        title: "Settings Saved",
        description: "Visitor management settings have been updated successfully",
      });

      return data;
    } catch (error) {
      console.error('Error saving settings:', error);
      toast({
        title: "Save Error",
        description: "Failed to save visitor management settings",
        variant: "destructive"
      });
      throw error;
    } finally {
      setIsSaving(false);
    }
  };

  const updateSetting = (path: string, value: any) => {
    if (!settings) return;

    const keys = path.split('.');
    const updated = { ...settings };
    let current: any = updated;
    
    for (let i = 0; i < keys.length - 1; i++) {
      current = current[keys[i]] = { ...current[keys[i]] };
    }
    
    current[keys[keys.length - 1]] = value;
    setSettings(updated);
  };

  useEffect(() => {
    if (workspaceId) {
      fetchSettings();
    }
  }, [workspaceId]);

  return {
    settings,
    isLoading,
    isSaving,
    saveSettings,
    updateSetting,
    refetch: fetchSettings
  };
};