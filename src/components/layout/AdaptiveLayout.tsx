import React, { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';

interface AdaptiveLayoutProps {
  children: React.ReactNode;
  className?: string;
  sidebar?: React.ReactNode;
  header?: React.ReactNode;
  footer?: React.ReactNode;
  layout?: 'default' | 'centered' | 'sidebar-left' | 'sidebar-right' | 'split';
  responsive?: boolean;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';
}

const AdaptiveLayout: React.FC<AdaptiveLayoutProps> = ({
  children,
  className,
  sidebar,
  header,
  footer,
  layout = 'default',
  responsive = true,
  maxWidth = 'full'
}) => {
  const [isMobile, setIsMobile] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkIsMobile();
    window.addEventListener('resize', checkIsMobile);
    return () => window.removeEventListener('resize', checkIsMobile);
  }, []);

  const maxWidthClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    '2xl': 'max-w-2xl',
    full: 'max-w-full'
  };

  const layoutClasses = {
    default: 'flex flex-col min-h-screen',
    centered: 'flex flex-col min-h-screen items-center justify-center',
    'sidebar-left': 'flex min-h-screen',
    'sidebar-right': 'flex min-h-screen flex-row-reverse',
    split: 'grid grid-cols-1 md:grid-cols-2 min-h-screen'
  };

  const renderSidebar = () => {
    if (!sidebar) return null;

    const sidebarClasses = cn(
      "bg-card border-r transition-all duration-300 ease-in-out",
      isMobile ? (
        sidebarOpen 
          ? "fixed inset-y-0 left-0 z-50 w-64 transform translate-x-0" 
          : "fixed inset-y-0 left-0 z-50 w-64 transform -translate-x-full"
      ) : "relative w-64 flex-shrink-0"
    );

    return (
      <>
        <aside className={sidebarClasses}>
          {sidebar}
        </aside>
        {isMobile && sidebarOpen && (
          <div 
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </>
    );
  };

  const renderContent = () => {
    const contentClasses = cn(
      "flex-1 flex flex-col",
      responsive && "w-full",
      maxWidthClasses[maxWidth],
      layout === 'centered' && "mx-auto"
    );

    return (
      <div className={contentClasses}>
        {header && (
          <header className="bg-background border-b sticky top-0 z-30 backdrop-blur-sm bg-background/80">
            <div className="container mx-auto px-4 py-3">
              <div className="flex items-center justify-between">
                {header}
                {sidebar && isMobile && (
                  <button
                    onClick={() => setSidebarOpen(!sidebarOpen)}
                    className="md:hidden p-2 rounded-md hover:bg-accent transition-colors"
                    aria-label="Toggle sidebar"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                  </button>
                )}
              </div>
            </div>
          </header>
        )}
        
        <main className="flex-1 p-4 md:p-6 lg:p-8 overflow-x-hidden">
          {children}
        </main>
        
        {footer && (
          <footer className="bg-muted border-t mt-auto">
            <div className="container mx-auto px-4 py-6">
              {footer}
            </div>
          </footer>
        )}
      </div>
    );
  };

  if (layout === 'split') {
    return (
      <div className={cn(layoutClasses[layout], className)}>
        <div className="flex flex-col">
          {sidebar}
        </div>
        <div className="flex flex-col">
          {renderContent()}
        </div>
      </div>
    );
  }

  return (
    <div className={cn(layoutClasses[layout], className)}>
      {(layout === 'sidebar-left' || layout === 'sidebar-right') && renderSidebar()}
      {renderContent()}
    </div>
  );
};

export default AdaptiveLayout;