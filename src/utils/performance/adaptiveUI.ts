// Adaptive UI System for Dynamic User Experience
export interface DeviceCapabilities {
  screenSize: 'small' | 'medium' | 'large' | 'xl';
  networkSpeed: 'slow' | 'medium' | 'fast';
  batteryLevel: number;
  isCharging: boolean;
  deviceMemory: number;
  hardwareConcurrency: number;
  reducedMotion: boolean;
  darkMode: boolean;
}

export interface AdaptiveConfig {
  enableBatteryOptimization: boolean;
  enableNetworkAdaptation: boolean;
  enablePerformanceScaling: boolean;
  enableAccessibilityAdaptation: boolean;
}

export class AdaptiveUISystem {
  private capabilities: DeviceCapabilities;
  private config: AdaptiveConfig;
  private adaptationCallbacks: Map<string, Function[]> = new Map();
  private observer: MutationObserver | null = null;

  constructor(config: Partial<AdaptiveConfig> = {}) {
    this.config = {
      enableBatteryOptimization: true,
      enableNetworkAdaptation: true,
      enablePerformanceScaling: true,
      enableAccessibilityAdaptation: true,
      ...config
    };

    this.capabilities = this.detectCapabilities();
    this.initialize();
  }

  private detectCapabilities(): DeviceCapabilities {
    return {
      screenSize: this.getScreenSize(),
      networkSpeed: this.getNetworkSpeed(),
      batteryLevel: 1, // Will be updated by battery API
      isCharging: true,
      deviceMemory: this.getDeviceMemory(),
      hardwareConcurrency: navigator.hardwareConcurrency || 4,
      reducedMotion: this.prefersReducedMotion(),
      darkMode: this.prefersDarkMode()
    };
  }

  private getScreenSize(): DeviceCapabilities['screenSize'] {
    const width = window.innerWidth;
    if (width < 640) return 'small';
    if (width < 1024) return 'medium';
    if (width < 1536) return 'large';
    return 'xl';
  }

  private getNetworkSpeed(): DeviceCapabilities['networkSpeed'] {
    if ('connection' in navigator) {
      const connection = (navigator as any).connection;
      const effectiveType = connection.effectiveType;
      
      if (effectiveType === 'slow-2g' || effectiveType === '2g') return 'slow';
      if (effectiveType === '3g') return 'medium';
      return 'fast';
    }
    return 'medium';
  }

  private getDeviceMemory(): number {
    if ('deviceMemory' in navigator) {
      return (navigator as any).deviceMemory;
    }
    return 4; // Default assumption
  }

  private prefersReducedMotion(): boolean {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  private prefersDarkMode(): boolean {
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  private async initialize(): Promise<void> {
    // Monitor battery status
    if (this.config.enableBatteryOptimization) {
      await this.monitorBattery();
    }

    // Monitor network changes
    if (this.config.enableNetworkAdaptation) {
      this.monitorNetwork();
    }

    // Monitor media query changes
    this.monitorMediaQueries();

    // Monitor DOM changes for performance scaling
    if (this.config.enablePerformanceScaling) {
      this.monitorDOMChanges();
    }

    // Apply initial adaptations
    this.applyAdaptations();
  }

  private async monitorBattery(): Promise<void> {
    if ('getBattery' in navigator) {
      try {
        const battery = await (navigator as any).getBattery();
        
        this.capabilities.batteryLevel = battery.level;
        this.capabilities.isCharging = battery.charging;

        battery.addEventListener('levelchange', () => {
          this.capabilities.batteryLevel = battery.level;
          this.applyBatteryOptimizations();
        });

        battery.addEventListener('chargingchange', () => {
          this.capabilities.isCharging = battery.charging;
          this.applyBatteryOptimizations();
        });
      } catch (error) {
        console.warn('Battery API not available:', error);
      }
    }
  }

  private monitorNetwork(): void {
    if ('connection' in navigator) {
      const connection = (navigator as any).connection;
      
      connection.addEventListener('change', () => {
        this.capabilities.networkSpeed = this.getNetworkSpeed();
        this.applyNetworkAdaptations();
      });
    }

    // Fallback: Monitor online/offline
    window.addEventListener('online', () => this.applyNetworkAdaptations());
    window.addEventListener('offline', () => this.applyNetworkAdaptations());
  }

  private monitorMediaQueries(): void {
    // Screen size changes
    const screenQueries = [
      '(max-width: 639px)',
      '(min-width: 640px) and (max-width: 1023px)',
      '(min-width: 1024px) and (max-width: 1535px)',
      '(min-width: 1536px)'
    ];

    screenQueries.forEach(query => {
      const mediaQuery = window.matchMedia(query);
      mediaQuery.addListener(() => {
        this.capabilities.screenSize = this.getScreenSize();
        this.applyScreenAdaptations();
      });
    });

    // Reduced motion preference
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    motionQuery.addListener(() => {
      this.capabilities.reducedMotion = motionQuery.matches;
      this.applyAccessibilityAdaptations();
    });

    // Dark mode preference
    const darkModeQuery = window.matchMedia('(prefers-color-scheme: dark)');
    darkModeQuery.addListener(() => {
      this.capabilities.darkMode = darkModeQuery.matches;
      this.applyThemeAdaptations();
    });
  }

  private monitorDOMChanges(): void {
    this.observer = new MutationObserver((mutations) => {
      const significantChanges = mutations.some(mutation => 
        mutation.type === 'childList' && mutation.addedNodes.length > 0
      );

      if (significantChanges) {
        this.throttledPerformanceCheck();
      }
    });

    this.observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: false
    });
  }

  private throttledPerformanceCheck = this.throttle(() => {
    this.checkPerformanceAndAdapt();
  }, 1000);

  private throttle(func: Function, delay: number): Function {
    let timeoutId: number | null = null;
    return (...args: any[]) => {
      if (timeoutId) clearTimeout(timeoutId);
      timeoutId = window.setTimeout(() => func.apply(this, args), delay);
    };
  }

  private checkPerformanceAndAdapt(): void {
    if ('performance' in window && 'memory' in (performance as any)) {
      const memory = (performance as any).memory;
      const memoryUsage = memory.usedJSHeapSize / memory.jsHeapSizeLimit;

      if (memoryUsage > 0.8) {
        this.applyPerformanceOptimizations();
      }
    }
  }

  private applyAdaptations(): void {
    this.applyBatteryOptimizations();
    this.applyNetworkAdaptations();
    this.applyScreenAdaptations();
    this.applyAccessibilityAdaptations();
    this.applyThemeAdaptations();
  }

  private applyBatteryOptimizations(): void {
    if (!this.config.enableBatteryOptimization) return;

    const lowBattery = this.capabilities.batteryLevel < 0.2 && !this.capabilities.isCharging;
    
    if (lowBattery) {
      this.triggerAdaptation('battery-low', {
        disableAnimations: true,
        reduceBackgroundTasks: true,
        minimizeNetworkRequests: true
      });
    } else {
      this.triggerAdaptation('battery-normal', {
        enableAnimations: !this.capabilities.reducedMotion,
        enableBackgroundTasks: true,
        enableNetworkRequests: true
      });
    }
  }

  private applyNetworkAdaptations(): void {
    if (!this.config.enableNetworkAdaptation) return;

    const adaptations = {
      slow: {
        reduceImageQuality: true,
        disableAutoplay: true,
        enableDataSaver: true,
        prioritizeCriticalContent: true
      },
      medium: {
        reduceImageQuality: false,
        disableAutoplay: true,
        enableDataSaver: false,
        prioritizeCriticalContent: true
      },
      fast: {
        reduceImageQuality: false,
        disableAutoplay: false,
        enableDataSaver: false,
        prioritizeCriticalContent: false
      }
    };

    this.triggerAdaptation('network-change', adaptations[this.capabilities.networkSpeed]);
  }

  private applyScreenAdaptations(): void {
    const adaptations = {
      small: {
        simplifyLayout: true,
        reduceVisualComplexity: true,
        prioritizeTouchTargets: true,
        hideNonEssentialElements: true
      },
      medium: {
        simplifyLayout: false,
        reduceVisualComplexity: false,
        prioritizeTouchTargets: true,
        hideNonEssentialElements: false
      },
      large: {
        simplifyLayout: false,
        reduceVisualComplexity: false,
        prioritizeTouchTargets: false,
        hideNonEssentialElements: false
      },
      xl: {
        simplifyLayout: false,
        reduceVisualComplexity: false,
        prioritizeTouchTargets: false,
        hideNonEssentialElements: false
      }
    };

    this.triggerAdaptation('screen-change', adaptations[this.capabilities.screenSize]);
  }

  private applyAccessibilityAdaptations(): void {
    if (!this.config.enableAccessibilityAdaptation) return;

    if (this.capabilities.reducedMotion) {
      this.triggerAdaptation('accessibility-motion', {
        disableAnimations: true,
        disableParallax: true,
        disableAutoplay: true
      });
    }
  }

  private applyThemeAdaptations(): void {
    this.triggerAdaptation('theme-change', {
      darkMode: this.capabilities.darkMode
    });
  }

  private applyPerformanceOptimizations(): void {
    if (!this.config.enablePerformanceScaling) return;

    this.triggerAdaptation('performance-optimization', {
      virtualizeScroll: true,
      lazyLoadImages: true,
      reduceRenderComplexity: true,
      deferNonCriticalScripts: true
    });
  }

  private triggerAdaptation(type: string, data: any): void {
    const callbacks = this.adaptationCallbacks.get(type) || [];
    callbacks.forEach(callback => callback(data));

    // Dispatch global event
    const event = new CustomEvent('adaptive-ui-change', {
      detail: { type, data, capabilities: this.capabilities }
    });
    document.dispatchEvent(event);
  }

  // Public API
  onAdaptation(type: string, callback: Function): void {
    if (!this.adaptationCallbacks.has(type)) {
      this.adaptationCallbacks.set(type, []);
    }
    this.adaptationCallbacks.get(type)!.push(callback);
  }

  getCapabilities(): DeviceCapabilities {
    return { ...this.capabilities };
  }

  updateConfig(newConfig: Partial<AdaptiveConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }

  // Utility methods for components
  shouldReduceAnimations(): boolean {
    return this.capabilities.reducedMotion || 
           (this.capabilities.batteryLevel < 0.2 && !this.capabilities.isCharging);
  }

  shouldOptimizeImages(): boolean {
    return this.capabilities.networkSpeed === 'slow' || 
           (this.capabilities.batteryLevel < 0.3 && !this.capabilities.isCharging);
  }

  shouldSimplifyLayout(): boolean {
    return this.capabilities.screenSize === 'small' || 
           this.capabilities.deviceMemory < 2;
  }

  destroy(): void {
    if (this.observer) {
      this.observer.disconnect();
    }
    this.adaptationCallbacks.clear();
  }
}

export const adaptiveUI = new AdaptiveUISystem();
export default adaptiveUI;