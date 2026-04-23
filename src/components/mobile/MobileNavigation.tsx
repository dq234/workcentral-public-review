
import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Building2, Calendar, User, Menu } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import { useRoleBasedRouting } from '@/hooks/useRoleBasedRouting';

export const MobileNavigation: React.FC = () => {
  const location = useLocation();
  const { user } = useAuth();
  const { redirectToDashboard } = useRoleBasedRouting();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleDashboardClick = () => {
    if (user) {
      redirectToDashboard();
    }
  };

  const navigationItems = [
    { icon: Home, label: 'Home', path: '/', requiresAuth: false },
    { icon: Building2, label: 'Services', path: '/services', requiresAuth: false },
    { icon: Calendar, label: 'Book', path: '/book', requiresAuth: false },
    { 
      icon: User, 
      label: user ? 'Dashboard' : 'Sign In', 
      path: user ? null : '/auth', 
      onClick: user ? handleDashboardClick : undefined,
      requiresAuth: false 
    },
  ];

  return (
    <>
      {/* Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 safe-area-bottom shadow-lg">
        <div className="flex items-center justify-around py-2 px-4">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.path && (location.pathname === item.path || 
              (item.path === '/dashboard' && location.pathname.startsWith('/app/')) ||
              (item.path === '/dashboard' && location.pathname.startsWith('/dashboard')));
            
            if (item.onClick) {
              return (
                <button
                  key={item.label}
                  onClick={item.onClick}
                  className={cn(
                    'flex flex-col items-center justify-center py-2 px-3 rounded-lg transition-colors touch-target min-h-[60px]',
                    isActive 
                      ? 'text-brand-yellow bg-brand-yellow/10' 
                      : 'text-gray-600 hover:text-brand-yellow hover:bg-gray-50'
                  )}
                >
                  <Icon className="h-5 w-5 mb-1" />
                  <span className="text-xs font-medium">{item.label}</span>
                </button>
              );
            }
            
            return (
              <Link
                key={item.path}
                to={item.path!}
                className={cn(
                  'flex flex-col items-center justify-center py-2 px-3 rounded-lg transition-colors touch-target min-h-[60px]',
                  isActive 
                    ? 'text-brand-yellow bg-brand-yellow/10' 
                    : 'text-gray-600 hover:text-brand-yellow hover:bg-gray-50'
                )}
              >
                <Icon className="h-5 w-5 mb-1" />
                <span className="text-xs font-medium">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
};
