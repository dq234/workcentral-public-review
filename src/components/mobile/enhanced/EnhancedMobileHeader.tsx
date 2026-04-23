
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Search, Bell, MoreVertical } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MobileNavigationDrawer } from './MobileNavigationDrawer';
import { GestureNavigation } from './GestureNavigation';
import { cn } from '@/lib/utils';

interface EnhancedMobileHeaderProps {
  title?: string;
  showBackButton?: boolean;
  onBackClick?: () => void;
  showSearch?: boolean;
  onSearchClick?: () => void;
  rightAction?: React.ReactNode;
  className?: string;
  notificationCount?: number;
  transparent?: boolean;
}

export const EnhancedMobileHeader: React.FC<EnhancedMobileHeaderProps> = ({
  title,
  showBackButton = false,
  onBackClick,
  showSearch = false,
  onSearchClick,
  rightAction,
  className,
  notificationCount = 0,
  transparent = false
}) => {
  const navigate = useNavigate();

  const handleBackClick = () => {
    if (onBackClick) {
      onBackClick();
    } else {
      navigate(-1);
    }
  };

  return (
    <GestureNavigation
      onSwipeDown={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
    >
      <header className={cn(
        'md:hidden fixed top-0 left-0 right-0 z-50 safe-area-top',
        transparent 
          ? 'bg-transparent' 
          : 'bg-white/95 backdrop-blur-md border-b border-gray-200/50',
        className
      )}>
        <div className="flex items-center justify-between h-14 px-4">
          {/* Left Section */}
          <div className="flex items-center min-w-0 flex-1">
            {showBackButton ? (
              <Button
                variant="ghost"
                size="icon"
                onClick={handleBackClick}
                className="mr-2 touch-target flex-shrink-0"
                aria-label="Go back"
              >
                <ArrowLeft className="h-5 w-5" />
              </Button>
            ) : (
              <MobileNavigationDrawer />
            )}
            
            {!showBackButton && !title && (
              <Link to="/" className="flex items-center ml-2">
                <img 
                  src="/lovable-uploads/bd841dfe-0fc7-423d-97f2-fc2161135bfc.png" 
                  alt="WorkCentral" 
                  className="h-4 w-auto"
                />
              </Link>
            )}
          </div>

          {/* Center Section */}
          {title && (
            <div className="flex-1 text-center px-4">
              <h1 className="text-lg font-semibold text-gray-900 truncate">
                {title}
              </h1>
            </div>
          )}

          {/* Right Section */}
          <div className="flex items-center space-x-2 flex-shrink-0">
            {showSearch && (
              <Button
                variant="ghost"
                size="icon"
                onClick={onSearchClick}
                className="touch-target"
                aria-label="Search"
              >
                <Search className="h-5 w-5" />
              </Button>
            )}
            
            <Button
              variant="ghost"
              size="icon"
              className="touch-target relative"
              aria-label="Notifications"
            >
              <Bell className="h-5 w-5" />
              {notificationCount > 0 && (
                <Badge 
                  variant="destructive" 
                  className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center text-xs p-0"
                >
                  {notificationCount > 99 ? '99+' : notificationCount}
                </Badge>
              )}
            </Button>
            
            {rightAction || (
              <Button
                variant="ghost"
                size="icon"
                className="touch-target"
                aria-label="More options"
              >
                <MoreVertical className="h-5 w-5" />
              </Button>
            )}
          </div>
        </div>
      </header>
    </GestureNavigation>
  );
};
