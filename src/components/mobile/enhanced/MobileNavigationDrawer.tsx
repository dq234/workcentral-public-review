
import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Menu, X, Home, Building2, Calendar, User, Settings, LogOut } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useUnifiedRoleAccess } from '@/hooks/useUnifiedRoleAccess';
import { GestureNavigation } from './GestureNavigation';
import { cn } from '@/lib/utils';

interface NavigationItem {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  path: string;
  requiresAuth: boolean;
  roles?: string[];
}

export const MobileNavigationDrawer: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const { user, signOut } = useAuth();
  const { currentUserRole, isSuperAdmin, isAdmin } = useUnifiedRoleAccess();

  const navigationItems: NavigationItem[] = [
    { icon: Home, label: 'Home', path: '/', requiresAuth: false },
    { icon: Building2, label: 'Services', path: '/services', requiresAuth: false },
    { icon: Calendar, label: 'Book', path: '/book', requiresAuth: false },
    { 
      icon: User, 
      label: 'Dashboard', 
      path: user ? (isSuperAdmin() ? '/super-admin/dashboard' : isAdmin() ? '/app/admin/dashboard' : '/app/dashboard') : '/auth', 
      requiresAuth: false 
    },
    { icon: Settings, label: 'Settings', path: '/settings', requiresAuth: true },
  ];

  const handleSignOut = async () => {
    await signOut();
    setIsOpen(false);
  };

  const isActivePath = (path: string) => {
    if (path === '/' && location.pathname !== '/') return false;
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden h-10 w-10"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </Button>
      </SheetTrigger>
      
      <SheetContent side="left" className="w-80 p-0">
        <GestureNavigation
          onSwipeLeft={() => setIsOpen(false)}
          className="h-full flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b">
            <div className="flex items-center space-x-3">
              <img 
                src="/lovable-uploads/bd841dfe-0fc7-423d-97f2-fc2161135bfc.png" 
                alt="WorkCentral" 
                className="h-8 w-auto"
              />
              <span className="font-semibold text-lg">WorkCentral</span>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsOpen(false)}
              className="h-8 w-8"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* User Profile */}
          {user && (
            <div className="p-4 border-b">
              <div className="flex items-center space-x-3">
                <Avatar>
                  <AvatarImage src={user.user_metadata?.avatar_url} />
                  <AvatarFallback>
                    {user.email?.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">
                    {user.user_metadata?.full_name || user.email}
                  </p>
                  <p className="text-xs text-muted-foreground capitalize">
                    {currentUserRole}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Navigation Items */}
          <nav className="flex-1 overflow-y-auto p-4">
            <div className="space-y-2">
              {navigationItems.map((item) => {
                if (item.requiresAuth && !user) return null;
                
                const Icon = item.icon;
                const isActive = isActivePath(item.path);
                
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setIsOpen(false)}
                    className={cn(
                      'flex items-center space-x-3 px-3 py-3 rounded-lg transition-colors',
                      'hover:bg-accent hover:text-accent-foreground',
                      isActive 
                        ? 'bg-primary text-primary-foreground' 
                        : 'text-foreground'
                    )}
                  >
                    <Icon className="h-5 w-5 flex-shrink-0" />
                    <span className="font-medium">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </nav>

          {/* Footer */}
          {user && (
            <div className="p-4 border-t">
              <Button
                variant="ghost"
                onClick={handleSignOut}
                className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50"
              >
                <LogOut className="h-4 w-4 mr-3" />
                Sign Out
              </Button>
            </div>
          )}
        </GestureNavigation>
      </SheetContent>
    </Sheet>
  );
};
