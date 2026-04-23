import { Capacitor } from '@capacitor/core';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Geolocation } from '@capacitor/geolocation';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { Preferences } from '@capacitor/preferences';
import { PushNotifications } from '@capacitor/push-notifications';
import { StatusBar, Style } from '@capacitor/status-bar';
import { Share } from '@capacitor/share';
import { Network } from '@capacitor/network';

export class CapacitorService {
  static isNative(): boolean {
    return Capacitor.isNativePlatform();
  }

  static getPlatform(): string {
    return Capacitor.getPlatform();
  }

  // Camera functionality
  static async takePicture(options?: {
    quality?: number;
    allowEditing?: boolean;
    resultType?: CameraResultType;
    source?: CameraSource;
  }) {
    if (!this.isNative()) {
      throw new Error('Camera is only available on native platforms');
    }

    return await Camera.getPhoto({
      quality: options?.quality || 90,
      allowEditing: options?.allowEditing || false,
      resultType: options?.resultType || CameraResultType.Uri,
      source: options?.source || CameraSource.Prompt,
    });
  }

  // Geolocation functionality
  static async getCurrentPosition() {
    if (!this.isNative()) {
      throw new Error('Geolocation is only available on native platforms');
    }

    const coordinates = await Geolocation.getCurrentPosition();
    return coordinates;
  }

  // Haptic feedback
  static async hapticImpact(style: ImpactStyle = ImpactStyle.Medium) {
    if (!this.isNative()) return;

    await Haptics.impact({ style });
  }

  static async hapticNotification(type: NotificationType = NotificationType.Success) {
    if (!this.isNative()) return;

    await Haptics.notification({ type });
  }

  // Local storage with Preferences
  static async setItem(key: string, value: string) {
    await Preferences.set({ key, value });
  }

  static async getItem(key: string): Promise<string | null> {
    const { value } = await Preferences.get({ key });
    return value;
  }

  static async removeItem(key: string) {
    await Preferences.remove({ key });
  }

  static async clearStorage() {
    await Preferences.clear();
  }

  // Push notifications
  static async initializePushNotifications() {
    if (!this.isNative()) return;

    // Request permission to use push notifications
    const permissionResult = await PushNotifications.requestPermissions();
    
    if (permissionResult.receive === 'granted') {
      // Register with Apple / Google to receive push via APNS/FCM
      await PushNotifications.register();
    }

    return permissionResult;
  }

  static async addPushNotificationListeners(
    onRegistration?: (token: string) => void,
    onReceived?: (notification: any) => void,
    onActionPerformed?: (notification: any) => void
  ) {
    if (!this.isNative()) return;

    // On success, we should be able to receive notifications
    PushNotifications.addListener('registration', (token) => {
      console.log('Push registration success, token: ' + token.value);
      onRegistration?.(token.value);
    });

    // Some issue with our setup and push will not work
    PushNotifications.addListener('registrationError', (error) => {
      console.error('Error on registration: ' + JSON.stringify(error));
    });

    // Show us the notification payload if the app is open on our device
    PushNotifications.addListener('pushNotificationReceived', (notification) => {
      console.log('Push received: ' + JSON.stringify(notification));
      onReceived?.(notification);
    });

    // Method called when tapping on a notification
    PushNotifications.addListener('pushNotificationActionPerformed', (notification) => {
      console.log('Push action performed: ' + JSON.stringify(notification));
      onActionPerformed?.(notification);
    });
  }

  // Status bar customization
  static async setStatusBarStyle(style: Style = Style.Default) {
    if (!this.isNative()) return;

    await StatusBar.setStyle({ style });
  }

  static async setStatusBarBackgroundColor(color: string) {
    if (!this.isNative()) return;

    await StatusBar.setBackgroundColor({ color });
  }

  static async hideStatusBar() {
    if (!this.isNative()) return;

    await StatusBar.hide();
  }

  static async showStatusBar() {
    if (!this.isNative()) return;

    await StatusBar.show();
  }

  // App state and lifecycle
  static addAppStateListener(callback: (state: 'active' | 'inactive' | 'background') => void) {
    if (!this.isNative()) return;

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        callback('background');
      } else {
        callback('active');
      }
    });
  }

  // Native sharing
  static async share(options: {
    title?: string;
    text?: string;
    url?: string;
    dialogTitle?: string;
  }) {
    if (!this.isNative()) {
      // Fallback to Web Share API if available
      if (navigator.share) {
        return await navigator.share(options);
      }
      throw new Error('Sharing is not supported on this platform');
    }

    // Use native sharing when available
    return await Share.share(options);
  }

  // Network status
  static async getNetworkStatus() {
    if (!this.isNative()) {
      return { connected: navigator.onLine, connectionType: 'wifi' };
    }

    return await Network.getStatus();
  }

  static addNetworkListener(callback: (status: any) => void) {
    if (!this.isNative()) {
      window.addEventListener('online', () => callback({ connected: true }));
      window.addEventListener('offline', () => callback({ connected: false }));
      return;
    }

    Network.addListener('networkStatusChange', callback);
  }
}

// React hooks for easier integration
export const useCapacitor = () => {
  return {
    isNative: CapacitorService.isNative(),
    platform: CapacitorService.getPlatform(),
    takePicture: CapacitorService.takePicture,
    getCurrentPosition: CapacitorService.getCurrentPosition,
    hapticImpact: CapacitorService.hapticImpact,
    hapticNotification: CapacitorService.hapticNotification,
    share: CapacitorService.share,
    getNetworkStatus: CapacitorService.getNetworkStatus,
  };
};