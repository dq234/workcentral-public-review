// Advanced Performance Optimization Utilities

interface PerformanceMetrics {
  lcp: number;
  fid: number;
  cls: number;
  ttfb: number;
  fcp: number;
}

interface OptimizationStrategy {
  criticalResourcePreload: boolean;
  imageLazyLoading: boolean;
  codeSpitting: boolean;
  serviceWorker: boolean;
  resourceHints: boolean;
}

export class AdvancedPerformanceOptimizer {
  private metrics: Partial<PerformanceMetrics> = {};
  private strategy: OptimizationStrategy;
  private observers: PerformanceObserver[] = [];

  constructor(strategy: Partial<OptimizationStrategy> = {}) {
    this.strategy = {
      criticalResourcePreload: true,
      imageLazyLoading: true,
      codeSpitting: true,
      serviceWorker: true,
      resourceHints: true,
      ...strategy
    };
  }

  public async initialize(): Promise<void> {
    this.setupPerformanceObservers();
    
    if (this.strategy.criticalResourcePreload) {
      this.preloadCriticalResources();
    }
    
    if (this.strategy.imageLazyLoading) {
      this.setupIntelligentImageLoading();
    }
    
    if (this.strategy.resourceHints) {
      this.addResourceHints();
    }
    
    if (this.strategy.serviceWorker) {
      await this.registerAdvancedServiceWorker();
    }
  }

  private setupPerformanceObservers(): void {
    // Largest Contentful Paint Observer
    if ('PerformanceObserver' in window) {
      const lcpObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const lastEntry = entries[entries.length - 1];
        this.metrics.lcp = lastEntry.startTime;
        this.analyzeAndOptimize();
      });
      
      try {
        lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });
        this.observers.push(lcpObserver);
      } catch (error) {
        console.warn('LCP observer not supported');
      }

      // First Input Delay Observer
      const fidObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach((entry: any) => {
          this.metrics.fid = entry.processingStart - entry.startTime;
          this.analyzeAndOptimize();
        });
      });
      
      try {
        fidObserver.observe({ entryTypes: ['first-input'] });
        this.observers.push(fidObserver);
      } catch (error) {
        console.warn('FID observer not supported');
      }

      // Cumulative Layout Shift Observer
      let clsValue = 0;
      const clsObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach((entry: any) => {
          if (!entry.hadRecentInput) {
            clsValue += entry.value;
            this.metrics.cls = clsValue;
          }
        });
        this.analyzeAndOptimize();
      });
      
      try {
        clsObserver.observe({ entryTypes: ['layout-shift'] });
        this.observers.push(clsObserver);
      } catch (error) {
        console.warn('CLS observer not supported');
      }
    }
  }

  private preloadCriticalResources(): void {
    // Preload critical fonts
    const criticalFonts = [
      '/fonts/inter-var.woff2'
    ];
    
    criticalFonts.forEach(font => {
      const link = document.createElement('link');
      link.rel = 'preload';
      link.href = font;
      link.as = 'font';
      link.type = 'font/woff2';
      link.crossOrigin = 'anonymous';
      document.head.appendChild(link);
    });

    // Preload critical CSS
    const criticalCSS = [
      '/src/index.css'
    ];
    
    criticalCSS.forEach(css => {
      const link = document.createElement('link');
      link.rel = 'preload';
      link.href = css;
      link.as = 'style';
      document.head.appendChild(link);
    });

    // Preload hero images
    const heroImages = [
      '/assets/images/cfa91795-9618-427e-b166-5e6eafae9a07.png'
    ];
    
    heroImages.forEach(image => {
      const link = document.createElement('link');
      link.rel = 'preload';
      link.href = image;
      link.as = 'image';
      document.head.appendChild(link);
    });
  }

  private setupIntelligentImageLoading(): void {
    // Intelligent image loading based on viewport and network conditions
    const imageObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const img = entry.target as HTMLImageElement;
            
            // Load image with network-aware quality
            if (img.dataset.src) {
              const quality = this.getOptimalImageQuality();
              const src = img.dataset.src;
              
              // Add quality parameter if it's a remote image
              if (src.includes('http')) {
                const url = new URL(src);
                url.searchParams.set('quality', quality.toString());
                img.src = url.toString();
              } else {
                img.src = src;
              }
              
              img.removeAttribute('data-src');
              observer.unobserve(img);
            }
          }
        });
      },
      {
        rootMargin: '50px 0px',
        threshold: 0.1
      }
    );

    // Apply to all images with data-src
    const lazyImages = document.querySelectorAll('img[data-src]');
    lazyImages.forEach(img => imageObserver.observe(img));
  }

  private getOptimalImageQuality(): number {
    // Check connection quality
    const connection = (navigator as any).connection;
    if (connection) {
      if (connection.effectiveType === 'slow-2g' || connection.effectiveType === '2g') {
        return 60;
      }
      if (connection.effectiveType === '3g') {
        return 75;
      }
      if (connection.saveData) {
        return 70;
      }
    }
    return 85; // Default high quality
  }

  private addResourceHints(): void {
    // DNS prefetch for external domains
    const externalDomains = [
      'fonts.googleapis.com',
      'www.googletagmanager.com'
    ];
    
    externalDomains.forEach(domain => {
      const link = document.createElement('link');
      link.rel = 'dns-prefetch';
      link.href = `//${domain}`;
      document.head.appendChild(link);
    });

    // Preconnect to critical domains
    const criticalDomains = [
      'fonts.gstatic.com'
    ];
    
    criticalDomains.forEach(domain => {
      const link = document.createElement('link');
      link.rel = 'preconnect';
      link.href = `https://${domain}`;
      link.crossOrigin = 'anonymous';
      document.head.appendChild(link);
    });
  }

  private async registerAdvancedServiceWorker(): Promise<void> {
    // Service Worker registration is now handled exclusively by VitePWA
    // This method is kept for interface compatibility but does nothing
    // VitePWA manages SW lifecycle via registerType: 'autoUpdate'
  }

  private analyzeAndOptimize(): void {
    // Auto-optimization based on metrics
    if (this.metrics.lcp && this.metrics.lcp > 2500) {
      this.optimizeLCP();
    }
    
    if (this.metrics.fid && this.metrics.fid > 100) {
      this.optimizeFID();
    }
    
    if (this.metrics.cls && this.metrics.cls > 0.1) {
      this.optimizeCLS();
    }
  }

  private optimizeLCP(): void {
    // Remove unused CSS
    this.removeUnusedCSS();
    
    // Optimize images above the fold
    const heroImages = document.querySelectorAll('img[data-priority="high"]');
    heroImages.forEach(img => {
      if (!img.hasAttribute('fetchpriority')) {
        img.setAttribute('fetchpriority', 'high');
      }
    });
  }

  private optimizeFID(): void {
    // Defer non-critical JavaScript
    const nonCriticalScripts = document.querySelectorAll('script[data-priority="low"]');
    nonCriticalScripts.forEach(script => {
      if (!script.hasAttribute('defer')) {
        script.setAttribute('defer', '');
      }
    });
    
    // Break up long tasks using scheduler.postTask if available
    if ('scheduler' in window && 'postTask' in (window as any).scheduler) {
      this.breakUpLongTasks();
    }
  }

  private optimizeCLS(): void {
    // Add explicit dimensions to images without them
    const images = document.querySelectorAll('img:not([width]):not([height])');
    images.forEach(img => {
      (img as HTMLImageElement).style.aspectRatio = '16/9'; // Default aspect ratio
      (img as HTMLImageElement).style.width = '100%';
      (img as HTMLImageElement).style.height = 'auto';
    });
    
    // Reserve space for dynamic content
    const dynamicContainers = document.querySelectorAll('[data-dynamic-content]');
    dynamicContainers.forEach(container => {
      if (!(container as HTMLElement).style.minHeight) {
        (container as HTMLElement).style.minHeight = '200px';
      }
    });
  }

  private removeUnusedCSS(): void {
    // This would typically be done at build time, but can be done at runtime for dynamic content
    const stylesheets = Array.from(document.styleSheets);
    
    stylesheets.forEach(stylesheet => {
      try {
        const rules = Array.from(stylesheet.cssRules || []);
        rules.forEach((rule, index) => {
          if (rule.type === CSSRule.STYLE_RULE) {
            const styleRule = rule as CSSStyleRule;
            if (!document.querySelector(styleRule.selectorText)) {
              stylesheet.deleteRule(index);
            }
          }
        });
      } catch (error) {
        // Cross-origin stylesheets may throw errors
        console.warn('Cannot access stylesheet rules:', error);
      }
    });
  }

  private breakUpLongTasks(): void {
    // Use scheduler.postTask to break up long tasks
    const scheduler = (window as any).scheduler;
    
    // Example: Break up heavy DOM operations
    const heavyOperations = () => {
      scheduler.postTask(() => {
        // Chunk 1 of operation
      }, { priority: 'user-blocking' });
      
      scheduler.postTask(() => {
        // Chunk 2 of operation
      }, { priority: 'user-visible' });
    };
  }

  private notifyUserOfUpdate(): void {
    // Show user-friendly update notification
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('App Update Available', {
        body: 'A new version is available. Refresh to update.',
        icon: '/assets/images/cfa91795-9618-427e-b166-5e6eafae9a07.png'
      });
    }
  }

  public getMetrics(): Partial<PerformanceMetrics> {
    return { ...this.metrics };
  }

  public cleanup(): void {
    this.observers.forEach(observer => observer.disconnect());
    this.observers = [];
  }
}

// Export singleton instance
export const advancedOptimizer = new AdvancedPerformanceOptimizer();