// Critical Resource Preloader
// Intelligent preloading of critical assets based on priority and user context

interface CriticalResource {
  url: string;
  type: 'script' | 'style' | 'font' | 'image' | 'fetch';
  priority: 'critical' | 'high' | 'medium' | 'low';
  condition?: () => boolean;
  crossorigin?: boolean;
  integrity?: string;
}

interface PreloadOptions {
  enableNetworkAware?: boolean;
  enableUserContextAware?: boolean;
  maxConcurrentPreloads?: number;
  enableProgressiveLoading?: boolean;
}

class CriticalResourcePreloader {
  private resources: CriticalResource[] = [];
  private preloadedResources: Set<string> = new Set();
  private preloadQueue: CriticalResource[] = [];
  private activePreloads = 0;
  private maxConcurrentPreloads = 6;
  private networkQuality: 'slow' | 'medium' | 'fast' = 'medium';

  constructor(options: PreloadOptions = {}) {
    this.maxConcurrentPreloads = options.maxConcurrentPreloads || 6;
    this.setupCriticalResources();
    
    if (options.enableNetworkAware) {
      this.enableNetworkAwarePreloading();
    }
    
    if (options.enableUserContextAware) {
      this.enableUserContextAwarePreloading();
    }
    
    if (options.enableProgressiveLoading) {
      this.enableProgressiveLoading();
    }
  }

  private setupCriticalResources() {
    this.resources = [
      // Critical fonts
      {
        url: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap',
        type: 'style',
        priority: 'critical',
        crossorigin: true
      },
      
      // Critical icons
      {
        url: '/icons/sprite.svg',
        type: 'fetch',
        priority: 'critical'
      },
      
      // Dashboard assets (contextual)
      {
        url: '/api/dashboard/initial-data',
        type: 'fetch',
        priority: 'high',
        condition: () => window.location.pathname.includes('/dashboard') || window.location.pathname.includes('/app')
      },
      
      // User avatar (contextual)
      {
        url: '/api/user/avatar',
        type: 'image',
        priority: 'high',
        condition: () => this.isUserLoggedIn()
      },
      
      // Analytics scripts (deferred for non-critical pages)
      {
        url: '/js/analytics.js',
        type: 'script',
        priority: 'medium',
        condition: () => !window.location.pathname.includes('/app/admin')
      },
      
      // Heavy components (lazy loaded)
      {
        url: '/js/chart-components.js',
        type: 'script',
        priority: 'low',
        condition: () => window.location.pathname.includes('/analytics')
      }
    ];
  }

  async preloadCriticalResources(): Promise<void> {
    // Filter resources based on conditions and network quality
    const resourcesToPreload = this.resources.filter(resource => {
      // Check condition
      if (resource.condition && !resource.condition()) {
        return false;
      }
      
      // Network-aware filtering
      if (this.networkQuality === 'slow' && resource.priority === 'low') {
        return false;
      }
      
      if (this.networkQuality === 'medium' && resource.priority === 'low') {
        return false;
      }
      
      return true;
    });

    // Sort by priority
    const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
    resourcesToPreload.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

    // Add to queue
    this.preloadQueue.push(...resourcesToPreload);
    
    // Start processing queue
    this.processPreloadQueue();
  }

  private async processPreloadQueue(): Promise<void> {
    while (this.preloadQueue.length > 0 && this.activePreloads < this.maxConcurrentPreloads) {
      const resource = this.preloadQueue.shift();
      if (!resource || this.preloadedResources.has(resource.url)) continue;

      this.activePreloads++;
      this.preloadResource(resource).finally(() => {
        this.activePreloads--;
        this.processPreloadQueue(); // Continue processing
      });
    }
  }

  private async preloadResource(resource: CriticalResource): Promise<void> {
    if (this.preloadedResources.has(resource.url)) return;

    try {
      switch (resource.type) {
        case 'style':
          await this.preloadStylesheet(resource);
          break;
        case 'script':
          await this.preloadScript(resource);
          break;
        case 'font':
          await this.preloadFont(resource);
          break;
        case 'image':
          await this.preloadImage(resource);
          break;
        case 'fetch':
          await this.preloadData(resource);
          break;
      }

      this.preloadedResources.add(resource.url);
      console.log(`✅ Preloaded ${resource.type}: ${resource.url}`);
    } catch (error) {
      console.warn(`❌ Failed to preload ${resource.type}: ${resource.url}`, error);
    }
  }

  private preloadStylesheet(resource: CriticalResource): Promise<void> {
    return new Promise((resolve, reject) => {
      const link = document.createElement('link');
      link.rel = 'preload';
      link.as = 'style';
      link.href = resource.url;
      
      if (resource.crossorigin) {
        link.crossOrigin = 'anonymous';
      }
      
      if (resource.integrity) {
        link.integrity = resource.integrity;
      }

      link.onload = () => resolve();
      link.onerror = () => reject(new Error(`Failed to preload stylesheet: ${resource.url}`));
      
      document.head.appendChild(link);
      
      // Also add the actual stylesheet
      const styleLink = document.createElement('link');
      styleLink.rel = 'stylesheet';
      styleLink.href = resource.url;
      if (resource.crossorigin) styleLink.crossOrigin = 'anonymous';
      document.head.appendChild(styleLink);
    });
  }

  private preloadScript(resource: CriticalResource): Promise<void> {
    return new Promise((resolve, reject) => {
      const link = document.createElement('link');
      link.rel = 'preload';
      link.as = 'script';
      link.href = resource.url;
      
      if (resource.crossorigin) {
        link.crossOrigin = 'anonymous';
      }

      link.onload = () => resolve();
      link.onerror = () => reject(new Error(`Failed to preload script: ${resource.url}`));
      
      document.head.appendChild(link);
    });
  }

  private preloadFont(resource: CriticalResource): Promise<void> {
    return new Promise((resolve, reject) => {
      const link = document.createElement('link');
      link.rel = 'preload';
      link.as = 'font';
      link.type = 'font/woff2';
      link.href = resource.url;
      link.crossOrigin = 'anonymous';

      link.onload = () => resolve();
      link.onerror = () => reject(new Error(`Failed to preload font: ${resource.url}`));
      
      document.head.appendChild(link);
    });
  }

  private preloadImage(resource: CriticalResource): Promise<void> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve();
      img.onerror = () => reject(new Error(`Failed to preload image: ${resource.url}`));
      img.src = resource.url;
    });
  }

  private async preloadData(resource: CriticalResource): Promise<void> {
    try {
      const response = await fetch(resource.url, {
        method: 'HEAD', // Just check if resource exists
        mode: 'cors',
        credentials: 'same-origin'
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
    } catch (error) {
      throw new Error(`Failed to preload data: ${resource.url}`);
    }
  }

  private enableNetworkAwarePreloading(): void {
    if ('connection' in navigator) {
      const connection = (navigator as any).connection;
      
      const updateNetworkQuality = () => {
        const effectiveType = connection.effectiveType;
        const saveData = connection.saveData;

        if (saveData || effectiveType === 'slow-2g' || effectiveType === '2g') {
          this.networkQuality = 'slow';
          this.maxConcurrentPreloads = 2;
        } else if (effectiveType === '3g') {
          this.networkQuality = 'medium';
          this.maxConcurrentPreloads = 4;
        } else {
          this.networkQuality = 'fast';
          this.maxConcurrentPreloads = 8;
        }
      };

      updateNetworkQuality();
      connection.addEventListener('change', updateNetworkQuality);
    }
  }

  private enableUserContextAwarePreloading(): void {
    // SECURITY FIX (P0-2): Removed localStorage.getItem('user-role') usage.
    // Resource preloading must NOT make authorization decisions from spoofable sources.
    // Only use URL-based heuristics for performance optimization (non-security).
    
    // Preload based on current URL context only (no role checks)
    if (window.location.pathname.includes('/analytics')) {
      this.resources.push({
        url: '/js/advanced-charts.js',
        type: 'script',
        priority: 'high'
      });
    }
    
    if (window.location.pathname.includes('/app/admin') || window.location.pathname.includes('/internal')) {
      this.resources.push({
        url: '/js/admin-components.js',
        type: 'script',
        priority: 'high'
      });
    }
  }

  private enableProgressiveLoading(): void {
    // Start with critical resources, then progressively load others
    const criticalResources = this.resources.filter(r => r.priority === 'critical');
    const highPriorityResources = this.resources.filter(r => r.priority === 'high');
    const mediumPriorityResources = this.resources.filter(r => r.priority === 'medium');

    // Load critical first
    this.preloadQueue.push(...criticalResources);
    
    // Schedule high priority during idle time
    if ('requestIdleCallback' in window) {
      requestIdleCallback(() => {
        this.preloadQueue.push(...highPriorityResources);
        this.processPreloadQueue();
      });
      
      // Schedule medium priority after a delay
      setTimeout(() => {
        requestIdleCallback(() => {
          this.preloadQueue.push(...mediumPriorityResources);
          this.processPreloadQueue();
        });
      }, 2000);
    }
  }

  private isUserLoggedIn(): boolean {
    // Check if user is authenticated
    return document.cookie.includes('auth-token') || localStorage.getItem('auth-token') !== null;
  }

  // SECURITY FIX (P0-2): getUserRole removed entirely.
  // localStorage-based role checks are spoofable and must never be used
  // for any decision, including resource preloading priorities.

  private getNavigationHistory(): string[] {
    // Get user's navigation history from analytics or storage
    const history = localStorage.getItem('navigation-history');
    return history ? JSON.parse(history) : [];
  }

  // Public methods
  addResource(resource: CriticalResource): void {
    this.resources.push(resource);
  }

  getPreloadStats() {
    return {
      totalResources: this.resources.length,
      preloadedResources: this.preloadedResources.size,
      activePreloads: this.activePreloads,
      queueLength: this.preloadQueue.length,
      networkQuality: this.networkQuality
    };
  }

  // Manual preload trigger
  async preloadResourceByUrl(url: string): Promise<void> {
    const resource = this.resources.find(r => r.url === url);
    if (resource && !this.preloadedResources.has(url)) {
      await this.preloadResource(resource);
    }
  }
}

export const criticalResourcePreloader = new CriticalResourcePreloader({
  enableNetworkAware: true,
  enableUserContextAware: true,
  enableProgressiveLoading: true,
  maxConcurrentPreloads: 6
});

export default criticalResourcePreloader;