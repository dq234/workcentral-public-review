import React from 'react';
import { Outlet } from 'react-router-dom';
import { Toaster } from '@/components/ui/toaster';
import { Toaster as SonnerToaster } from '@/components/ui/sonner';
import { ThemeProvider } from '@/components/theme/ThemeProvider';
import EngagementDebugPanel from '@/components/engagement/EngagementDebugPanel';
import { runSalesIQValidation } from '@/lib/validators/salesiqConfigValidator';

const RootLayoutWrapper: React.FC = () => {
  // Run SalesIQ config validation in dev
  React.useEffect(() => {
    if (import.meta.env.DEV) {
      runSalesIQValidation();
    }
  }, []);

  // CSS to hide Zoho's DEFAULT floating button only (not the chat window)
  React.useEffect(() => {
    const style = document.createElement('style');
    style.id = 'engagement-styles';
    style.textContent = `
      [id*="zsiq_float"], [class*="zsiq_float"] {
        display: none !important;
      }
      [id*="zsiq_chatwindow"] { z-index: 10001 !important; }
    `;
    document.head.appendChild(style);
    return () => { style.remove(); };
  }, []);

  return (
    <ThemeProvider defaultTheme="light" storageKey="workcentral-ui-theme">
      <div className="min-h-screen bg-background relative">
        <Outlet />
        
        {/* Debug panel (dev only) */}
        <EngagementDebugPanel />
        
        <Toaster />
        <SonnerToaster />
      </div>
    </ThemeProvider>
  );
};

export default RootLayoutWrapper;
