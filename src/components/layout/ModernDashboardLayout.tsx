import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { useMobileDetection } from '@/hooks/useMobileDetection';

interface ModernDashboardLayoutProps {
  sidebar: React.ReactNode;
  header?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  sidebarCollapsed?: boolean;
}

export const ModernDashboardLayout: React.FC<ModernDashboardLayoutProps> = ({
  sidebar,
  header,
  children,
  className,
  sidebarCollapsed = false
}) => {
  const { isMobile } = useMobileDetection();

  return (
    <div className={cn('min-h-screen bg-background', className)}>
      {/* Sidebar */}
      {sidebar}

      {/* Main Content */}
      <div
        className={cn(
          'transition-all duration-300 ease-in-out',
          isMobile ? 'ml-0' : sidebarCollapsed ? 'ml-16' : 'ml-64'
        )}
      >
        {/* Header */}
        {header && (
          <header className="sticky top-0 z-20 bg-background/95 backdrop-blur-sm border-b border-border">
            {header}
          </header>
        )}

        {/* Page Content */}
        <main className="p-6 lg:p-8 space-y-6">
          {children}
        </main>
      </div>
    </div>
  );
};