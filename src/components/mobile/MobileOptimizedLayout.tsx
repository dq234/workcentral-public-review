import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Menu, X, Home, Users, BarChart3, Settings, Bell } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';

interface MobileOptimizedLayoutProps {
  children: React.ReactNode;
  title?: string;
  showBottomNav?: boolean;
}

export const MobileOptimizedLayout: React.FC<MobileOptimizedLayoutProps> = ({
  children,
  title = "WorkCentral",
  showBottomNav = true
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const { user } = useAuth();

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const navigationItems = [
    { icon: Home, label: 'Dashboard', href: '/internal' },
    { icon: Users, label: 'People', href: '/people' },
    { icon: BarChart3, label: 'Analytics', href: '/insights' },
    { icon: Settings, label: 'Settings', href: '/settings' },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Mobile Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="flex h-14 items-center justify-between px-4">
          <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="sm" className="md:hidden">
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[280px] sm:w-[320px]">
              <nav className="flex flex-col space-y-4">
                <div className="space-y-2">
                  <h2 className="text-lg font-semibold">Navigation</h2>
                  {navigationItems.map((item) => (
                    <a
                      key={item.href}
                      href={item.href}
                      className="flex items-center space-x-3 rounded-lg px-3 py-2 text-sm font-medium hover:bg-accent"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <item.icon className="h-4 w-4" />
                      <span>{item.label}</span>
                    </a>
                  ))}
                </div>
              </nav>
            </SheetContent>
          </Sheet>

          <h1 className="text-lg font-semibold truncate">{title}</h1>

          <div className="flex items-center space-x-2">
            {!isOnline && (
              <div className="px-2 py-1 text-xs bg-amber-100 text-amber-800 rounded">
                Offline
              </div>
            )}
            <Button variant="ghost" size="sm">
              <Bell className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <div className={cn(
          "container mx-auto px-4 py-6",
          showBottomNav && "pb-20" // Add bottom padding for bottom nav
        )}>
          {children}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      {showBottomNav && (
        <nav className="fixed bottom-0 left-0 right-0 z-50 bg-background border-t">
          <div className="grid grid-cols-4 h-16">
            {navigationItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="flex flex-col items-center justify-center space-y-1 hover:bg-accent transition-colors"
              >
                <item.icon className="h-5 w-5 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">{item.label}</span>
              </a>
            ))}
          </div>
        </nav>
      )}
    </div>
  );
};

export default MobileOptimizedLayout;