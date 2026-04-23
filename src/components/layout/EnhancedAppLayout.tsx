
import React from 'react';
import { Outlet } from 'react-router-dom';
import { AnalyticsProvider } from '@/components/analytics/AnalyticsProvider';
import { MobilePerformanceOptimizer } from '@/components/mobile/MobilePerformanceOptimizer';
import { AdvancedPerformanceMonitor } from '@/components/performance/AdvancedPerformanceMonitor';
import { ConversionTracker } from '@/components/analytics/ConversionTracker';
import { MobileOptimizer } from '@/components/mobile/MobileOptimizer';
import { WebVitalsOptimizer } from '@/components/performance/WebVitalsOptimizer';
import { PerformanceOptimizer } from '@/components/performance/PerformanceOptimizer';
import EnhancedVisitorTracker from '@/components/analytics/EnhancedVisitorTracker';
import PerformanceMonitor from '@/components/analytics/PerformanceMonitor';

export const EnhancedAppLayout: React.FC = () => {
  return (
    <AnalyticsProvider>
      {/* Performance Optimizers */}
      <WebVitalsOptimizer />
      <PerformanceOptimizer />
      <AdvancedPerformanceMonitor />
      <MobileOptimizer />
      <MobilePerformanceOptimizer />
      
      {/* Analytics & Tracking */}
      <EnhancedVisitorTracker />
      <ConversionTracker />
      <PerformanceMonitor />
      
      {/* Main App Content */}
      <Outlet />
    </AnalyticsProvider>
  );
};
