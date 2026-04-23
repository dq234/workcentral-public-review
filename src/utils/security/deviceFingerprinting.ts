
interface DeviceFingerprint {
  userAgent: string;
  screenResolution: string;
  timezone: string;
  language: string;
  platform: string;
  cookieEnabled: boolean;
  doNotTrack: boolean;
  hardwareConcurrency: number;
  deviceMemory?: number;
  colorDepth: number;
  pixelRatio: number;
}

class DeviceFingerprintManager {
  private static instance: DeviceFingerprintManager;

  private constructor() {}

  public static getInstance(): DeviceFingerprintManager {
    if (!DeviceFingerprintManager.instance) {
      DeviceFingerprintManager.instance = new DeviceFingerprintManager();
    }
    return DeviceFingerprintManager.instance;
  }

  public generateFingerprint(): DeviceFingerprint {
    const screen = window.screen;
    const navigator = window.navigator;

    return {
      userAgent: navigator.userAgent,
      screenResolution: `${screen.width}x${screen.height}`,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      language: navigator.language,
      platform: navigator.platform,
      cookieEnabled: navigator.cookieEnabled,
      doNotTrack: navigator.doNotTrack === '1',
      hardwareConcurrency: navigator.hardwareConcurrency || 0,
      deviceMemory: (navigator as any).deviceMemory,
      colorDepth: screen.colorDepth,
      pixelRatio: window.devicePixelRatio
    };
  }

  public generateFingerprintHash(fingerprint: DeviceFingerprint): string {
    const fingerprintString = JSON.stringify(fingerprint);
    return this.simpleHash(fingerprintString);
  }

  private simpleHash(str: string): string {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash).toString(16);
  }

  public async validateDevice(sessionId: string, currentFingerprint: DeviceFingerprint): Promise<boolean> {
    try {
      const storedFingerprint = localStorage.getItem(`device_${sessionId}`);
      if (!storedFingerprint) {
        // First time for this session, store fingerprint
        localStorage.setItem(`device_${sessionId}`, JSON.stringify(currentFingerprint));
        return true;
      }

      const stored: DeviceFingerprint = JSON.parse(storedFingerprint);
      
      // Check critical fingerprint components
      const criticalMatch = (
        stored.userAgent === currentFingerprint.userAgent &&
        stored.screenResolution === currentFingerprint.screenResolution &&
        stored.timezone === currentFingerprint.timezone &&
        stored.language === currentFingerprint.language
      );

      return criticalMatch;
    } catch (error) {
      console.error('Device validation error:', error);
      return false; // Fail secure
    }
  }

  public clearDeviceData(sessionId: string): void {
    localStorage.removeItem(`device_${sessionId}`);
  }
}

export const deviceFingerprint = DeviceFingerprintManager.getInstance();
