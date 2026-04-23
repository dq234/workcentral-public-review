import React, { createContext, useContext, useEffect, useState } from 'react';
import { useGlobalMobile } from './GlobalMobileProvider';
import { toast } from 'sonner';

interface PWAState {
  isInstallable: boolean;
  isInstalled: boolean;
  canInstall: boolean;
  isStandalone: boolean;
  installPrompt: any;
  updateAvailable: boolean;
  
  // Actions
  promptInstall: () => Promise<boolean>;
  dismissInstall: () => void;
  updateApp: () => void;
  shareApp: () => Promise<void>;
}

const PWAContext = createContext<PWAState | undefined>(undefined);

export const usePWA = () => {
  const context = useContext(PWAContext);
  if (!context) {
    throw new Error('usePWA must be used within an EnhancedPWAProvider');
  }
  return context;
};

interface EnhancedPWAProviderProps {
  children: React.ReactNode;
}

export const EnhancedPWAProvider: React.FC<EnhancedPWAProviderProps> = ({ children }) => {
  const { shareContent, isNative } = useGlobalMobile();
  const [installPrompt, setInstallPrompt] = useState<any>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [updateAvailable, setUpdateAvailable] = useState(false);
  
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
  const canInstall = !!installPrompt && !isNative;
  const isInstallable = !isNative && !isStandalone;

  useEffect(() => {
    // Handle install prompt
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e);
    };

    // Handle app installed
    const handleAppInstalled = () => {
      setIsInstalled(true);
      setInstallPrompt(null);
      toast.success('App installed successfully!');
    };

    // Service Worker registration handled by VitePWA - listen for updates only
    const setupServiceWorkerListeners = () => {
      if ('serviceWorker' in navigator) {
        // Listen for updates from VitePWA-managed service worker
        navigator.serviceWorker.ready.then((registration) => {
          registration.addEventListener('updatefound', () => {
            const newWorker = registration.installing;
            if (newWorker) {
              newWorker.addEventListener('statechange', () => {
                if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                  setUpdateAvailable(true);
                  toast.info('New version available', {
                    description: 'Click to update the app',
                    action: {
                      label: 'Update',
                      onClick: () => updateApp()
                    },
                    duration: 10000
                  });
                }
              });
            }
          });
        });

        // Listen for messages from service worker
        navigator.serviceWorker.addEventListener('message', (event) => {
          if (event.data?.type === 'CACHE_UPDATED') {
            toast.success('App updated successfully!');
            setUpdateAvailable(false);
          }
        });
      }
    };

    // Set up offline caching strategy
    const setupOfflineCaching = () => {
      if ('serviceWorker' in navigator && 'caches' in window) {
        // Cache critical resources
        const criticalResources = [
          '/',
          '/manifest.json',
          '/offline.html'
        ];

        caches.open('critical-v1').then(cache => {
          cache.addAll(criticalResources);
        });
      }
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    
    setupServiceWorkerListeners();
    setupOfflineCaching();

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const promptInstall = async (): Promise<boolean> => {
    if (!installPrompt) return false;

    try {
      const result = await installPrompt.prompt();
      const userChoice = await result.userChoice;
      
      if (userChoice === 'accepted') {
        setInstallPrompt(null);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Install prompt failed:', error);
      return false;
    }
  };

  const dismissInstall = () => {
    setInstallPrompt(null);
  };

  const updateApp = () => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistration().then(registration => {
        if (registration?.waiting) {
          registration.waiting.postMessage({ type: 'SKIP_WAITING' });
          window.location.reload();
        }
      });
    }
  };

  const shareApp = async () => {
    await shareContent({
      title: 'WorkCentral',
      text: 'Check out this amazing learning platform!',
      url: window.location.origin
    });
  };

  const value: PWAState = {
    isInstallable,
    isInstalled,
    canInstall,
    isStandalone,
    installPrompt,
    updateAvailable,
    
    promptInstall,
    dismissInstall,
    updateApp,
    shareApp
  };

  return (
    <PWAContext.Provider value={value}>
      {children}
    </PWAContext.Provider>
  );
};