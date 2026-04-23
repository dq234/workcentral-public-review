
import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.lovable.e2d93e7a10bb481b867f5a2583c80f79',
  appName: 'WorkCentral',
  webDir: 'dist',
  bundledWebRuntime: false,
  
  // Development configuration - uncomment for hot-reload during development
  server: {
    url: 'https://e2d93e7a-10bb-481b-867f-5a2583c80f79.lovableproject.com?forceHideBadge=true',
    cleartext: true
  },
  
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      backgroundColor: '#f7db15',
      androidSplashResourceName: 'splash',
      androidScaleType: 'CENTER_CROP',
      showSpinner: false,
      androidSpinnerStyle: 'large',
      iosSpinnerStyle: 'small',
      spinnerColor: '#000000',
      splashFullScreen: true,
      splashImmersive: true
    },
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#f7db15'
    },
    PushNotifications: {
      presentationOptions: ['badge', 'sound', 'alert']
    },
    Camera: {
      permissions: {
        camera: 'This app uses the camera to capture photos for document uploads and profile pictures.',
        photos: 'This app accesses your photo library to select images for uploads.'
      }
    },
    Geolocation: {
      permissions: {
        location: 'This app uses your location to help you find nearby office locations and meeting rooms.'
      }
    }
  },
  
  // iOS specific configuration
  ios: {
    scheme: 'WorkCentral',
    contentInset: 'automatic'
  },
  
  // Android specific configuration
  android: {
    allowMixedContent: true,
    captureInput: true,
    webContentsDebuggingEnabled: false // Set to false for production
  }
};

export default config;
