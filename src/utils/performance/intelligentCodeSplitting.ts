// Intelligent Code Splitting System
// Routes-based lazy loading with priority and preloading

interface RouteConfig {
  path: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  preload?: boolean;
  dependencies?: string[];
  estimatedSize?: number;
}

interface LoadingStrategy {
  immediate: string[];
  preload: string[];
  lazy: string[];
  defer: string[];
}

class IntelligentCodeSplitter {
  private routeConfigs: Map<string, RouteConfig> = new Map();
  private loadedChunks: Set<string> = new Set();
  private preloadCache: Map<string, Promise<any>> = new Map();
  private intersectionObserver?: IntersectionObserver;

  constructor() {
    this.setupRouteConfigs();
    this.setupIntersectionObserver();
  }

  private setupRouteConfigs() {
    const configs: RouteConfig[] = [
      // Critical routes - load immediately
      { path: '/dashboard', priority: 'critical', preload: true },
      { path: '/app', priority: 'critical', preload: true },
      { path: '/', priority: 'critical', preload: true },
      
      // High priority - preload on idle
      { path: '/app/tools', priority: 'high', preload: true },
      { path: '/app/analytics', priority: 'high', preload: true },
      { path: '/app/workspace', priority: 'high', preload: true },
      
      // Medium priority - load when needed
      { path: '/app/tools/crm', priority: 'medium', dependencies: ['/app/tools'] },
      { path: '/app/tools/project-management', priority: 'medium', dependencies: ['/app/tools'] },
      { path: '/app/admin', priority: 'medium' },
      
      // Low priority - lazy load
      { path: '/super-admin', priority: 'low' },
      { path: '/internal', priority: 'low' },
      { path: '/website', priority: 'low' }
    ];

    configs.forEach(config => {
      this.routeConfigs.set(config.path, config);
    });
  }

  private setupIntersectionObserver() {
    if (!('IntersectionObserver' in window)) return;

    this.intersectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const link = entry.target as HTMLAnchorElement;
            const href = link.getAttribute('href');
            if (href) {
              this.preloadRoute(href);
            }
          }
        });
      },
      { rootMargin: '100px' }
    );
  }

  generateLoadingStrategy(): LoadingStrategy {
    const strategy: LoadingStrategy = {
      immediate: [],
      preload: [],
      lazy: [],
      defer: []
    };

    this.routeConfigs.forEach((config, path) => {
      switch (config.priority) {
        case 'critical':
          strategy.immediate.push(path);
          break;
        case 'high':
          if (config.preload) {
            strategy.preload.push(path);
          } else {
            strategy.lazy.push(path);
          }
          break;
        case 'medium':
          strategy.lazy.push(path);
          break;
        case 'low':
          strategy.defer.push(path);
          break;
      }
    });

    return strategy;
  }

  async preloadCriticalRoutes() {
    const strategy = this.generateLoadingStrategy();
    
    // Load critical routes immediately
    const criticalPromises = strategy.immediate.map(path => 
      this.loadRouteChunk(path)
    );

    await Promise.all(criticalPromises);

    // Preload high-priority routes during idle time
    if ('requestIdleCallback' in window) {
      requestIdleCallback(() => {
        strategy.preload.forEach(path => {
          this.preloadRoute(path);
        });
      });
    } else {
      setTimeout(() => {
        strategy.preload.forEach(path => {
          this.preloadRoute(path);
        });
      }, 1000);
    }
  }

  async preloadRoute(path: string): Promise<void> {
    if (this.preloadCache.has(path) || this.loadedChunks.has(path)) {
      return;
    }

    const config = this.routeConfigs.get(path);
    if (!config) return;

    // Load dependencies first
    if (config.dependencies) {
      await Promise.all(
        config.dependencies.map(dep => this.preloadRoute(dep))
      );
    }

    const loadPromise = this.loadRouteChunk(path);
    this.preloadCache.set(path, loadPromise);

    try {
      await loadPromise;
      this.loadedChunks.add(path);
    } catch (error) {
      console.warn(`Failed to preload route ${path}:`, error);
      this.preloadCache.delete(path);
    }
  }

  private async loadRouteChunk(path: string): Promise<any> {
    // Map routes to their actual component imports
    const routeMap: Record<string, () => Promise<any>> = {
      '/': () => Promise.resolve({ default: () => null }),
      '/dashboard': () => Promise.resolve({ default: () => null }),
      '/app': () => import('@/portals/AppPortal'),
      '/app/tools': () => Promise.resolve({ default: () => null }),
      '/app/analytics': () => Promise.resolve({ default: () => null }),
      '/app/workspace': () => Promise.resolve({ default: () => null }),
      '/app/tools/crm': () => import('@/pages/app/tools/CRMToolPage'),
      '/app/tools/project-management': () => import('@/pages/app/tools/project-management/ProjectManagement'),
      '/app/admin': () => import('@/portals/AppPortal'),
      '/super-admin': () => import('@/portals/SuperAdminPortal'),
      '/internal': () => import('@/portals/InternalPortal'),
      '/website': () => import('@/pages/website')
    };

    const loader = routeMap[path];
    if (!loader) {
      throw new Error(`No route loader found for ${path}`);
    }

    return loader();
  }

  observeLinks() {
    if (!this.intersectionObserver) return;

    // Observe all navigation links
    const links = document.querySelectorAll('a[href^="/"]');
    links.forEach(link => {
      this.intersectionObserver!.observe(link);
    });
  }

  // Smart preloading based on user behavior
  enableSmartPreloading() {
    let mouseMovementTimer: NodeJS.Timeout;
    let lastHoveredLink: string | null = null;

    document.addEventListener('mousemove', (e) => {
      clearTimeout(mouseMovementTimer);
      
      mouseMovementTimer = setTimeout(() => {
        const target = e.target as HTMLElement;
        const link = target.closest('a[href^="/"]') as HTMLAnchorElement;
        
        if (link && link.href !== lastHoveredLink) {
          lastHoveredLink = link.href;
          const pathname = new URL(link.href).pathname;
          this.preloadRoute(pathname);
        }
      }, 100);
    });

    // Preload on touch start for mobile
    document.addEventListener('touchstart', (e) => {
      const target = e.target as HTMLElement;
      const link = target.closest('a[href^="/"]') as HTMLAnchorElement;
      
      if (link) {
        const pathname = new URL(link.href).pathname;
        this.preloadRoute(pathname);
      }
    }, { passive: true });
  }

  // Network-aware loading
  enableNetworkAwareLoading() {
    if ('connection' in navigator) {
      const connection = (navigator as any).connection;
      
      const adjustStrategy = () => {
        const effectiveType = connection.effectiveType;
        const saveData = connection.saveData;

        if (saveData || effectiveType === 'slow-2g' || effectiveType === '2g') {
          // Disable preloading on slow connections
          this.routeConfigs.forEach((config, path) => {
            if (config.priority !== 'critical') {
              config.preload = false;
            }
          });
        } else if (effectiveType === '4g') {
          // Enable aggressive preloading on fast connections
          this.routeConfigs.forEach((config, path) => {
            if (config.priority === 'high' || config.priority === 'medium') {
              config.preload = true;
            }
          });
        }
      };

      adjustStrategy();
      connection.addEventListener('change', adjustStrategy);
    }
  }

  getLoadingStats() {
    return {
      totalRoutes: this.routeConfigs.size,
      loadedChunks: this.loadedChunks.size,
      preloadedRoutes: this.preloadCache.size,
      loadingStrategy: this.generateLoadingStrategy()
    };
  }
}

export const intelligentCodeSplitter = new IntelligentCodeSplitter();
export default intelligentCodeSplitter;