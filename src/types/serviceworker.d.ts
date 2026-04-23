
// Type declarations for Web Background Synchronization API
interface SyncManager {
  register(tag: string): Promise<void>;
  getTags(): Promise<string[]>;
}

// Extend the existing ServiceWorkerRegistration interface
declare global {
  interface ServiceWorkerRegistration {
    readonly sync?: SyncManager;
  }
}

// Extend the global navigator interface to include service worker types
interface Navigator {
  serviceWorker: ServiceWorkerContainer;
}

declare global {
  interface Window {
    ServiceWorkerRegistration: {
      prototype: ServiceWorkerRegistration;
    };
  }
}

export {};
