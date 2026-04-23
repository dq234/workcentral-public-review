// PWA installation utilities
export interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

let deferredPrompt: BeforeInstallPromptEvent | null = null;

export const initPWA = () => {
  // Listen for beforeinstallprompt event
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e as BeforeInstallPromptEvent;
    console.log('PWA install prompt ready');
  });

  // Listen for app installed
  window.addEventListener('appinstalled', () => {
    console.log('PWA installed successfully');
    deferredPrompt = null;
  });
};

export const canInstallPWA = (): boolean => {
  return deferredPrompt !== null;
};

export const installPWA = async (): Promise<boolean> => {
  if (!deferredPrompt) {
    console.log('PWA install prompt not available');
    return false;
  }

  try {
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    
    if (outcome === 'accepted') {
      console.log('User accepted PWA installation');
      return true;
    } else {
      console.log('User dismissed PWA installation');
      return false;
    }
  } catch (error) {
    console.error('Error installing PWA:', error);
    return false;
  } finally {
    deferredPrompt = null;
  }
};

export const isStandalone = (): boolean => {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as any).standalone === true ||
    document.referrer.includes('android-app://')
  );
};

export const isPWAInstallable = (): boolean => {
  // Check if running in a browser that supports PWA
  return (
    'serviceWorker' in navigator &&
    'PushManager' in window &&
    !isStandalone()
  );
};
