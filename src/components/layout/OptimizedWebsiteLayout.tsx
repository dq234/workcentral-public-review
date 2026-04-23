import React from "react";
import { useLocation } from "react-router-dom";
import { Header } from "../website/Header";
import Footer from "./Footer";
import { MobileBottomNav } from "../website/MobileBottomNav";
import { ChatToggle } from "../chat/ChatToggle";
import { RouteErrorBoundary } from "../error/RouteErrorBoundary";
import { PerformanceOptimizer } from "../performance/PerformanceOptimizer";
import { BundleOptimizer } from "../performance/BundleOptimizer";
import { AdvancedServiceWorker } from "../performance/AdvancedServiceWorker";
import { PerformanceBudgetMonitor } from "../performance/PerformanceBudgetMonitor";
import { MobilePerformanceOptimizer } from "../mobile/MobilePerformanceOptimizer";

type OptimizedWebsiteLayoutProps = {
  children: React.ReactNode;
};

const OptimizedWebsiteLayout = ({ children }: OptimizedWebsiteLayoutProps) => {
  const location = useLocation();
  
  // Hide footer on dashboard/protected routes
  const isDashboardRoute = location.pathname.includes('/dashboard') || 
                           location.pathname.startsWith('/app') ||
                           location.pathname.startsWith('/app/admin') ||
                           location.pathname.startsWith('/super-admin') ||
                           location.pathname.startsWith('/internal');
  // Safe scroll to top on page navigation
  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  // Aggressively ensure Zoho widget stays hidden
  React.useEffect(() => {
    const hideZohoWidget = () => {
      try {
        if (typeof window !== 'undefined') {
          // Hide via API if available
          if (window.$zoho?.salesiq?.floatwindow?.visible) {
            window.$zoho.salesiq.floatwindow.visible('hide');
          }
          
          // Hide via DOM manipulation
          const zohoElements = document.querySelectorAll(
            '[id*="zsiq"], [class*="zsiq"], [id*="siq"], [id*="zoho"], [class*="zoho"]'
          );
          zohoElements.forEach(element => {
            if (element instanceof HTMLElement) {
              element.style.display = 'none !important';
              element.style.visibility = 'hidden !important';
              element.style.opacity = '0 !important';
              element.style.zIndex = '-9999 !important';
              element.style.position = 'absolute !important';
              element.style.left = '-9999px !important';
            }
          });
        }
      } catch (error) {
        // Silently handle - Zoho might not be loaded
      }
    };

    // Check immediately and set up aggressive monitoring
    hideZohoWidget();
    const interval = setInterval(hideZohoWidget, 500); // Check every 500ms
    
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      {/* Performance Optimizers */}
      <BundleOptimizer />
      <PerformanceOptimizer />
      <MobilePerformanceOptimizer />
      <AdvancedServiceWorker />
      <PerformanceBudgetMonitor />
      
      <div className="min-h-screen flex flex-col bg-gradient-to-b from-background to-background/95">
        {/* Optimized background pattern with reduced opacity for better performance */}
        <div 
          className="absolute inset-0 opacity-[0.01] pointer-events-none"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23000000' fill-opacity='0.05'%3E%3Ccircle cx='10' cy='10' r='1'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
            willChange: 'auto'
          }}
          aria-hidden="true"
        />
        
        <Header />
        
        <main id="main-content" className="flex-grow pt-16 pb-20 md:pb-0 animate-fade-in" role="main">
          <div className="w-full mx-auto">
            <RouteErrorBoundary fallbackMessage="This page encountered an error. Please try refreshing or navigate to another page.">
              {children}
            </RouteErrorBoundary>
          </div>
        </main>
        
        {!isDashboardRoute && (
          <div className="hidden md:block">
            <Footer />
          </div>
        )}
        
        {/* Mobile Bottom Navigation */}
        <MobileBottomNav />
        
        {/* Custom AI Chat Widget with highest z-index - Now the ONLY chat system */}
        {typeof window !== 'undefined' && (
          <React.Suspense fallback={null}>
            <div 
              role="complementary" 
              aria-label="Chat support"
              className="custom-chat-widget"
              style={{ zIndex: 10000 }}
            >
              <ChatToggle />
            </div>
          </React.Suspense>
        )}
      </div>

      {/* Additional CSS to ensure Zoho stays hidden */}
      <style>{`
        /* Aggressively hide all Zoho SalesIQ elements */
        [id*="zsiq"], [class*="zsiq"], [id*="siq"], [id*="zoho"], [class*="zoho"] {
          display: none !important;
          visibility: hidden !important;
          opacity: 0 !important;
          z-index: -9999 !important;
          position: absolute !important;
          left: -9999px !important;
          width: 0 !important;
          height: 0 !important;
          overflow: hidden !important;
        }
        
        /* Ensure our custom chat has the highest z-index */
        .custom-chat-widget {
          z-index: 10000 !important;
          position: relative !important;
        }
      `}</style>
    </>
  );
};

export default OptimizedWebsiteLayout;
