import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface PortalNavItem {
  icon: LucideIcon;
  label: string;
  path: string;
}

interface PortalBottomNavProps {
  items: PortalNavItem[];
  baseClass?: string;
}

export const PortalBottomNav: React.FC<PortalBottomNavProps> = ({ 
  items,
  baseClass = 'bg-background/95'
}) => {
  const location = useLocation();

  return (
    <nav className={cn(
      "md:hidden fixed bottom-0 left-0 right-0 z-50 backdrop-blur-lg border-t border-border",
      baseClass
    )}>
      <div className="flex items-center justify-around h-16 px-1">
        {items.map((item) => {
          const isActive = location.pathname === item.path || 
            (item.path !== '/' && location.pathname.startsWith(item.path));
          
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={cn(
                'flex flex-col items-center justify-center gap-0.5 py-2 px-2 rounded-xl min-w-[56px] min-h-[48px] transition-all touch-manipulation',
                isActive 
                  ? 'bg-primary/15 text-primary' 
                  : 'text-muted-foreground hover:text-foreground active:bg-muted/50'
              )}
            >
              <item.icon className={cn(
                'h-5 w-5 transition-transform',
                isActive && 'scale-110'
              )} />
              <span className={cn(
                'text-[10px] font-medium leading-tight text-center',
                isActive && 'font-semibold'
              )}>
                {item.label}
              </span>
            </NavLink>
          );
        })}
      </div>
      
      {/* Safe area padding for notched devices */}
      <div style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }} />
    </nav>
  );
};

export default PortalBottomNav;
