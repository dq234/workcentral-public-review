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

const AppLayoutWithOptimizations: React.FC = () => {
  return (
    <GlobalMobileProvider>
      <EnhancedPWAProvider>
        {/* Unified Performance Optimization System */}
        <UnifiedOptimizationSystem />
        
        {/* Enhanced Security Monitoring */}
        <EnhancedSecurityMonitor />
        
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

export default AppLayoutWithOptimizations;
