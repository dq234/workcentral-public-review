
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Geolocation } from '@capacitor/geolocation';
import { PushNotifications } from '@capacitor/push-notifications';
import { StatusBar, Style } from '@capacitor/status-bar';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { Preferences } from '@capacitor/preferences';
import { isNativeApp } from '@/utils/capacitor/platformDetector';

export class NativeFeatures {
  static async takePicture(options?: {
    source?: CameraSource;
    quality?: number;
  }) {
    if (!isNativeApp()) {
      throw new Error('Camera not available in web version');
    }

    try {
      const image = await Camera.getPhoto({
        quality: options?.quality || 90,
        allowEditing: false,
        resultType: CameraResultType.DataUrl,
        source: options?.source || CameraSource.Camera
      });

      return image;
    } catch (error) {
      console.error('Error taking picture:', error);
      throw error;
    }
  }

  static async getCurrentPosition() {
    if (!isNativeApp()) {
      // Fallback to web geolocation API
      return new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject);
      });
    }

    try {
      const coordinates = await Geolocation.getCurrentPosition();
      return coordinates;
    } catch (error) {
      console.error('Error getting location:', error);
      throw error;
    }
  }

  static async requestNotificationPermissions() {
    if (!isNativeApp()) {
      return { receive: 'granted' };
    }

    try {
      const permission = await PushNotifications.requestPermissions();
      return permission;
    } catch (error) {
      console.error('Error requesting notification permissions:', error);
      throw error;
    }
  }

  static async setStatusBarColor(color: string) {
    if (!isNativeApp()) return;

    try {
      await StatusBar.setBackgroundColor({ color });
    } catch (error) {
      console.error('Error setting status bar color:', error);
    }
  }

  static async setStatusBarStyle(style: 'light' | 'dark') {
    if (!isNativeApp()) return;

    try {
      await StatusBar.setStyle({ 
        style: style === 'light' ? Style.Light : Style.Dark 
      });
    } catch (error) {
      console.error('Error setting status bar style:', error);
    }
  }

  static async hapticFeedback(style: 'light' | 'medium' | 'heavy' = 'medium') {
    if (!isNativeApp()) return;

    try {
      const impactStyle = style === 'light' ? ImpactStyle.Light : 
                         style === 'heavy' ? ImpactStyle.Heavy : 
                         ImpactStyle.Medium;
      
      await Haptics.impact({ style: impactStyle });
    } catch (error) {
      console.error('Error with haptic feedback:', error);
    }
  }

  static async storeData(key: string, value: string) {
    if (!isNativeApp()) {
      localStorage.setItem(key, value);
      return;
    }

    try {
      await Preferences.set({ key, value });
    } catch (error) {
      console.error('Error storing data:', error);
      throw error;
    }
  }

  static async getData(key: string): Promise<string | null> {
    if (!isNativeApp()) {
      return localStorage.getItem(key);
    }

    try {
      const result = await Preferences.get({ key });
      return result.value;
    } catch (error) {
      console.error('Error getting data:', error);
      throw error;
    }
  }
}
