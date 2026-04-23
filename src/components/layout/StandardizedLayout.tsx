
import React from 'react';
import { Outlet } from 'react-router-dom';
import { useStandardizedTheme } from '@/components/theme/StandardizedTheme';
import { cn } from '@/lib/utils';

interface StandardizedLayoutProps {
  children?: React.ReactNode;
  className?: string;
  showHeader?: boolean;
  showFooter?: boolean;
  containerized?: boolean;
}

export const StandardizedLayout: React.FC<StandardizedLayoutProps> = ({
  children,
  className,
  showHeader = true,
  showFooter = true,
  containerized = true
}) => {
  const theme = useStandardizedTheme();

  return (
    <div 
      className={cn(
        'min-h-screen bg-background text-foreground',
        'transition-colors duration-300',
        className
      )}
      style={{
        fontFamily: theme.fontFamily,
        borderRadius: theme.borderRadius
      }}
    >
      {showHeader && (
        <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className={cn(containerized && 'container mx-auto px-4')}>
            {/* Header content will be rendered by individual pages */}
          </div>
        </header>
      )}
      
      <main className={cn(
        'flex-1',
        containerized && 'container mx-auto px-4 py-8'
      )}>
        {children || <Outlet />}
      </main>
      
      {showFooter && (
        <footer className="border-t bg-muted/50">
          <div className={cn(containerized && 'container mx-auto px-4 py-8')}>
            {/* Footer content */}
          </div>
        </footer>
      )}
    </div>
  );
};
