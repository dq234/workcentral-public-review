
interface PerformanceMetrics {
  [key: string]: {
    values: number[];
    average: number;
    p95: number;
  };
}

class PerformanceMonitor {
  private metrics: PerformanceMetrics = {};

  init() {
    console.log('Performance monitor initialized');
  }

  recordMetric(name: string, value: number) {
    if (!this.metrics[name]) {
      this.metrics[name] = {
        values: [],
        average: 0,
        p95: 0,
      };
    }

    this.metrics[name].values.push(value);
    
    // Calculate average
    const values = this.metrics[name].values;
    this.metrics[name].average = values.reduce((a, b) => a + b, 0) / values.length;
    
    // Calculate 95th percentile
    const sorted = [...values].sort((a, b) => a - b);
    const p95Index = Math.floor(sorted.length * 0.95);
    this.metrics[name].p95 = sorted[p95Index] || 0;
  }

  getMetrics() {
    return this.metrics;
  }

  clearMetrics() {
    this.metrics = {};
  }
}

const performanceMonitor = new PerformanceMonitor();
export default performanceMonitor;
