
export interface ABTest {
  id: string;
  name: string;
  description: string;
  status: 'draft' | 'running' | 'paused' | 'completed';
  variants: ABVariant[];
  trafficAllocation: number;
  startDate?: Date;
  endDate?: Date;
  targetMetric: string;
  segmentationRules?: SegmentationRule[];
}

export interface ABVariant {
  id: string;
  name: string;
  description: string;
  traffic: number;
  isControl: boolean;
  config: Record<string, any>;
}

export interface SegmentationRule {
  field: string;
  operator: 'equals' | 'not_equals' | 'contains' | 'greater_than' | 'less_than';
  value: string | number;
}

export interface ABTestResult {
  testId: string;
  variantId: string;
  userId: string;
  sessionId: string;
  timestamp: Date;
  conversion?: boolean;
  metricValue?: number;
}

class ABTestingManager {
  private tests: Map<string, ABTest> = new Map();
  private userVariants: Map<string, Map<string, string>> = new Map();
  private results: ABTestResult[] = [];

  // Initialize A/B test
  createTest(test: ABTest): void {
    this.tests.set(test.id, test);
    console.log(`A/B Test created: ${test.name}`);
  }

  // Get user's variant for a test
  getUserVariant(testId: string, userId: string): string | null {
    const test = this.tests.get(testId);
    if (!test || test.status !== 'running') {
      return null;
    }

    // Check if user already has a variant assigned
    const userTestVariants = this.userVariants.get(userId);
    if (userTestVariants?.has(testId)) {
      return userTestVariants.get(testId)!;
    }

    // Assign variant based on traffic allocation
    const variants = test.variants.filter(v => v.traffic > 0);
    if (variants.length === 0) return null;

    // Simple hash-based assignment for consistency
    const hash = this.hashUserId(userId + testId);
    let cumulativeTraffic = 0;
    
    for (const variant of variants) {
      cumulativeTraffic += variant.traffic;
      if (hash <= cumulativeTraffic) {
        this.assignUserToVariant(userId, testId, variant.id);
        return variant.id;
      }
    }

    return variants[0].id; // Fallback
  }

  // Get variant configuration
  getVariantConfig(testId: string, variantId: string): Record<string, any> {
    const test = this.tests.get(testId);
    const variant = test?.variants.find(v => v.id === variantId);
    return variant?.config || {};
  }

  // Track conversion event
  trackConversion(testId: string, userId: string, metricValue?: number): void {
    const variantId = this.getUserVariant(testId, userId);
    if (!variantId) return;

    const result: ABTestResult = {
      testId,
      variantId,
      userId,
      sessionId: this.getSessionId(),
      timestamp: new Date(),
      conversion: true,
      metricValue
    };

    this.results.push(result);
    console.log(`Conversion tracked for test ${testId}, variant ${variantId}`);
  }

  // Get test results
  getTestResults(testId: string): ABTestResult[] {
    return this.results.filter(r => r.testId === testId);
  }

  // Calculate statistical significance
  getTestStatistics(testId: string): Record<string, any> {
    const results = this.getTestResults(testId);
    const test = this.tests.get(testId);
    
    if (!test) return {};

    const stats: Record<string, any> = {};

    test.variants.forEach(variant => {
      const variantResults = results.filter(r => r.variantId === variant.id);
      const conversions = variantResults.filter(r => r.conversion).length;
      const total = variantResults.length;
      
      stats[variant.id] = {
        name: variant.name,
        total,
        conversions,
        conversionRate: total > 0 ? (conversions / total) * 100 : 0,
        isControl: variant.isControl
      };
    });

    return stats;
  }

  private hashUserId(input: string): number {
    let hash = 0;
    for (let i = 0; i < input.length; i++) {
      const char = input.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash) % 100;
  }

  private assignUserToVariant(userId: string, testId: string, variantId: string): void {
    if (!this.userVariants.has(userId)) {
      this.userVariants.set(userId, new Map());
    }
    this.userVariants.get(userId)!.set(testId, variantId);
  }

  private getSessionId(): string {
    return sessionStorage.getItem('sessionId') || 'anonymous';
  }
}

export const abTestingManager = new ABTestingManager();
