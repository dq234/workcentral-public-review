import React, { createContext, useContext, useEffect, useState } from 'react';
import { isNativeApp, getPlatformInfo } from '@/utils/capacitor/platformDetector';
import { NativeFeatures } from '@/services/native/nativeFeatures';
import { useOfflineSupport } from '@/hooks/useOfflineSupport';
import { useMobileDetection } from '@/hooks/useMobileDetection';

interface GlobalMobileState {
  // Device information
  isMobile: boolean;
  isTablet: boolean;
  isNative: boolean;
  platform: string;
  orientation: 'portrait' | 'landscape';
  screenSize: string;
  
  // Connectivity
  isOnline: boolean;
  pendingSync: number;
  
  // Native capabilities
  hasCamera: boolean;
  hasGeolocation: boolean;
  hasNotifications: boolean;
  hasBiometrics: boolean;
  
  // UI state
  keyboardVisible: boolean;
  safeAreaInsets: {
    top: number;
    bottom: number;
    left: number;
    right: number;
  };
  
  // Actions
  requestPermissions: () => Promise<void>;
  hapticFeedback: (style?: 'light' | 'medium' | 'heavy') => Promise<void>;
  shareContent: (content: { title: string; text: string; url?: string }) => Promise<void>;
  addToSync: (action: string, data: any) => string;
}

const GlobalMobileContext = createContext<GlobalMobileState | undefined>(undefined);

export const useGlobalMobile = () => {
  const context = useContext(GlobalMobileContext);
  if (!context) {
    throw new Error('useGlobalMobile must be used within a GlobalMobileProvider');
  }
  return context;
};

interface GlobalMobileProviderProps {
  children: React.ReactNode;
}

export const GlobalMobileProvider: React.FC<GlobalMobileProviderProps> = ({ children }) => {
  const { isMobile, isTablet, screenSize, orientation } = useMobileDetection();
  const { isOnline, pendingSync, addToSync } = useOfflineSupport();
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const [safeAreaInsets, setSafeAreaInsets] = useState({
    top: 0,
    bottom: 0,
    left: 0,
    right: 0
  });
  const [capabilities, setCapabilities] = useState({
    hasCamera: false,
    hasGeolocation: false,
    hasNotifications: false,
    hasBiometrics: false
  });

  const platformInfo = getPlatformInfo();

  useEffect(() => {
    // Initialize native capabilities
    const checkCapabilities = async () => {
      if (isNativeApp()) {
        try {
          // Check camera permission
          setCapabilities(prev => ({ ...prev, hasCamera: true }));
          
          // Check geolocation
          setCapabilities(prev => ({ ...prev, hasGeolocation: true }));
          
          // Check notifications
          const notificationPerm = await NativeFeatures.requestNotificationPermissions();
          setCapabilities(prev => ({ 
            ...prev, 
            hasNotifications: notificationPerm.receive === 'granted' 
          }));
        } catch (error) {
          console.warn('Error checking capabilities:', error);
        }
      } else {
        // Web capabilities
        setCapabilities({
          hasCamera: 'mediaDevices' in navigator && 'getUserMedia' in navigator.mediaDevices,
          hasGeolocation: 'geolocation' in navigator,
          hasNotifications: 'Notification' in window,
          hasBiometrics: false
        });
      }
    };

    checkCapabilities();
  }, []);

  useEffect(() => {
    // Keyboard visibility detection
    const handleViewportChange = () => {
      if (isMobile) {
        const vh = window.visualViewport?.height || window.innerHeight;
        const windowHeight = window.innerHeight;
        setKeyboardVisible(vh < windowHeight * 0.75);
      }
    };

    // Safe area detection
    const updateSafeArea = () => {
      const style = getComputedStyle(document.documentElement);
      setSafeAreaInsets({
        top: parseInt(style.getPropertyValue('--safe-area-inset-top') || '0'),
        bottom: parseInt(style.getPropertyValue('--safe-area-inset-bottom') || '0'),
        left: parseInt(style.getPropertyValue('--safe-area-inset-left') || '0'),
        right: parseInt(style.getPropertyValue('--safe-area-inset-right') || '0')
      });
    };

    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', handleViewportChange);
    }
    
    window.addEventListener('resize', handleViewportChange);
    window.addEventListener('orientationchange', updateSafeArea);
    
    updateSafeArea();

    return () => {
      if (window.visualViewport) {
        window.visualViewport.removeEventListener('resize', handleViewportChange);
      }
      window.removeEventListener('resize', handleViewportChange);
      window.removeEventListener('orientationchange', updateSafeArea);
    };
  }, [isMobile]);

  const requestPermissions = async () => {
    if (isNativeApp()) {
      try {
        await NativeFeatures.requestNotificationPermissions();
        // Update capabilities after permission request
        setCapabilities(prev => ({ ...prev, hasNotifications: true }));
      } catch (error) {
        console.warn('Error requesting permissions:', error);
      }
    } else {
      // Web permissions
      if ('Notification' in window) {
        await Notification.requestPermission();
      }
    }
  };

  const hapticFeedback = async (style: 'light' | 'medium' | 'heavy' = 'medium') => {
    await NativeFeatures.hapticFeedback(style);
  };

  const shareContent = async (content: { title: string; text: string; url?: string }) => {
    if (navigator.share) {
      try {
        await navigator.share(content);
      } catch (error) {
        console.log('Share cancelled or failed:', error);
      }
    } else {
      // Fallback: copy to clipboard
      const shareText = `${content.title}\n${content.text}${content.url ? '\n' + content.url : ''}`;
      await navigator.clipboard.writeText(shareText);
    }
  };

  const value: GlobalMobileState = {
    // Device information
    isMobile,
    isTablet,
    isNative: platformInfo.isNative,
    platform: platformInfo.platform,
    orientation,
    screenSize,
    
    // Connectivity
    isOnline,
    pendingSync,
    
    // Native capabilities
    ...capabilities,
    
    // UI state
    keyboardVisible,
    safeAreaInsets,
    
    // Actions
    requestPermissions,
    hapticFeedback,
    shareContent,
    addToSync
  };

  return (
    <GlobalMobileContext.Provider value={value}>
      {children}
    </GlobalMobileContext.Provider>
  );
};