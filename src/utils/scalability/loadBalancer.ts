
// Client-side load balancing and request distribution
interface EndpointConfig {
  url: string;
  weight: number;
  healthy: boolean;
  responseTime: number;
}

class LoadBalancer {
  private endpoints: Map<string, EndpointConfig[]> = new Map();
  private circuitBreaker: Map<string, { failures: number; lastFailure: number; isOpen: boolean }> = new Map();

  addEndpoint(service: string, url: string, weight: number = 1): void {
    if (!this.endpoints.has(service)) {
      this.endpoints.set(service, []);
    }
    
    this.endpoints.get(service)!.push({
      url,
      weight,
      healthy: true,
      responseTime: 0
    });
  }

  // Weighted round-robin selection
  selectEndpoint(service: string): string | null {
    const endpoints = this.endpoints.get(service);
    if (!endpoints || endpoints.length === 0) return null;

    const healthyEndpoints = endpoints.filter(ep => ep.healthy && !this.isCircuitOpen(ep.url));
    if (healthyEndpoints.length === 0) return endpoints[0]?.url || null;

    // Select based on weight and response time
    const totalWeight = healthyEndpoints.reduce((sum, ep) => sum + ep.weight, 0);
    const random = Math.random() * totalWeight;
    
    let currentWeight = 0;
    for (const endpoint of healthyEndpoints) {
      currentWeight += endpoint.weight;
      if (random <= currentWeight) {
        return endpoint.url;
      }
    }
    
    return healthyEndpoints[0].url;
  }

  // Circuit breaker pattern
  private isCircuitOpen(url: string): boolean {
    const circuit = this.circuitBreaker.get(url);
    if (!circuit) return false;

    if (circuit.isOpen) {
      // Check if circuit should be half-open
      const timeSinceLastFailure = Date.now() - circuit.lastFailure;
      if (timeSinceLastFailure > 60000) { // 1 minute
        circuit.isOpen = false;
        circuit.failures = 0;
      }
    }

    return circuit.isOpen;
  }

  recordSuccess(url: string, responseTime: number): void {
    // Reset circuit breaker on success
    this.circuitBreaker.set(url, { failures: 0, lastFailure: 0, isOpen: false });
    
    // Update endpoint response time
    const service = this.findServiceByUrl(url);
    if (service) {
      const endpoints = this.endpoints.get(service)!;
      const endpoint = endpoints.find(ep => ep.url === url);
      if (endpoint) {
        endpoint.responseTime = responseTime;
        endpoint.healthy = true;
      }
    }
  }

  recordFailure(url: string): void {
    const circuit = this.circuitBreaker.get(url) || { failures: 0, lastFailure: 0, isOpen: false };
    circuit.failures++;
    circuit.lastFailure = Date.now();
    
    // Open circuit after 3 failures
    if (circuit.failures >= 3) {
      circuit.isOpen = true;
    }
    
    this.circuitBreaker.set(url, circuit);
    
    // Mark endpoint as unhealthy
    const service = this.findServiceByUrl(url);
    if (service) {
      const endpoints = this.endpoints.get(service)!;
      const endpoint = endpoints.find(ep => ep.url === url);
      if (endpoint) {
        endpoint.healthy = false;
      }
    }
  }

  private findServiceByUrl(url: string): string | null {
    for (const [service, endpoints] of this.endpoints.entries()) {
      if (endpoints.some(ep => ep.url === url)) {
        return service;
      }
    }
    return null;
  }

  getHealthStatus() {
    const status: Record<string, any> = {};
    
    for (const [service, endpoints] of this.endpoints.entries()) {
      status[service] = endpoints.map(ep => ({
        url: ep.url,
        healthy: ep.healthy,
        responseTime: ep.responseTime,
        circuitOpen: this.isCircuitOpen(ep.url)
      }));
    }
    
    return status;
  }
}

export const loadBalancer = new LoadBalancer();

// Initialize default endpoints
loadBalancer.addEndpoint('api', '/api', 1);
loadBalancer.addEndpoint('analytics', '/api/analytics', 1);
loadBalancer.addEndpoint('auth', '/api/auth', 1);
