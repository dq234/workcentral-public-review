// Predictive Performance Optimization System
export interface PerformancePrediction {
  metric: string;
  currentValue: number;
  predictedValue: number;
  timeHorizon: number; // minutes
  confidence: number; // 0-1
  suggestedActions: OptimizationAction[];
}

export interface OptimizationAction {
  type: 'resource' | 'code' | 'cache' | 'network' | 'ui';
  priority: 'critical' | 'high' | 'medium' | 'low';
  action: string;
  estimatedImpact: number; // percentage improvement
  implementationCost: 'low' | 'medium' | 'high';
  automatable: boolean;
}

export interface PerformancePattern {
  timeOfDay: number;
  dayOfWeek: number;
  userType: string;
  deviceType: string;
  networkCondition: string;
  avgMetrics: PerformanceMetrics;
  trendDirection: 'improving' | 'stable' | 'degrading';
}

export interface PerformanceMetrics {
  lcp: number; // Largest Contentful Paint
  fid: number; // First Input Delay
  cls: number; // Cumulative Layout Shift
  fcp: number; // First Contentful Paint
  ttfb: number; // Time to First Byte
  memoryUsage: number;
  cpuUsage: number;
  networkLatency: number;
  errorRate: number;
  throughput: number;
}

export class PredictivePerformanceOptimizer {
  private performanceHistory: PerformanceMetrics[] = [];
  private patterns: PerformancePattern[] = [];
  private predictions: PerformancePrediction[] = [];
  private optimizationQueue: OptimizationAction[] = [];
  private isAutoOptimizationEnabled = true;

  constructor() {
    this.initializePredictiveSystem();
  }

  private initializePredictiveSystem(): void {
    this.startPerformanceMonitoring();
    this.loadHistoricalData();
    this.startPredictionEngine();
    this.enableAutoOptimization();
  }

  private startPerformanceMonitoring(): void {
    // Real-time performance monitoring
    this.monitorWebVitals();
    this.monitorResourceUsage();
    this.monitorNetworkConditions();
    this.monitorErrorRates();
  }

  private monitorWebVitals(): void {
    if ('PerformanceObserver' in window) {
      // LCP monitoring
      const lcpObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          this.recordMetric('lcp', entry.startTime);
        }
      });
      lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });

      // FID monitoring
      const fidObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          const fid = (entry as any).processingStart - entry.startTime;
          this.recordMetric('fid', fid);
        }
      });
      fidObserver.observe({ entryTypes: ['first-input'] });

      // CLS monitoring
      const clsObserver = new PerformanceObserver((list) => {
        let clsValue = 0;
        for (const entry of list.getEntries()) {
          if (!(entry as any).hadRecentInput) {
            clsValue += (entry as any).value;
          }
        }
        this.recordMetric('cls', clsValue);
      });
      clsObserver.observe({ entryTypes: ['layout-shift'] });
    }
  }

  private monitorResourceUsage(): void {
    setInterval(() => {
      // Memory usage monitoring
      if ('memory' in performance) {
        const memory = (performance as any).memory;
        const memoryUsage = (memory.usedJSHeapSize / memory.jsHeapSizeLimit) * 100;
        this.recordMetric('memoryUsage', memoryUsage);
      }

      // CPU usage estimation
      const cpuUsage = this.estimateCPUUsage();
      this.recordMetric('cpuUsage', cpuUsage);

      // Network latency monitoring
      this.measureNetworkLatency().then(latency => {
        this.recordMetric('networkLatency', latency);
      });
    }, 5000);
  }

  private monitorNetworkConditions(): void {
    if ('connection' in navigator) {
      const connection = (navigator as any).connection;
      
      const updateNetworkMetrics = () => {
        const throughput = this.estimateThroughput(connection);
        this.recordMetric('throughput', throughput);
      };

      connection.addEventListener('change', updateNetworkMetrics);
      updateNetworkMetrics(); // Initial measurement
    }
  }

  private monitorErrorRates(): void {
    let errorCount = 0;
    let totalRequests = 0;

    // Monitor JavaScript errors
    window.addEventListener('error', () => {
      errorCount++;
      this.updateErrorRate(errorCount, totalRequests);
    });

    // Monitor network errors
    const originalFetch = window.fetch;
    window.fetch = async (...args) => {
      totalRequests++;
      try {
        const response = await originalFetch(...args);
        if (!response.ok) errorCount++;
        return response;
      } catch (error) {
        errorCount++;
        throw error;
      } finally {
        this.updateErrorRate(errorCount, totalRequests);
      }
    };
  }

  private recordMetric(metric: string, value: number): void {
    const timestamp = Date.now();
    const currentMetrics = this.getCurrentMetrics();
    (currentMetrics as any)[metric] = value;
    
    // Store in history
    this.performanceHistory.push({ ...currentMetrics });
    
    // Keep only last 1000 entries
    if (this.performanceHistory.length > 1000) {
      this.performanceHistory.shift();
    }

    // Trigger pattern analysis and prediction
    this.analyzePatterns();
    this.generatePredictions();
  }

  private getCurrentMetrics(): PerformanceMetrics {
    const latest = this.performanceHistory[this.performanceHistory.length - 1];
    return latest || {
      lcp: 0,
      fid: 0,
      cls: 0,
      fcp: 0,
      ttfb: 0,
      memoryUsage: 0,
      cpuUsage: 0,
      networkLatency: 0,
      errorRate: 0,
      throughput: 0
    };
  }

  private analyzePatterns(): void {
    if (this.performanceHistory.length < 50) return; // Need sufficient data

    const now = new Date();
    const currentHour = now.getHours();
    const currentDay = now.getDay();
    const userType = this.getUserType();
    const deviceType = this.getDeviceType();
    const networkCondition = this.getNetworkCondition();

    // Analyze performance patterns
    const recentMetrics = this.performanceHistory.slice(-50);
    const avgMetrics = this.calculateAverageMetrics(recentMetrics);
    const trend = this.calculateTrend(recentMetrics);

    const pattern: PerformancePattern = {
      timeOfDay: currentHour,
      dayOfWeek: currentDay,
      userType,
      deviceType,
      networkCondition,
      avgMetrics,
      trendDirection: trend
    };

    // Store pattern
    this.patterns.push(pattern);
    
    // Keep only recent patterns
    if (this.patterns.length > 200) {
      this.patterns.shift();
    }
  }

  private generatePredictions(): void {
    const currentMetrics = this.getCurrentMetrics();
    const patterns = this.getRelevantPatterns();
    
    this.predictions = [
      this.predictLCP(currentMetrics, patterns),
      this.predictFID(currentMetrics, patterns),
      this.predictMemoryUsage(currentMetrics, patterns),
      this.predictErrorRate(currentMetrics, patterns),
      this.predictThroughput(currentMetrics, patterns)
    ].filter(p => p !== null) as PerformancePrediction[];

    // Generate optimization suggestions
    this.generateOptimizationSuggestions();
  }

  private predictLCP(current: PerformanceMetrics, patterns: PerformancePattern[]): PerformancePrediction | null {
    if (patterns.length === 0) return null;

    const trend = this.calculateMetricTrend('lcp', patterns);
    const predicted = current.lcp + (trend * 5); // 5-minute prediction
    
    return {
      metric: 'lcp',
      currentValue: current.lcp,
      predictedValue: predicted,
      timeHorizon: 5,
      confidence: this.calculateConfidence(patterns),
      suggestedActions: this.getLCPOptimizations(predicted)
    };
  }

  private predictFID(current: PerformanceMetrics, patterns: PerformancePattern[]): PerformancePrediction | null {
    if (patterns.length === 0) return null;

    const trend = this.calculateMetricTrend('fid', patterns);
    const predicted = current.fid + (trend * 5);
    
    return {
      metric: 'fid',
      currentValue: current.fid,
      predictedValue: predicted,
      timeHorizon: 5,
      confidence: this.calculateConfidence(patterns),
      suggestedActions: this.getFIDOptimizations(predicted)
    };
  }

  private predictMemoryUsage(current: PerformanceMetrics, patterns: PerformancePattern[]): PerformancePrediction | null {
    if (patterns.length === 0) return null;

    const trend = this.calculateMetricTrend('memoryUsage', patterns);
    const predicted = current.memoryUsage + (trend * 5);
    
    return {
      metric: 'memoryUsage',
      currentValue: current.memoryUsage,
      predictedValue: predicted,
      timeHorizon: 5,
      confidence: this.calculateConfidence(patterns),
      suggestedActions: this.getMemoryOptimizations(predicted)
    };
  }

  private predictErrorRate(current: PerformanceMetrics, patterns: PerformancePattern[]): PerformancePrediction | null {
    if (patterns.length === 0) return null;

    const trend = this.calculateMetricTrend('errorRate', patterns);
    const predicted = current.errorRate + (trend * 5);
    
    return {
      metric: 'errorRate',
      currentValue: current.errorRate,
      predictedValue: predicted,
      timeHorizon: 5,
      confidence: this.calculateConfidence(patterns),
      suggestedActions: this.getErrorRateOptimizations(predicted)
    };
  }

  private predictThroughput(current: PerformanceMetrics, patterns: PerformancePattern[]): PerformancePrediction | null {
    if (patterns.length === 0) return null;

    const trend = this.calculateMetricTrend('throughput', patterns);
    const predicted = current.throughput + (trend * 5);
    
    return {
      metric: 'throughput',
      currentValue: current.throughput,
      predictedValue: predicted,
      timeHorizon: 5,
      confidence: this.calculateConfidence(patterns),
      suggestedActions: this.getThroughputOptimizations(predicted)
    };
  }

  private getLCPOptimizations(predictedLCP: number): OptimizationAction[] {
    const actions: OptimizationAction[] = [];

    if (predictedLCP > 2500) {
      actions.push({
        type: 'resource',
        priority: 'critical',
        action: 'Optimize largest contentful paint element',
        estimatedImpact: 30,
        implementationCost: 'medium',
        automatable: true
      });

      actions.push({
        type: 'cache',
        priority: 'high',
        action: 'Implement aggressive image preloading',
        estimatedImpact: 25,
        implementationCost: 'low',
        automatable: true
      });
    }

    return actions;
  }

  private getFIDOptimizations(predictedFID: number): OptimizationAction[] {
    const actions: OptimizationAction[] = [];

    if (predictedFID > 100) {
      actions.push({
        type: 'code',
        priority: 'critical',
        action: 'Defer non-critical JavaScript execution',
        estimatedImpact: 40,
        implementationCost: 'medium',
        automatable: true
      });

      actions.push({
        type: 'ui',
        priority: 'high',
        action: 'Implement virtual scrolling for long lists',
        estimatedImpact: 35,
        implementationCost: 'high',
        automatable: false
      });
    }

    return actions;
  }

  private getMemoryOptimizations(predictedMemory: number): OptimizationAction[] {
    const actions: OptimizationAction[] = [];

    if (predictedMemory > 80) {
      actions.push({
        type: 'code',
        priority: 'critical',
        action: 'Trigger garbage collection and memory cleanup',
        estimatedImpact: 50,
        implementationCost: 'low',
        automatable: true
      });

      actions.push({
        type: 'cache',
        priority: 'high',
        action: 'Clear unnecessary cached data',
        estimatedImpact: 30,
        implementationCost: 'low',
        automatable: true
      });
    }

    return actions;
  }

  private getErrorRateOptimizations(predictedErrorRate: number): OptimizationAction[] {
    const actions: OptimizationAction[] = [];

    if (predictedErrorRate > 5) {
      actions.push({
        type: 'network',
        priority: 'critical',
        action: 'Implement request retry mechanisms',
        estimatedImpact: 60,
        implementationCost: 'medium',
        automatable: true
      });

      actions.push({
        type: 'code',
        priority: 'high',
        action: 'Add defensive error handling',
        estimatedImpact: 40,
        implementationCost: 'medium',
        automatable: false
      });
    }

    return actions;
  }

  private getThroughputOptimizations(predictedThroughput: number): OptimizationAction[] {
    const actions: OptimizationAction[] = [];

    if (predictedThroughput < 50) {
      actions.push({
        type: 'network',
        priority: 'high',
        action: 'Enable connection pooling and keep-alive',
        estimatedImpact: 45,
        implementationCost: 'medium',
        automatable: true
      });

      actions.push({
        type: 'cache',
        priority: 'medium',
        action: 'Implement smart prefetching',
        estimatedImpact: 30,
        implementationCost: 'medium',
        automatable: true
      });
    }

    return actions;
  }

  private generateOptimizationSuggestions(): void {
    this.optimizationQueue = [];

    this.predictions.forEach(prediction => {
      if (prediction.confidence > 0.7) {
        this.optimizationQueue.push(...prediction.suggestedActions);
      }
    });

    // Sort by priority and impact
    this.optimizationQueue.sort((a, b) => {
      const priorityWeight = { critical: 4, high: 3, medium: 2, low: 1 };
      const priorityDiff = priorityWeight[b.priority] - priorityWeight[a.priority];
      
      if (priorityDiff !== 0) return priorityDiff;
      return b.estimatedImpact - a.estimatedImpact;
    });
  }

  private startPredictionEngine(): void {
    setInterval(() => {
      this.generatePredictions();
      
      if (this.isAutoOptimizationEnabled) {
        this.executeAutomatableOptimizations();
      }
    }, 30000); // Every 30 seconds
  }

  private executeAutomatableOptimizations(): void {
    const automatableActions = this.optimizationQueue.filter(action => 
      action.automatable && action.priority !== 'low'
    );

    automatableActions.forEach(action => {
      this.executeOptimization(action);
    });
  }

  private executeOptimization(action: OptimizationAction): void {
    console.log(`🤖 Auto-executing optimization: ${action.action}`);

    switch (action.type) {
      case 'cache':
        this.executeCacheOptimization(action);
        break;
      case 'code':
        this.executeCodeOptimization(action);
        break;
      case 'resource':
        this.executeResourceOptimization(action);
        break;
      case 'network':
        this.executeNetworkOptimization(action);
        break;
      default:
        console.log(`Manual optimization required: ${action.action}`);
    }
  }

  private executeCacheOptimization(action: OptimizationAction): void {
    if (action.action.includes('cleanup') || action.action.includes('clear')) {
      // Clear unnecessary caches
      if ('caches' in window) {
        caches.keys().then(names => {
          names.forEach(name => {
            if (name.includes('old') || name.includes('expired')) {
              caches.delete(name);
            }
          });
        });
      }
    }

    if (action.action.includes('preload')) {
      // Implement aggressive preloading
      this.preloadCriticalResources();
    }
  }

  private executeCodeOptimization(action: OptimizationAction): void {
    if (action.action.includes('garbage collection')) {
      // Force garbage collection if possible
      if ('gc' in window) {
        (window as any).gc();
      }
    }

    if (action.action.includes('defer')) {
      // Defer non-critical scripts
      this.deferNonCriticalScripts();
    }
  }

  private executeResourceOptimization(action: OptimizationAction): void {
    if (action.action.includes('LCP') || action.action.includes('largest contentful paint')) {
      // Optimize LCP element
      this.optimizeLCPElement();
    }
  }

  private executeNetworkOptimization(action: OptimizationAction): void {
    if (action.action.includes('retry')) {
      // Implement retry mechanisms
      this.implementRetryMechanisms();
    }

    if (action.action.includes('connection pooling')) {
      // Enable connection optimizations
      this.optimizeConnections();
    }
  }

  // Implementation helpers
  private preloadCriticalResources(): void {
    const criticalImages = document.querySelectorAll('img[data-critical="true"]');
    criticalImages.forEach(img => {
      const link = document.createElement('link');
      link.rel = 'preload';
      link.as = 'image';
      link.href = (img as HTMLImageElement).src;
      document.head.appendChild(link);
    });
  }

  private deferNonCriticalScripts(): void {
    const scripts = document.querySelectorAll('script[data-critical="false"]');
    scripts.forEach(script => {
      if (!script.hasAttribute('defer')) {
        script.setAttribute('defer', '');
      }
    });
  }

  private optimizeLCPElement(): void {
    // Find and optimize the LCP element
    const lcpElements = document.querySelectorAll('[data-lcp-candidate="true"]');
    lcpElements.forEach(element => {
      // Apply optimizations like eager loading, priority hints
      if (element instanceof HTMLImageElement) {
        element.loading = 'eager';
        element.setAttribute('fetchpriority', 'high');
      }
    });
  }

  private implementRetryMechanisms(): void {
    // Enhanced fetch with retry logic
    const originalFetch = window.fetch;
    window.fetch = async (input, init = {}) => {
      const maxRetries = 3;
      let retries = 0;

      while (retries < maxRetries) {
        try {
          const response = await originalFetch(input, init);
          if (response.ok) return response;
          throw new Error(`HTTP ${response.status}`);
        } catch (error) {
          retries++;
          if (retries === maxRetries) throw error;
          await this.delay(Math.pow(2, retries) * 1000); // Exponential backoff
        }
      }
      throw new Error('Max retries exceeded');
    };
  }

  private optimizeConnections(): void {
    // Add connection optimization headers
    const links = document.querySelectorAll('a[href^="http"]');
    links.forEach(link => {
      const url = new URL((link as HTMLAnchorElement).href);
      const preconnectLink = document.createElement('link');
      preconnectLink.rel = 'preconnect';
      preconnectLink.href = url.origin;
      document.head.appendChild(preconnectLink);
    });
  }

  // Utility methods
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  private estimateCPUUsage(): number {
    const start = performance.now();
    // Simple CPU usage estimation
    let i = 0;
    while (i < 10000) i++;
    const duration = performance.now() - start;
    return Math.min((duration / 10) * 100, 100);
  }

  private async measureNetworkLatency(): Promise<number> {
    const start = performance.now();
    try {
      await fetch('/favicon.ico', { method: 'HEAD', cache: 'no-cache' });
      return performance.now() - start;
    } catch {
      return 1000; // Default high latency on error
    }
  }

  private estimateThroughput(connection: any): number {
    const effectiveType = connection.effectiveType;
    const throughputMap: Record<string, number> = {
      'slow-2g': 25,
      '2g': 35,
      '3g': 60,
      '4g': 100
    };
    return throughputMap[effectiveType] || 75;
  }

  private updateErrorRate(errorCount: number, totalRequests: number): void {
    const errorRate = totalRequests > 0 ? (errorCount / totalRequests) * 100 : 0;
    this.recordMetric('errorRate', errorRate);
  }

  private getUserType(): string {
    return localStorage.getItem('user-type') || 'guest';
  }

  private getDeviceType(): string {
    return window.innerWidth < 768 ? 'mobile' : 'desktop';
  }

  private getNetworkCondition(): string {
    if ('connection' in navigator) {
      return (navigator as any).connection.effectiveType || 'unknown';
    }
    return 'unknown';
  }

  private calculateAverageMetrics(metrics: PerformanceMetrics[]): PerformanceMetrics {
    const avg = metrics.reduce((acc, metric) => {
      Object.keys(metric).forEach(key => {
        acc[key] = (acc[key] || 0) + (metric as any)[key];
      });
      return acc;
    }, {} as any);

    Object.keys(avg).forEach(key => {
      avg[key] /= metrics.length;
    });

    return avg;
  }

  private calculateTrend(metrics: PerformanceMetrics[]): 'improving' | 'stable' | 'degrading' {
    if (metrics.length < 10) return 'stable';

    const first = metrics.slice(0, 5);
    const last = metrics.slice(-5);

    const firstAvg = this.calculateAverageMetrics(first);
    const lastAvg = this.calculateAverageMetrics(last);

    // Simple trend calculation based on LCP
    const lcpChange = (lastAvg.lcp - firstAvg.lcp) / firstAvg.lcp;

    if (lcpChange > 0.1) return 'degrading';
    if (lcpChange < -0.1) return 'improving';
    return 'stable';
  }

  private getRelevantPatterns(): PerformancePattern[] {
    const now = new Date();
    const currentHour = now.getHours();
    const currentDay = now.getDay();
    const userType = this.getUserType();
    const deviceType = this.getDeviceType();

    return this.patterns.filter(pattern =>
      Math.abs(pattern.timeOfDay - currentHour) <= 2 &&
      pattern.dayOfWeek === currentDay &&
      pattern.userType === userType &&
      pattern.deviceType === deviceType
    );
  }

  private calculateMetricTrend(metric: string, patterns: PerformancePattern[]): number {
    if (patterns.length === 0) return 0;

    const values = patterns.map(p => (p.avgMetrics as any)[metric]);
    if (values.length < 2) return 0;

    // Simple linear trend calculation
    const n = values.length;
    const sumX = (n * (n - 1)) / 2;
    const sumY = values.reduce((a, b) => a + b, 0);
    const sumXY = values.reduce((sum, y, x) => sum + x * y, 0);
    const sumXX = (n * (n - 1) * (2 * n - 1)) / 6;

    return (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
  }

  private calculateConfidence(patterns: PerformancePattern[]): number {
    // Confidence based on pattern consistency and data volume
    const dataVolume = Math.min(patterns.length / 50, 1);
    const consistency = this.calculatePatternConsistency(patterns);
    return dataVolume * consistency;
  }

  private calculatePatternConsistency(patterns: PerformancePattern[]): number {
    if (patterns.length < 2) return 0.5;

    // Calculate variance in performance metrics
    const lcpValues = patterns.map(p => p.avgMetrics.lcp);
    const variance = this.calculateVariance(lcpValues);
    const mean = lcpValues.reduce((a, b) => a + b, 0) / lcpValues.length;
    const coefficientOfVariation = Math.sqrt(variance) / mean;

    // Lower variation means higher consistency
    return Math.max(0.1, 1 - Math.min(coefficientOfVariation, 1));
  }

  private calculateVariance(values: number[]): number {
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    return values.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / values.length;
  }

  private loadHistoricalData(): void {
    try {
      const stored = localStorage.getItem('performance-history');
      if (stored) {
        this.performanceHistory = JSON.parse(stored);
      }
    } catch (error) {
      console.warn('Failed to load performance history:', error);
    }
  }

  private enableAutoOptimization(): void {
    // Save data periodically
    setInterval(() => {
      localStorage.setItem('performance-history', JSON.stringify(this.performanceHistory.slice(-500)));
    }, 60000); // Every minute
  }

  // Public API
  getPredictions(): PerformancePrediction[] {
    return [...this.predictions];
  }

  getOptimizationQueue(): OptimizationAction[] {
    return [...this.optimizationQueue];
  }

  getPatterns(): PerformancePattern[] {
    return [...this.patterns];
  }

  setAutoOptimization(enabled: boolean): void {
    this.isAutoOptimizationEnabled = enabled;
  }

  forceOptimization(actionType?: string): void {
    const actionsToExecute = actionType
      ? this.optimizationQueue.filter(a => a.type === actionType)
      : this.optimizationQueue.filter(a => a.automatable);

    actionsToExecute.forEach(action => this.executeOptimization(action));
  }

  getPerformanceInsights(): any {
    const current = this.getCurrentMetrics();
    const predictions = this.getPredictions();
    
    return {
      current,
      predictions,
      recommendations: this.optimizationQueue.slice(0, 5),
      overallScore: this.calculateOverallPerformanceScore(current),
      trends: this.patterns.slice(-10).map(p => p.trendDirection)
    };
  }

  private calculateOverallPerformanceScore(metrics: PerformanceMetrics): number {
    // Weighted performance score
    const lcpScore = Math.max(0, 100 - (metrics.lcp / 25));
    const fidScore = Math.max(0, 100 - metrics.fid);
    const clsScore = Math.max(0, 100 - (metrics.cls * 1000));
    const memoryScore = Math.max(0, 100 - metrics.memoryUsage);
    const errorScore = Math.max(0, 100 - (metrics.errorRate * 10));

    return (lcpScore * 0.3 + fidScore * 0.2 + clsScore * 0.2 + memoryScore * 0.15 + errorScore * 0.15);
  }
}

export const predictiveOptimizer = new PredictivePerformanceOptimizer();
export default predictiveOptimizer;
