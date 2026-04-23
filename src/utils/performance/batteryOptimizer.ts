// Battery Usage Optimizer
// Intelligent performance adjustments based on battery status and device capabilities

interface BatteryInfo {
  level: number;
  charging: boolean;
  chargingTime: number;
  dischargingTime: number;
}

interface PerformanceProfile {
  name: 'high_performance' | 'balanced' | 'power_saver' | 'critical_battery';
  animationsEnabled: boolean;
  backgroundSyncInterval: number;
  imageQuality: number;
  maxConcurrentRequests: number;
  cacheAggressiveness: number;
  pollingInterval: number;
  enableHeavyComponents: boolean;
}

interface DeviceCapabilities {
  deviceMemory: number;
  hardwareConcurrency: number;
  maxTouchPoints: number;
  effectiveConnectionType: string;
  saveData: boolean;
}

class BatteryOptimizer {
  private battery: any = null;
  private currentProfile: PerformanceProfile;
  private deviceCapabilities: DeviceCapabilities;
  private optimizationCallbacks: ((profile: PerformanceProfile) => void)[] = [];
  private monitoringInterval?: NodeJS.Timeout;

  constructor() {
    this.deviceCapabilities = this.getDeviceCapabilities();
    this.currentProfile = this.getDefaultProfile();
    this.initialize();
  }

  private async initialize(): Promise<void> {
    try {
      // Get battery API if available
      if ('getBattery' in navigator) {
        this.battery = await (navigator as any).getBattery();
        this.setupBatteryMonitoring();
      }

      // Initial optimization
      this.optimizeForCurrentConditions();
      
      // Start monitoring
      this.startPerformanceMonitoring();
      
      console.log('🔋 Battery optimizer initialized');
    } catch (error) {
      console.warn('Battery API not available, using device-based optimizations:', error);
      this.optimizeForDevice();
    }
  }

  private getDeviceCapabilities(): DeviceCapabilities {
    const nav = navigator as any;
    
    return {
      deviceMemory: nav.deviceMemory || 4, // Default to 4GB
      hardwareConcurrency: nav.hardwareConcurrency || 4,
      maxTouchPoints: nav.maxTouchPoints || 0,
      effectiveConnectionType: nav.connection?.effectiveType || '4g',
      saveData: nav.connection?.saveData || false
    };
  }

  private getDefaultProfile(): PerformanceProfile {
    const { deviceMemory, hardwareConcurrency } = this.deviceCapabilities;
    
    // Determine profile based on device capabilities
    if (deviceMemory >= 8 && hardwareConcurrency >= 8) {
      return this.profiles.high_performance;
    } else if (deviceMemory >= 4 && hardwareConcurrency >= 4) {
      return this.profiles.balanced;
    } else {
      return this.profiles.power_saver;
    }
  }

  private profiles: Record<string, PerformanceProfile> = {
    high_performance: {
      name: 'high_performance',
      animationsEnabled: true,
      backgroundSyncInterval: 30000, // 30 seconds
      imageQuality: 95,
      maxConcurrentRequests: 8,
      cacheAggressiveness: 100,
      pollingInterval: 5000,
      enableHeavyComponents: true
    },
    balanced: {
      name: 'balanced',
      animationsEnabled: true,
      backgroundSyncInterval: 60000, // 1 minute
      imageQuality: 85,
      maxConcurrentRequests: 6,
      cacheAggressiveness: 75,
      pollingInterval: 10000,
      enableHeavyComponents: true
    },
    power_saver: {
      name: 'power_saver',
      animationsEnabled: false,
      backgroundSyncInterval: 300000, // 5 minutes
      imageQuality: 70,
      maxConcurrentRequests: 3,
      cacheAggressiveness: 50,
      pollingInterval: 30000,
      enableHeavyComponents: false
    },
    critical_battery: {
      name: 'critical_battery',
      animationsEnabled: false,
      backgroundSyncInterval: 600000, // 10 minutes
      imageQuality: 60,
      maxConcurrentRequests: 2,
      cacheAggressiveness: 25,
      pollingInterval: 60000,
      enableHeavyComponents: false
    }
  };

  private setupBatteryMonitoring(): void {
    if (!this.battery) return;

    const updateProfile = () => {
      const batteryInfo: BatteryInfo = {
        level: this.battery.level,
        charging: this.battery.charging,
        chargingTime: this.battery.chargingTime,
        dischargingTime: this.battery.dischargingTime
      };

      this.optimizeForBattery(batteryInfo);
    };

    // Listen for battery events
    this.battery.addEventListener('chargingchange', updateProfile);
    this.battery.addEventListener('levelchange', updateProfile);
    this.battery.addEventListener('chargingtimechange', updateProfile);
    this.battery.addEventListener('dischargingtimechange', updateProfile);

    // Initial update
    updateProfile();
  }

  private optimizeForBattery(batteryInfo: BatteryInfo): void {
    let targetProfile: PerformanceProfile;

    if (batteryInfo.charging) {
      // When charging, we can be more aggressive
      targetProfile = this.profiles.high_performance;
    } else if (batteryInfo.level > 0.5) {
      // Good battery level
      targetProfile = this.profiles.balanced;
    } else if (batteryInfo.level > 0.2) {
      // Medium battery level
      targetProfile = this.profiles.power_saver;
    } else {
      // Critical battery level
      targetProfile = this.profiles.critical_battery;
    }

    this.applyProfile(targetProfile);
  }

  private optimizeForDevice(): void {
    const { deviceMemory, hardwareConcurrency, saveData, effectiveConnectionType } = this.deviceCapabilities;
    
    let targetProfile: PerformanceProfile;

    // Consider network conditions
    if (saveData || effectiveConnectionType === 'slow-2g' || effectiveConnectionType === '2g') {
      targetProfile = this.profiles.power_saver;
    } else if (deviceMemory >= 8 && hardwareConcurrency >= 8) {
      targetProfile = this.profiles.high_performance;
    } else if (deviceMemory >= 4) {
      targetProfile = this.profiles.balanced;
    } else {
      targetProfile = this.profiles.power_saver;
    }

    this.applyProfile(targetProfile);
  }

  private optimizeForCurrentConditions(): void {
    if (this.battery) {
      this.optimizeForBattery({
        level: this.battery.level,
        charging: this.battery.charging,
        chargingTime: this.battery.chargingTime,
        dischargingTime: this.battery.dischargingTime
      });
    } else {
      this.optimizeForDevice();
    }
  }

  private applyProfile(profile: PerformanceProfile): void {
    if (this.currentProfile.name === profile.name) return;

    this.currentProfile = profile;
    
    // Apply optimizations
    this.applyAnimationOptimizations(profile);
    this.applyNetworkOptimizations(profile);
    this.applyRenderingOptimizations(profile);
    this.applyBackgroundTaskOptimizations(profile);
    
    // Notify callbacks
    this.optimizationCallbacks.forEach(callback => {
      try {
        callback(profile);
      } catch (error) {
        console.warn('Error in optimization callback:', error);
      }
    });

    console.log(`🔋 Switched to ${profile.name} performance profile`);
  }

  private applyAnimationOptimizations(profile: PerformanceProfile): void {
    const root = document.documentElement;
    
    if (!profile.animationsEnabled) {
      root.style.setProperty('--animation-duration', '0ms');
      root.style.setProperty('--transition-duration', '0ms');
      
      // Disable CSS animations
      const style = document.createElement('style');
      style.textContent = `
        *, *::before, *::after {
          animation-duration: 0.01ms !important;
          animation-iteration-count: 1 !important;
          transition-duration: 0.01ms !important;
        }
      `;
      style.id = 'battery-animation-optimization';
      
      // Remove existing style if present
      const existing = document.getElementById('battery-animation-optimization');
      if (existing) existing.remove();
      
      document.head.appendChild(style);
    } else {
      // Re-enable animations
      root.style.removeProperty('--animation-duration');
      root.style.removeProperty('--transition-duration');
      
      const existing = document.getElementById('battery-animation-optimization');
      if (existing) existing.remove();
    }
  }

  private applyNetworkOptimizations(profile: PerformanceProfile): void {
    // Adjust image quality globally
    const images = document.querySelectorAll('img[data-src]') as NodeListOf<HTMLImageElement>;
    images.forEach(img => {
      const originalSrc = img.dataset.src;
      if (originalSrc && originalSrc.includes('?')) {
        const url = new URL(originalSrc, window.location.origin);
        url.searchParams.set('quality', profile.imageQuality.toString());
        img.src = url.toString();
      }
    });

    // Update global fetch configuration
    (window as any).__batteryOptimization = {
      maxConcurrentRequests: profile.maxConcurrentRequests,
      imageQuality: profile.imageQuality,
      cacheAggressiveness: profile.cacheAggressiveness
    };
  }

  private applyRenderingOptimizations(profile: PerformanceProfile): void {
    const root = document.documentElement;
    
    if (!profile.enableHeavyComponents) {
      // Disable heavy visual effects
      root.style.setProperty('--shadow-complexity', 'none');
      root.style.setProperty('--blur-effects', 'none');
      root.style.setProperty('--gradient-complexity', 'linear');
    } else {
      // Re-enable visual effects
      root.style.removeProperty('--shadow-complexity');
      root.style.removeProperty('--blur-effects');
      root.style.removeProperty('--gradient-complexity');
    }

    // Adjust rendering frequency
    if (profile.name === 'critical_battery') {
      // Throttle scroll events and other frequent updates
      this.throttleFrequentUpdates();
    } else {
      this.restoreFrequentUpdates();
    }
  }

  private applyBackgroundTaskOptimizations(profile: PerformanceProfile): void {
    // Update all intervals and background tasks
    const event = new CustomEvent('battery-profile-change', {
      detail: {
        profile,
        backgroundSyncInterval: profile.backgroundSyncInterval,
        pollingInterval: profile.pollingInterval
      }
    });
    
    window.dispatchEvent(event);
  }

  private throttleFrequentUpdates(): void {
    // Throttle scroll events
    let scrollTimeout: NodeJS.Timeout;
    const originalScrollHandler = window.onscroll;
    
    window.onscroll = (e) => {
      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        if (originalScrollHandler) originalScrollHandler.call(window, e);
      }, 100);
    };

    // Throttle resize events
    let resizeTimeout: NodeJS.Timeout;
    const originalResizeHandler = window.onresize;
    
    window.onresize = (e) => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        if (originalResizeHandler) originalResizeHandler.call(window, e);
      }, 250);
    };
  }

  private restoreFrequentUpdates(): void {
    // This would restore original handlers if we stored them
    // For now, just remove the throttling by setting to null
    window.onscroll = null;
    window.onresize = null;
  }

  private startPerformanceMonitoring(): void {
    // Monitor performance and adjust if needed
    this.monitoringInterval = setInterval(() => {
      this.checkPerformanceAndAdjust();
    }, 30000); // Check every 30 seconds
  }

  private checkPerformanceAndAdjust(): void {
    // Check memory usage and performance
    if ('memory' in performance) {
      const memory = (performance as any).memory;
      const memoryUsageRatio = memory.usedJSHeapSize / memory.jsHeapSizeLimit;
      
      if (memoryUsageRatio > 0.8 && this.currentProfile.name !== 'critical_battery') {
        // High memory usage, switch to power saver
        this.applyProfile(this.profiles.power_saver);
      }
    }

    // Check frame rate
    this.measureFrameRate((fps) => {
      if (fps < 30 && this.currentProfile.name === 'high_performance') {
        // Poor performance, downgrade profile
        this.applyProfile(this.profiles.balanced);
      }
    });
  }

  private measureFrameRate(callback: (fps: number) => void): void {
    let lastTime = performance.now();
    let frameCount = 0;
    
    const measure = () => {
      frameCount++;
      const currentTime = performance.now();
      
      if (currentTime - lastTime >= 1000) {
        const fps = (frameCount * 1000) / (currentTime - lastTime);
        callback(fps);
        return;
      }
      
      requestAnimationFrame(measure);
    };
    
    requestAnimationFrame(measure);
  }

  // Public API
  onProfileChange(callback: (profile: PerformanceProfile) => void): () => void {
    this.optimizationCallbacks.push(callback);
    
    // Return unsubscribe function
    return () => {
      const index = this.optimizationCallbacks.indexOf(callback);
      if (index > -1) {
        this.optimizationCallbacks.splice(index, 1);
      }
    };
  }

  getCurrentProfile(): PerformanceProfile {
    return { ...this.currentProfile };
  }

  getBatteryInfo(): BatteryInfo | null {
    if (!this.battery) return null;
    
    return {
      level: this.battery.level,
      charging: this.battery.charging,
      chargingTime: this.battery.chargingTime,
      dischargingTime: this.battery.dischargingTime
    };
  }

  getDeviceInfo(): DeviceCapabilities {
    return { ...this.deviceCapabilities };
  }

  // Manual profile override
  setProfile(profileName: keyof typeof this.profiles): void {
    const profile = this.profiles[profileName];
    if (profile) {
      this.applyProfile(profile);
    }
  }

  destroy(): void {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
    }

    if (this.battery) {
      this.battery.removeEventListener('chargingchange', this.optimizeForCurrentConditions);
      this.battery.removeEventListener('levelchange', this.optimizeForCurrentConditions);
    }

    this.optimizationCallbacks = [];
  }
}

export const batteryOptimizer = new BatteryOptimizer();
export default batteryOptimizer;