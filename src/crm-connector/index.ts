/**
 * CRM Connector Factory
 * Provider-agnostic CRM connector that chooses the right adapter
 */

import type { CRMProviderAdapter, CRMConnectorConfig } from './types';
import { ZohoCRMAdapter } from './providers/zoho';

// Provider registry
const providerRegistry: Record<string, new (config?: unknown) => CRMProviderAdapter> = {
  zoho: ZohoCRMAdapter,
};

/**
 * Get CRM adapter for a specific provider
 */
export function getCRMAdapter(
  provider: string, 
  config?: Record<string, unknown>
): CRMProviderAdapter | null {
  const AdapterClass = providerRegistry[provider];
  
  if (!AdapterClass) {
    console.warn(`[CRM Connector] Unknown provider: ${provider}`);
    return null;
  }
  
  return new AdapterClass(config);
}

/**
 * Get CRM adapter from connector config
 */
export function getAdapterFromConfig(
  connectorConfig: CRMConnectorConfig
): CRMProviderAdapter | null {
  if (!connectorConfig.is_enabled) {
    return null;
  }
  
  return getCRMAdapter(connectorConfig.provider, connectorConfig.config);
}

/**
 * List available CRM providers
 */
export function getAvailableProviders(): string[] {
  return Object.keys(providerRegistry);
}

// Export types
export * from './types';
export { ZohoCRMAdapter } from './providers/zoho';
