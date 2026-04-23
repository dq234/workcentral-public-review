// Progressive Component Loader - Simplified for Phase 2
import React, { lazy, Suspense, ComponentType } from 'react';
import { enhancedCache } from './enhancedCache';

interface ComponentConfig {
  loader: () => Promise<{ default: ComponentType<any> }>;
  priority: 'critical' | 'high' | 'medium' | 'low';
  preload?: boolean;
}

class ProgressiveComponentLoader {
  private componentConfigs: Map<string, ComponentConfig> = new Map();
  private lazyComponents: Map<string, ComponentType<any>> = new Map();

  registerComponent(name: string, config: ComponentConfig): void {
    this.componentConfigs.set(name, config);
    const LazyComponent = lazy(config.loader);
    this.lazyComponents.set(name, LazyComponent);

    if (config.preload) {
      this.schedulePreload(name, config.priority);
    }
  }

  private schedulePreload(name: string, priority: ComponentConfig['priority']) {
    const delay = priority === 'critical' ? 0 : priority === 'high' ? 500 : 2000;
    
    setTimeout(() => {
      if ('requestIdleCallback' in window) {
        requestIdleCallback(() => this.preloadComponent(name));
      } else {
        this.preloadComponent(name);
      }
    }, delay);
  }

  async preloadComponent(name: string): Promise<void> {
    const config = this.componentConfigs.get(name);
    if (!config) return;

    try {
      await config.loader();
    } catch (error) {
      console.warn(`Failed to preload component: ${name}`, error);
    }
  }

  createProgressiveComponent<T = any>(name: string): ComponentType<T> {
    const LazyComponent = this.lazyComponents.get(name);
    if (!LazyComponent) {
      throw new Error(`Component ${name} not registered`);
    }

    return (props: T) => (
      React.createElement(Suspense, {
        fallback: React.createElement('div', {
          className: 'flex items-center justify-center min-h-32 animate-pulse'
        }, React.createElement('div', {
          className: 'w-full h-8 bg-muted rounded-md'
        }))
      }, React.createElement(LazyComponent, props))
    );
  }
}

export const progressiveComponentLoader = new ProgressiveComponentLoader();
export default progressiveComponentLoader;