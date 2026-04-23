// Performance optimization utilities
import React from 'react';
import { scalabilityCache } from '@/utils/scalability/cacheManager';

// Code splitting and lazy loading utilities
export const createLazyComponent = <T extends React.ComponentType<any>>(
  importFn: () => Promise<{ default: T }>,
  fallback?: React.ComponentType
) => {
  const LazyComponent = React.lazy(importFn);
  
  return React.memo((props: React.ComponentProps<T>) => 
    React.createElement(
      React.Suspense,
      { 
        fallback: fallback 
          ? React.createElement(fallback) 
          : React.createElement('div', null, 'Loading...')
      },
      React.createElement(LazyComponent, props)
    )
  );
};

// Resource preloading
export class ResourcePreloader {
  private preloadedResources: Set<string> = new Set();
  
  preloadImage(src: string): Promise<void> {
    if (this.preloadedResources.has(src)) {
      return Promise.resolve();
    }
    
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        this.preloadedResources.add(src);
        resolve();
      };
      img.onerror = reject;
      img.src = src;
    });
  }
  
  preloadScript(src: string): Promise<void> {
    if (this.preloadedResources.has(src)) {
      return Promise.resolve();
    }
    
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.onload = () => {
        this.preloadedResources.add(src);
        resolve();
      };
      script.onerror = reject;
      script.src = src;
      document.head.appendChild(script);
    });
  }
  
  preloadCSS(href: string): Promise<void> {
    if (this.preloadedResources.has(href)) {
      return Promise.resolve();
    }
    
    return new Promise((resolve, reject) => {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.onload = () => {
        this.preloadedResources.add(href);
        resolve();
      };
      link.onerror = reject;
      link.href = href;
      document.head.appendChild(link);
    });
  }
}

// Compression utilities
export class CompressionManager {
  static async compressText(text: string): Promise<string> {
    if ('CompressionStream' in window) {
      const stream = new CompressionStream('gzip');
      const writer = stream.writable.getWriter();
      const reader = stream.readable.getReader();
      
      writer.write(new TextEncoder().encode(text));
      writer.close();
      
      const chunks: Uint8Array[] = [];
      let result = await reader.read();
      
      while (!result.done) {
        chunks.push(result.value);
        result = await reader.read();
      }
      
      const compressed = new Uint8Array(chunks.reduce((acc, chunk) => acc + chunk.length, 0));
      let offset = 0;
      for (const chunk of chunks) {
        compressed.set(chunk, offset);
        offset += chunk.length;
      }
      
      return btoa(String.fromCharCode(...compressed));
    }
    
    // Fallback for browsers without CompressionStream
    return btoa(text);
  }
  
  static async decompressText(compressedText: string): Promise<string> {
    if ('DecompressionStream' in window) {
      const compressed = Uint8Array.from(atob(compressedText), c => c.charCodeAt(0));
      const stream = new DecompressionStream('gzip');
      const writer = stream.writable.getWriter();
      const reader = stream.readable.getReader();
      
      writer.write(compressed);
      writer.close();
      
      const chunks: Uint8Array[] = [];
      let result = await reader.read();
      
      while (!result.done) {
        chunks.push(result.value);
        result = await reader.read();
      }
      
      const decompressed = new Uint8Array(chunks.reduce((acc, chunk) => acc + chunk.length, 0));
      let offset = 0;
      for (const chunk of chunks) {
        decompressed.set(chunk, offset);
        offset += chunk.length;
      }
      
      return new TextDecoder().decode(decompressed);
    }
    
    // Fallback
    return atob(compressedText);
  }
}

// PWA utilities
export class PWAManager {
  private registration: ServiceWorkerRegistration | null = null;
  
  async init(): Promise<void> {
    // Service Worker registration is now handled exclusively by VitePWA
    // This method now only sets up listeners on the VitePWA-managed SW
    if ('serviceWorker' in navigator) {
      try {
        this.registration = await navigator.serviceWorker.ready;
        
        // Check for updates on VitePWA-managed SW
        this.registration.addEventListener('updatefound', () => {
          const newWorker = this.registration!.installing;
          if (newWorker) {
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                // New content available
                this.notifyUpdate();
              }
            });
          }
        });
      } catch (error) {
        console.error('Service Worker setup failed:', error);
      }
    }
  }
  
  private notifyUpdate(): void {
    // Notify user about available update
    if (confirm('New version available! Reload to update?')) {
      window.location.reload();
    }
  }
  
  async requestPushPermission(): Promise<boolean> {
    if ('Notification' in window && 'serviceWorker' in navigator) {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    }
    return false;
  }
  
  async subscribeToPush(): Promise<PushSubscription | null> {
    if (this.registration) {
      try {
        const subscription = await (this.registration as any).pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: process.env.VITE_VAPID_PUBLIC_KEY
        });
        return subscription;
      } catch (error) {
        console.error('Push subscription failed:', error);
      }
    }
    return null;
  }
}

// Performance monitoring
export class PerformanceOptimizer {
  private metrics: Map<string, number[]> = new Map();
  
  measureTime<T>(name: string, fn: () => T): T;
  measureTime<T>(name: string, fn: () => Promise<T>): Promise<T>;
  measureTime<T>(name: string, fn: () => T | Promise<T>): T | Promise<T> {
    const start = performance.now();
    
    const result = fn();
    
    if (result instanceof Promise) {
      return result.finally(() => {
        this.recordMetric(name, performance.now() - start);
      });
    } else {
      this.recordMetric(name, performance.now() - start);
      return result;
    }
  }
  
  private recordMetric(name: string, value: number): void {
    if (!this.metrics.has(name)) {
      this.metrics.set(name, []);
    }
    
    const values = this.metrics.get(name)!;
    values.push(value);
    
    // Keep only last 100 measurements
    if (values.length > 100) {
      values.shift();
    }
  }
  
  getMetrics(): Record<string, { avg: number; min: number; max: number; count: number }> {
    const result: Record<string, any> = {};
    
    for (const [name, values] of this.metrics.entries()) {
      if (values.length > 0) {
        result[name] = {
          avg: values.reduce((sum, val) => sum + val, 0) / values.length,
          min: Math.min(...values),
          max: Math.max(...values),
          count: values.length
        };
      }
    }
    
    return result;
  }
  
  async optimizeImages(): Promise<void> {
    // Find all images on the page
    const images = document.querySelectorAll('img');
    
    for (const img of images) {
      // Add lazy loading
      if (!img.loading) {
        img.loading = 'lazy';
      }
      
      // Add responsive image attributes if missing
      if (!img.sizes && img.srcset) {
        img.sizes = '(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw';
      }
    }
  }
}

// Export instances
export const resourcePreloader = new ResourcePreloader();
export const pwaManager = new PWAManager();
export const performanceOptimizer = new PerformanceOptimizer();

// PWA auto-init disabled - VitePWA handles service worker registration
// pwaManager.init() is available for manual listener setup if needed
