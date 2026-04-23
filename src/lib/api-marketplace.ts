// Stub API marketplace types for legacy components

export interface APIProvider {
  id: string;
  name: string;
  category: string;
  description?: string;
}

export interface APIMetrics {
  requests: number;
  latency: number;
}

export interface PricingTier {
  name: string;
  price: number;
}

export interface APIUsageMetrics {
  total: number;
  used: number;
}

export interface APIEndpoint {
  id: string;
  name: string;
  path: string;
  method: string;
}

export interface DeveloperApp {
  id: string;
  name: string;
}

export interface APIKey {
  id: string;
  key: string;
}

export interface Subscription {
  id: string;
  tier: string;
}

export interface Integration {
  id: string;
  name: string;
}

export interface IntegrationTemplate {
  id: string;
  name: string;
  targetType: string;
  usageCount?: number;
  rating?: string;
}

export interface WebhookEvent {
  id: string;
  type: string;
}

export const API_CATEGORIES = ['all', 'workspace', 'business', 'digital'];
export const API_PRICING_MODELS = ['free', 'paid', 'freemium'];

export class APIMarketplaceService {
  static async getEndpoints() { return []; }
  static async getApps() { return []; }
}

// Backward-compatible alias
export type UsageMetrics = APIUsageMetrics;

export default APIProvider;
