import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface PushSubscription {
  id: string;
  device_token: string;
  platform: string;
  is_active: boolean;
}

interface NotificationPreferences {
  course_updates: boolean;
  workshop_reminders: boolean;
  assignment_deadlines: boolean;
  social_interactions: boolean;
  achievements: boolean;
  marketing_emails: boolean;
  push_enabled: boolean;
  email_enabled: boolean;
}

export const usePushNotifications = () => {
  const [isSupported, setIsSupported] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [subscription, setSubscription] = useState<PushSubscription | null>(null);
  const [preferences, setPreferences] = useState<NotificationPreferences | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    // Check if push notifications are supported
    if ('serviceWorker' in navigator && 'PushManager' in window) {
      setIsSupported(true);
      checkSubscriptionStatus();
      loadPreferences();
    }
  }, []);

  const checkSubscriptionStatus = async () => {
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await (registration as any).pushManager.getSubscription();
      
      if (subscription) {
        // Check if subscription exists in database
        const { data } = await supabase
          .from('push_subscriptions')
          .select('*')
          .eq('device_token', subscription.endpoint)
          .single();
        
        if (data) {
          setIsSubscribed(true);
          setSubscription(data);
        }
      }
    } catch (error) {
      console.error('Error checking subscription status:', error);
    }
  };

  const loadPreferences = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('notification_preferences')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Error loading preferences:', error);
        return;
      }

      if (data) {
        setPreferences(data);
      } else {
        // Create default preferences
        const defaultPrefs: Partial<NotificationPreferences> = {
          course_updates: true,
          workshop_reminders: true,
          assignment_deadlines: true,
          social_interactions: true,
          achievements: true,
          marketing_emails: false,
          push_enabled: true,
          email_enabled: true,
        };

        const { data: newPrefs } = await supabase
          .from('notification_preferences')
          .insert({ user_id: user.id, ...defaultPrefs })
          .select()
          .single();

        if (newPrefs) {
          setPreferences(newPrefs);
        }
      }
    } catch (error) {
      console.error('Error loading preferences:', error);
    }
  };

  const requestPermission = async () => {
    if (!isSupported) {
      toast({
        title: "Not Supported",
        description: "Push notifications are not supported on this device.",
        variant: "destructive",
      });
      return false;
    }

    const permission = await Notification.requestPermission();
    
    if (permission === 'granted') {
      return true;
    } else {
      toast({
        title: "Permission Denied",
        description: "Please enable notifications in your browser settings.",
        variant: "destructive",
      });
      return false;
    }
  };

  const subscribe = async () => {
    if (!isSupported) return;

    setIsLoading(true);
    try {
      const hasPermission = await requestPermission();
      if (!hasPermission) return;

      const registration = await navigator.serviceWorker.ready;
      
      // Generate VAPID keys for your application
      const publicVapidKey = 'BP7-i_XY9mNGxKcbxBJ0oGNKlkPJGqKyqPFnZvH7bqPYxXjF2H0TrV8KJy7sZGhNVhkYjBqJyJXQ7QKjKqyKjKqy';
      
      const subscription = await (registration as any).pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicVapidKey)
      });

      // Store subscription in database
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const subscriptionData = {
        user_id: user.id,
        device_token: subscription.endpoint,
        platform: getDeviceType(),
        is_active: true
      };

      const { data, error } = await supabase
        .from('push_subscriptions')
        .insert(subscriptionData)
        .select()
        .single();

      if (error) throw error;

      setIsSubscribed(true);
      setSubscription(data);
      
      toast({
        title: "Notifications Enabled",
        description: "You'll now receive push notifications for course updates.",
      });
    } catch (error) {
      console.error('Error subscribing to push notifications:', error);
      toast({
        title: "Subscription Failed",
        description: "Unable to enable push notifications. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const unsubscribe = async () => {
    if (!subscription) return;

    setIsLoading(true);
    try {
      const registration = await navigator.serviceWorker.ready;
      const pushSubscription = await (registration as any).pushManager.getSubscription();
      
      if (pushSubscription) {
        await pushSubscription.unsubscribe();
      }

      // Remove from database
      await supabase
        .from('push_subscriptions')
        .update({ is_active: false })
        .eq('id', subscription.id);

      setIsSubscribed(false);
      setSubscription(null);
      
      toast({
        title: "Notifications Disabled",
        description: "You will no longer receive push notifications.",
      });
    } catch (error) {
      console.error('Error unsubscribing from push notifications:', error);
      toast({
        title: "Unsubscribe Failed",
        description: "Unable to disable push notifications. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const updatePreferences = async (newPreferences: Partial<NotificationPreferences>) => {
    if (!preferences) return;

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('notification_preferences')
        .update(newPreferences)
        .eq('user_id', user.id)
        .select()
        .single();

      if (error) throw error;

      setPreferences(data);
      toast({
        title: "Preferences Updated",
        description: "Your notification preferences have been saved.",
      });
    } catch (error) {
      console.error('Error updating preferences:', error);
      toast({
        title: "Update Failed",
        description: "Unable to update preferences. Please try again.",
        variant: "destructive",
      });
    }
  };

  const sendTestNotification = async () => {
    try {
      // This would typically call your edge function to send a notification
      const { data, error } = await supabase.functions.invoke('send-push-notification', {
        body: {
          title: 'Test Notification',
          message: 'This is a test notification from WorkCentral LMS',
          type: 'system'
        }
      });

      if (error) throw error;

      toast({
        title: "Test Sent",
        description: "Check your device for the test notification.",
      });
    } catch (error) {
      console.error('Error sending test notification:', error);
      toast({
        title: "Test Failed",
        description: "Unable to send test notification.",
        variant: "destructive",
      });
    }
  };

  // Helper functions
  const urlBase64ToUint8Array = (base64String: string) => {
    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding)
      .replace(/-/g, '+')
      .replace(/_/g, '/');

    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);

    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
  };

  const getDeviceType = (): 'web' | 'ios' | 'android' => {
    const userAgent = navigator.userAgent.toLowerCase();
    if (/iphone|ipad|ipod/.test(userAgent)) return 'ios';
    if (/android/.test(userAgent)) return 'android';
    return 'web';
  };

  return {
    isSupported,
    isSubscribed,
    subscription,
    preferences,
    isLoading,
    subscribe,
    unsubscribe,
    updatePreferences,
    sendTestNotification,
    loadPreferences
  };
};