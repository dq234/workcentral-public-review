/**
 * Push Notification Service
 * Handles Web Push API subscription management
 */

import { supabase } from '@/integrations/supabase/client';

const VAPID_PUBLIC_KEY = 'BLr8DQBBNnQM0i-C6Bz_FXoAK4YoQzWO3Kv8TJwZ4nHx0_OYdQBMOG_kYJP4ZxYzJm_ZrP2q-J6a3HxMKR0vBKQ';

export type NotificationEventType = 'shift_reminder' | 'training_due' | 'announcement' | 'attendance_sync';

export interface PushSubscriptionData {
  endpoint: string;
  p256dh_key: string;
  auth_key: string;
  device_name?: string;
  user_agent?: string;
  subscribed_events?: NotificationEventType[];
}

class PushNotificationService {
  private registration: ServiceWorkerRegistration | null = null;

  async init(): Promise<boolean> {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
      console.warn('[Push] Push notifications not supported');
      return false;
    }

    try {
      this.registration = await navigator.serviceWorker.ready;
      console.log('[Push] Service worker ready');
      return true;
    } catch (error) {
      console.error('[Push] Service worker registration failed:', error);
      return false;
    }
  }

  async getPermissionStatus(): Promise<NotificationPermission> {
    if (!('Notification' in window)) {
      return 'denied';
    }
    return Notification.permission;
  }

  async requestPermission(): Promise<NotificationPermission> {
    if (!('Notification' in window)) {
      return 'denied';
    }

    const permission = await Notification.requestPermission();
    console.log('[Push] Permission result:', permission);
    return permission;
  }

  async subscribe(events: NotificationEventType[] = ['shift_reminder', 'training_due', 'announcement']): Promise<boolean> {
    try {
      const initialized = await this.init();
      if (!initialized || !this.registration) {
        console.error('[Push] Failed to initialize');
        return false;
      }

      const permission = await this.requestPermission();
      if (permission !== 'granted') {
        console.warn('[Push] Permission not granted');
        return false;
      }

      // Check for existing subscription
      let subscription = await (this.registration as any).pushManager.getSubscription();
      
      if (!subscription) {
        // Create new subscription
        const applicationServerKey = this.urlBase64ToUint8Array(VAPID_PUBLIC_KEY);
        subscription = await (this.registration as any).pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: applicationServerKey.buffer as ArrayBuffer,
        });
      }

      // Save to Supabase
      const { data: authData } = await supabase.auth.getUser();
      const user = authData?.user;
      if (!user) {
        console.error('[Push] User not authenticated');
        return false;
      }

      const p256dhKey = subscription.getKey('p256dh');
      const authKey = subscription.getKey('auth');

      if (!p256dhKey || !authKey) {
        console.error('[Push] Missing subscription keys');
        return false;
      }

      // Store subscription data using direct SQL via RPC or insert
      // Using the push_subscriptions table we created
      const subscriptionData = {
        user_id: user.id,
        endpoint: subscription.endpoint,
        p256dh_key: this.arrayBufferToBase64(p256dhKey),
        auth_key: this.arrayBufferToBase64(authKey),
        device_name: this.getDeviceName(),
        user_agent: navigator.userAgent,
        subscribed_events: JSON.stringify(events),
        is_active: true,
      };

      // Try upsert - table was created in migration
      const { error } = await supabase
        .from('push_subscriptions' as any)
        .upsert(subscriptionData, {
          onConflict: 'user_id,endpoint',
        });

      if (error) {
        console.error('[Push] Failed to save subscription:', error);
        return false;
      }

      console.log('[Push] Subscription saved successfully');
      return true;

    } catch (error) {
      console.error('[Push] Subscribe error:', error);
      return false;
    }
  }

  async unsubscribe(): Promise<boolean> {
    try {
      const initialized = await this.init();
      if (!initialized || !this.registration) {
        return false;
      }

      const subscription = await (this.registration as any).pushManager.getSubscription();
      if (!subscription) {
        return true;
      }

      // Remove from browser
      await subscription.unsubscribe();

      // Remove from database
      const { data: authData } = await supabase.auth.getUser();
      const user = authData?.user;
      if (user) {
        await supabase
          .from('push_subscriptions' as any)
          .delete()
          .eq('user_id', user.id)
          .eq('endpoint', subscription.endpoint);
      }

      console.log('[Push] Unsubscribed successfully');
      return true;

    } catch (error) {
      console.error('[Push] Unsubscribe error:', error);
      return false;
    }
  }

  async isSubscribed(): Promise<boolean> {
    try {
      const initialized = await this.init();
      if (!initialized || !this.registration) {
        return false;
      }

      const subscription = await (this.registration as any).pushManager.getSubscription();
      return !!subscription;

    } catch (error) {
      return false;
    }
  }

  async updateSubscribedEvents(events: NotificationEventType[]): Promise<boolean> {
    try {
      const initialized = await this.init();
      if (!initialized || !this.registration) {
        return false;
      }

      const subscription = await (this.registration as any).pushManager.getSubscription();
      if (!subscription) {
        return false;
      }

      const { data: authData } = await supabase.auth.getUser();
      const user = authData?.user;
      if (!user) {
        return false;
      }

      const { error } = await supabase
        .from('push_subscriptions' as any)
        .update({ subscribed_events: JSON.stringify(events) })
        .eq('user_id', user.id)
        .eq('endpoint', subscription.endpoint);

      return !error;

    } catch (error) {
      console.error('[Push] Update events error:', error);
      return false;
    }
  }

  async getSubscribedEvents(): Promise<NotificationEventType[]> {
    try {
      const initialized = await this.init();
      if (!initialized || !this.registration) {
        return [];
      }

      const subscription = await (this.registration as any).pushManager.getSubscription();
      if (!subscription) {
        return [];
      }

      const { data: authData } = await supabase.auth.getUser();
      const user = authData?.user;
      if (!user) {
        return [];
      }

      const { data } = await supabase
        .from('push_subscriptions' as any)
        .select('subscribed_events')
        .eq('user_id', user.id)
        .eq('endpoint', subscription.endpoint)
        .single();

      if (!data) return [];
      
      const events = (data as any).subscribed_events;
      if (typeof events === 'string') {
        return JSON.parse(events);
      }
      return events || [];

    } catch (error) {
      return [];
    }
  }

  private urlBase64ToUint8Array(base64String: string): Uint8Array {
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
  }

  private arrayBufferToBase64(buffer: ArrayBuffer): string {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary);
  }

  private getDeviceName(): string {
    const ua = navigator.userAgent;
    if (/iPhone|iPad|iPod/.test(ua)) return 'iOS Device';
    if (/Android/.test(ua)) return 'Android Device';
    if (/Windows/.test(ua)) return 'Windows';
    if (/Mac/.test(ua)) return 'Mac';
    if (/Linux/.test(ua)) return 'Linux';
    return 'Unknown Device';
  }
}

export const pushNotificationService = new PushNotificationService();
