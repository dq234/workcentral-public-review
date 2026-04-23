import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

export interface PersonalPreferences {
  id: string;
  user_id: string;
  preferences: Record<string, any>;
  theme_settings: Record<string, any>;
  notification_settings: Record<string, any>;
  privacy_settings: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export const usePersonalPreferences = () => {
  const { user } = useAuth();
  const [preferences, setPreferences] = useState<PersonalPreferences | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPreferences = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      setError(null);
      const { data, error } = await supabase
        .from('personal_preferences')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
        throw error;
      }

        setPreferences(data ? {
          ...data,
          preferences: data.preferences as Record<string, any>,
          theme_settings: data.theme_settings as Record<string, any>,
          notification_settings: data.notification_settings as Record<string, any>,
          privacy_settings: data.privacy_settings as Record<string, any>
        } : null);
    } catch (err) {
      console.error('Error fetching personal preferences:', err);
      setError('Failed to load preferences');
    } finally {
      setLoading(false);
    }
  };

  const createOrUpdatePreferences = async (
    updates: Partial<Pick<PersonalPreferences, 'preferences' | 'theme_settings' | 'notification_settings' | 'privacy_settings'>>
  ) => {
    if (!user) return null;

    try {
      const { data, error } = await supabase
        .from('personal_preferences')
        .upsert({
          user_id: user.id,
          preferences: updates.preferences || {},
          theme_settings: updates.theme_settings || {},
          notification_settings: updates.notification_settings || {},
          privacy_settings: updates.privacy_settings || {},
          updated_at: new Date().toISOString()
        })
        .select()
        .single();

      if (error) throw error;
      
      setPreferences({
        ...data,
        preferences: data.preferences as Record<string, any>,
        theme_settings: data.theme_settings as Record<string, any>,
        notification_settings: data.notification_settings as Record<string, any>,
        privacy_settings: data.privacy_settings as Record<string, any>
      });
      
      // Log activity
      await supabase.rpc('log_personal_activity', {
        p_user_id: user.id,
        p_activity_type: 'setting',
        p_title: 'Preferences Updated',
        p_description: 'Updated personal preferences',
        p_metadata: { updated_fields: Object.keys(updates) }
      });

      return data;
    } catch (err) {
      console.error('Error updating personal preferences:', err);
      throw err;
    }
  };

  const updateThemeSettings = async (themeSettings: Record<string, any>) => {
    return createOrUpdatePreferences({ theme_settings: themeSettings });
  };

  const updateNotificationSettings = async (notificationSettings: Record<string, any>) => {
    return createOrUpdatePreferences({ notification_settings: notificationSettings });
  };

  const updatePrivacySettings = async (privacySettings: Record<string, any>) => {
    return createOrUpdatePreferences({ privacy_settings: privacySettings });
  };

  const getPreference = (key: string, defaultValue: any = null) => {
    return preferences?.preferences?.[key] ?? defaultValue;
  };

  const getThemeSetting = (key: string, defaultValue: any = null) => {
    return preferences?.theme_settings?.[key] ?? defaultValue;
  };

  const getNotificationSetting = (key: string, defaultValue: any = null) => {
    return preferences?.notification_settings?.[key] ?? defaultValue;
  };

  const getPrivacySetting = (key: string, defaultValue: any = null) => {
    return preferences?.privacy_settings?.[key] ?? defaultValue;
  };

  useEffect(() => {
    fetchPreferences();
  }, [user]);

  return {
    preferences,
    loading,
    error,
    fetchPreferences,
    createOrUpdatePreferences,
    updateThemeSettings,
    updateNotificationSettings,
    updatePrivacySettings,
    getPreference,
    getThemeSetting,
    getNotificationSetting,
    getPrivacySetting
  };
};