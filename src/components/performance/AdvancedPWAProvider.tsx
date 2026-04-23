
import React, { createContext, useContext, useEffect, useState } from 'react';
import { AdvancedServiceWorker } from './AdvancedServiceWorker';
import { OfflineBanner } from './OfflineBanner';
import { BackgroundSync } from './BackgroundSync';
import { BundleOptimizer } from './BundleOptimizer';
import { useOfflineSupport } from '@/hooks/useOfflineSupport';

interface PWAContextType {
  isOnline: boolean;
  pendingSync: number;
  installPrompt: any;
  canInstall: boolean;
  addToSync: (action: string, data: any) => string;
}

const PWAContext = createContext<PWAContextType | undefined>(undefined);

export const usePWA = () => {
  const context = useContext(PWAContext);
  if (!context) {
    throw new Error('usePWA must be used within a PWAProvider');
  }
  return context;
};

interface AdvancedPWAProviderProps {
  children: React.ReactNode;
}

export const AdvancedPWAProvider: React.FC<AdvancedPWAProviderProps> = ({ children }) => {
  const offlineSupport = useOfflineSupport();
  const [installPrompt, setInstallPrompt] = useState<any>(null);
  const [canInstall, setCanInstall] = useState(false);

  useEffect(() => {
    // Handle install prompt
    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setInstallPrompt(e);
      setCanInstall(true);
    };

    // Handle app installed
    const handleAppInstalled = () => {
      setCanInstall(false);
      setInstallPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const contextValue: PWAContextType = {
    isOnline: offlineSupport.isOnline,
    pendingSync: offlineSupport.pendingSync,
    installPrompt,
    canInstall,
    addToSync: offlineSupport.addToSync
  };

  return (
    <PWAContext.Provider value={contextValue}>
      <AdvancedServiceWorker />
      <BundleOptimizer />
      <BackgroundSync />
      <OfflineBanner />
      {children}
    </PWAContext.Provider>
  );
};
