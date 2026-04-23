import React from 'react';
import { Outlet } from 'react-router-dom';
import { GlobalMobileProvider } from '@/components/mobile/GlobalMobileProvider';
import { EnhancedPWAProvider } from '@/components/mobile/EnhancedPWAProvider';
import { UnifiedMobileOptimizer } from '@/components/mobile/UnifiedMobileOptimizer';
import { MobileEnhancedLayout } from '@/components/mobile/MobileEnhancedLayout';
import { PWAInstallBanner } from '@/components/mobile/PWAInstallBanner';
import { OfflineIndicator } from '@/components/mobile/OfflineIndicator';
import { AccessibilityToolbar } from '@/components/accessibility/AccessibilityToolbar';
import { EnhancedSecurityMonitor } from '@/components/security/EnhancedSecurityMonitor';
import { UnifiedOptimizationSystem } from '@/components/optimization/UnifiedOptimizationSystem';
import { PerformanceMonitor } from '@/components/performance/PerformanceMonitor';
import { gestureNavigator } from '@/utils/performance/gestureNavigation';
import { adaptiveUI } from '@/utils/performance/adaptiveUI';

const AppLayoutWithPhase3: React.FC = () => {
  React.useEffect(() => {
    // Initialize Phase 3 optimizations
    gestureNavigator.enable();
    gestureNavigator.setupPageNavigation();
    
    // Setup adaptive UI callbacks
    adaptiveUI.onAdaptation('battery-low', (data) => {
      console.log('🔋 Switching to battery saving mode', data);
    });
    
    adaptiveUI.onAdaptation('network-change', (data) => {
      console.log('📡 Network conditions changed', data);
    });

    adaptiveUI.onAdaptation('screen-change', (data) => {
      console.log('📱 Screen adaptation applied', data);
    });

    return () => {
      gestureNavigator.disable();
      adaptiveUI.destroy();
    };
  }, []);

  return (
    <GlobalMobileProvider>
      <EnhancedPWAProvider>
        {/* Unified Performance Optimization System */}
        <UnifiedOptimizationSystem />
        
        {/* Enhanced Security Monitoring */}
        <EnhancedSecurityMonitor />
        
        {/* Real-time Performance Monitor */}
        <PerformanceMonitor />
        
        {/* Mobile Layout */}
        <MobileEnhancedLayout>
          <Outlet />
        </MobileEnhancedLayout>
        
        {/* Mobile-specific UI components */}
        <OfflineIndicator />
        <PWAInstallBanner />
        
        {/* Accessibility features */}
        <AccessibilityToolbar />
      </EnhancedPWAProvider>
    </GlobalMobileProvider>
  );
};

export default AppLayoutWithPhase3;