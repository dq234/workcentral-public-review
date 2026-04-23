// Memory Leak Prevention System
// Comprehensive leak detection and prevention for React applications
import React from 'react';

interface LeakDetectionConfig {
  enableComponentTracking: boolean;
  enableEventListenerTracking: boolean;
  enableTimerTracking: boolean;
  enableObserverTracking: boolean;
  maxComponentInstances: number;
  memoryThreshold: number;
  reportingEnabled: boolean;
}

interface ComponentInstance {
  name: string;
  mountTime: number;
  props: any;
  unmounted: boolean;
}

interface LeakReport {
  type: 'component' | 'listener' | 'timer' | 'observer' | 'memory';
  description: string;
  count: number;
  impact: 'low' | 'medium' | 'high' | 'critical';
  timestamp: number;
  stackTrace?: string;
}

class MemoryLeakPrevention {
  private config: LeakDetectionConfig;
  private componentInstances: Map<string, ComponentInstance[]> = new Map();
  private eventListeners: Map<string, EventTarget[]> = new Map();
  private timers: Set<number> = new Set();
  private observers: Set<any> = new Set();
  private leakReports: LeakReport[] = [];
  private monitoringInterval?: NodeJS.Timeout;
  private originalMethods: Map<string, Function> = new Map();

  constructor(config: Partial<LeakDetectionConfig> = {}) {
    this.config = {
      enableComponentTracking: true,
      enableEventListenerTracking: true,
      enableTimerTracking: true,
      enableObserverTracking: true,
      maxComponentInstances: 50,
      memoryThreshold: 50 * 1024 * 1024, // 50MB
      reportingEnabled: true,
      ...config
    };

    this.initialize();
  }

  private initialize(): void {
    if (this.config.enableEventListenerTracking) {
      this.patchEventListeners();
    }

    if (this.config.enableTimerTracking) {
      this.patchTimers();
    }

    if (this.config.enableObserverTracking) {
      this.patchObservers();
    }

    this.startMemoryMonitoring();
    
    // Cleanup on page unload
    window.addEventListener('beforeunload', () => {
      this.cleanup();
    });

    console.log('🧠 Memory leak prevention system initialized');
  }

  private patchEventListeners(): void {
    const originalAddEventListener = EventTarget.prototype.addEventListener;
    const originalRemoveEventListener = EventTarget.prototype.removeEventListener;

    this.originalMethods.set('addEventListener', originalAddEventListener);
    this.originalMethods.set('removeEventListener', originalRemoveEventListener);

    EventTarget.prototype.addEventListener = function(
      type: string,
      listener: EventListenerOrEventListenerObject,
      options?: boolean | AddEventListenerOptions
    ) {
      // Track the listener
      const key = `${type}-${this.constructor.name}`;
      if (!this.leakPrevention) {
        this.leakPrevention = new Map();
      }
      
      if (!this.leakPrevention.has(key)) {
        this.leakPrevention.set(key, []);
      }
      
      this.leakPrevention.get(key).push({
        listener,
        options,
        addedAt: new Date(),
        stackTrace: new Error().stack
      });

      return originalAddEventListener.call(this, type, listener, options);
    };

    EventTarget.prototype.removeEventListener = function(
      type: string,
      listener: EventListenerOrEventListenerObject,
      options?: boolean | EventListenerOptions
    ) {
      // Untrack the listener
      const key = `${type}-${this.constructor.name}`;
      if (this.leakPrevention && this.leakPrevention.has(key)) {
        const listeners = this.leakPrevention.get(key);
        const index = listeners.findIndex((l: any) => l.listener === listener);
        if (index > -1) {
          listeners.splice(index, 1);
        }
      }

      return originalRemoveEventListener.call(this, type, listener, options);
    };
  }

  private patchTimers(): void {
    const originalSetTimeout = window.setTimeout;
    const originalSetInterval = window.setInterval;
    const originalClearTimeout = window.clearTimeout;
    const originalClearInterval = window.clearInterval;

    this.originalMethods.set('setTimeout', originalSetTimeout);
    this.originalMethods.set('setInterval', originalSetInterval);
    this.originalMethods.set('clearTimeout', originalClearTimeout);
    this.originalMethods.set('clearInterval', originalClearInterval);

    (window as any).setTimeout = (callback: Function, delay?: number, ...args: any[]) => {
      const id = originalSetTimeout.call(window, callback, delay, ...args);
      this.timers.add(id);
      return id;
    };

    (window as any).setInterval = (callback: Function, delay?: number, ...args: any[]) => {
      const id = originalSetInterval.call(window, callback, delay, ...args);
      this.timers.add(id);
      return id;
    };

    window.clearTimeout = (id?: number) => {
      if (id !== undefined) {
        this.timers.delete(id);
        originalClearTimeout.call(window, id);
      }
    };

    window.clearInterval = (id?: number) => {
      if (id !== undefined) {
        this.timers.delete(id);
        originalClearInterval.call(window, id);
      }
    };
  }

  private patchObservers(): void {
    // Patch IntersectionObserver
    if ('IntersectionObserver' in window) {
      const OriginalIntersectionObserver = window.IntersectionObserver;
      
      const self = this;
      window.IntersectionObserver = class extends OriginalIntersectionObserver {
        constructor(callback: IntersectionObserverCallback, options?: IntersectionObserverInit) {
          super(callback, options);
          self.observers.add(this);
        }

        disconnect() {
          super.disconnect();
          self.observers.delete(this);
        }
      };
    }

    // Patch MutationObserver
    if ('MutationObserver' in window) {
      const OriginalMutationObserver = window.MutationObserver;
      const self = this;
      
      window.MutationObserver = class extends OriginalMutationObserver {
        constructor(callback: MutationCallback) {
          super(callback);
          self.observers.add(this);
        }

        disconnect() {
          super.disconnect();
          self.observers.delete(this);
        }
      };
    }

    // Patch PerformanceObserver
    if ('PerformanceObserver' in window) {
      const OriginalPerformanceObserver = window.PerformanceObserver;
      const self = this;
      
      window.PerformanceObserver = class extends OriginalPerformanceObserver {
        constructor(callback: PerformanceObserverCallback) {
          super(callback);
          self.observers.add(this);
        }

        disconnect() {
          super.disconnect();
          self.observers.delete(this);
        }
      };
    }
  }

  private startMemoryMonitoring(): void {
    this.monitoringInterval = setInterval(() => {
      this.checkForLeaks();
      this.checkMemoryUsage();
    }, 30000); // Check every 30 seconds
  }

  private checkForLeaks(): void {
    // Check component instances
    if (this.config.enableComponentTracking) {
      this.componentInstances.forEach((instances, componentName) => {
        const activeInstances = instances.filter(instance => !instance.unmounted);
        
        if (activeInstances.length > this.config.maxComponentInstances) {
          this.reportLeak({
            type: 'component',
            description: `Too many instances of ${componentName}: ${activeInstances.length}`,
            count: activeInstances.length,
            impact: activeInstances.length > 100 ? 'critical' : 'high',
            timestamp: Date.now()
          });
        }
      });
    }

    // Check uncleaned timers
    if (this.config.enableTimerTracking && this.timers.size > 50) {
      this.reportLeak({
        type: 'timer',
        description: `Too many active timers: ${this.timers.size}`,
        count: this.timers.size,
        impact: this.timers.size > 100 ? 'critical' : 'high',
        timestamp: Date.now()
      });
    }

    // Check observers
    if (this.config.enableObserverTracking && this.observers.size > 20) {
      this.reportLeak({
        type: 'observer',
        description: `Too many active observers: ${this.observers.size}`,
        count: this.observers.size,
        impact: this.observers.size > 50 ? 'critical' : 'medium',
        timestamp: Date.now()
      });
    }

    // Check event listeners
    if (this.config.enableEventListenerTracking) {
      let totalListeners = 0;
      document.querySelectorAll('*').forEach((element: any) => {
        if (element.leakPrevention) {
          element.leakPrevention.forEach((listeners: any[]) => {
            totalListeners += listeners.length;
          });
        }
      });

      if (totalListeners > 200) {
        this.reportLeak({
          type: 'listener',
          description: `Too many event listeners: ${totalListeners}`,
          count: totalListeners,
          impact: totalListeners > 500 ? 'critical' : 'high',
          timestamp: Date.now()
        });
      }
    }
  }

  private checkMemoryUsage(): void {
    if ('memory' in performance) {
      const memory = (performance as any).memory;
      const usedMemory = memory.usedJSHeapSize;
      
      if (usedMemory > this.config.memoryThreshold) {
        this.reportLeak({
          type: 'memory',
          description: `High memory usage: ${(usedMemory / 1024 / 1024).toFixed(2)}MB`,
          count: usedMemory,
          impact: usedMemory > this.config.memoryThreshold * 2 ? 'critical' : 'high',
          timestamp: Date.now()
        });

        // Trigger garbage collection if possible
        if ('gc' in window) {
          (window as any).gc();
        }
      }
    }
  }

  private reportLeak(report: LeakReport): void {
    this.leakReports.push(report);
    
    if (this.config.reportingEnabled) {
      console.warn(`🚨 Memory leak detected: ${report.description}`, report);
      
      // Report to analytics
      if (window.gtag) {
        window.gtag('event', 'memory_leak', {
          event_category: 'Performance',
          event_label: `${report.type}-${report.impact}`,
          value: report.count
        });
      }

      // Show user notification for critical leaks
      if (report.impact === 'critical') {
        this.showCriticalLeakNotification(report);
      }
    }

    // Auto-cleanup for certain leak types
    this.autoCleanup(report);
  }

  private showCriticalLeakNotification(report: LeakReport): void {
    // This would integrate with your notification system
    console.error(`Critical memory leak detected: ${report.description}`);
    
    // Optionally show a user-facing notification
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('Performance Warning', {
        body: 'High memory usage detected. Consider refreshing the page.',
        icon: '/icon-warning.png'
      });
    }
  }

  private autoCleanup(report: LeakReport): void {
    switch (report.type) {
      case 'timer':
        // Clear some timers automatically
        const timerArray = Array.from(this.timers);
        timerArray.slice(0, 10).forEach(id => {
          clearTimeout(id);
          clearInterval(id);
          this.timers.delete(id);
        });
        break;

      case 'observer':
        // Disconnect some observers
        const observerArray = Array.from(this.observers);
        observerArray.slice(0, 5).forEach((observer: any) => {
          if (observer.disconnect) {
            observer.disconnect();
            this.observers.delete(observer);
          }
        });
        break;
    }
  }

  // Public API for React components
  trackComponent(componentName: string, props: any): () => void {
    if (!this.config.enableComponentTracking) {
      return () => {};
    }

    const instance: ComponentInstance = {
      name: componentName,
      mountTime: Date.now(),
      props: { ...props },
      unmounted: false
    };

    if (!this.componentInstances.has(componentName)) {
      this.componentInstances.set(componentName, []);
    }

    this.componentInstances.get(componentName)!.push(instance);

    // Return cleanup function
    return () => {
      instance.unmounted = true;
    };
  }

  // Utility for cleaning up resources
  createCleanupManager() {
    const resources: (() => void)[] = [];

    return {
      add: (cleanup: () => void) => {
        resources.push(cleanup);
      },
      
      cleanup: () => {
        resources.forEach(cleanup => {
          try {
            cleanup();
          } catch (error) {
            console.warn('Error during cleanup:', error);
          }
        });
        resources.length = 0;
      }
    };
  }

  // Force garbage collection
  forceGarbageCollection(): void {
    // Clear caches
    if ('caches' in window) {
      caches.keys().then(names => {
        names.forEach(name => {
          caches.delete(name);
        });
      });
    }

    // Clear some timers
    const timersToKeep = Math.min(this.timers.size, 20);
    const timersArray = Array.from(this.timers);
    timersArray.slice(timersToKeep).forEach(id => {
      clearTimeout(id);
      clearInterval(id);
      this.timers.delete(id);
    });

    // Trigger GC if available
    if ('gc' in window) {
      (window as any).gc();
    }

    console.log('🧹 Forced cleanup completed');
  }

  // Get current status
  getStatus() {
    const memoryInfo = 'memory' in performance ? (performance as any).memory : null;
    
    return {
      components: {
        total: Array.from(this.componentInstances.values()).reduce((sum, instances) => sum + instances.length, 0),
        active: Array.from(this.componentInstances.values()).reduce((sum, instances) => 
          sum + instances.filter(i => !i.unmounted).length, 0)
      },
      timers: this.timers.size,
      observers: this.observers.size,
      memory: memoryInfo ? {
        used: memoryInfo.usedJSHeapSize,
        total: memoryInfo.totalJSHeapSize,
        limit: memoryInfo.jsHeapSizeLimit
      } : null,
      leakReports: this.leakReports.length
    };
  }

  // Get recent leak reports
  getLeakReports(limit: number = 10): LeakReport[] {
    return this.leakReports
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, limit);
  }

  private cleanup(): void {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
    }

    // Restore original methods
    this.originalMethods.forEach((originalMethod, methodName) => {
      switch (methodName) {
        case 'addEventListener':
          EventTarget.prototype.addEventListener = originalMethod as any;
          break;
        case 'removeEventListener':
          EventTarget.prototype.removeEventListener = originalMethod as any;
          break;
        case 'setTimeout':
          window.setTimeout = originalMethod as any;
          break;
        case 'setInterval':
          window.setInterval = originalMethod as any;
          break;
        case 'clearTimeout':
          window.clearTimeout = originalMethod as any;
          break;
        case 'clearInterval':
          window.clearInterval = originalMethod as any;
          break;
      }
    });
  }
}

export const memoryLeakPrevention = new MemoryLeakPrevention();

// React hook for component tracking
export const useMemoryLeakPrevention = (componentName: string, props?: any) => {
  React.useEffect(() => {
    const cleanup = memoryLeakPrevention.trackComponent(componentName, props);
    return cleanup;
  }, [componentName]);

  // Return cleanup manager for manual resource management
  return React.useMemo(() => memoryLeakPrevention.createCleanupManager(), []);
};

export default memoryLeakPrevention;