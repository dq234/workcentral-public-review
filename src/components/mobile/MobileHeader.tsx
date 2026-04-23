
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Search, MoreVertical } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface MobileHeaderProps {
  title?: string;
  showBackButton?: boolean;
  onBackClick?: () => void;
  showSearch?: boolean;
  onSearchClick?: () => void;
  rightAction?: React.ReactNode;
  className?: string;
}

export const MobileHeader: React.FC<MobileHeaderProps> = ({
  title,
  showBackButton = false,
  onBackClick,
  showSearch = false,
  onSearchClick,
  rightAction,
  className
}) => {
  return (
    <header className={cn(
      'md:hidden fixed top-0 left-0 right-0 bg-white border-b border-gray-200 z-50 safe-area-top',
      className
    )}>
      <div className="flex items-center justify-between h-14 px-4">
        {/* Left Section */}
        <div className="flex items-center">
          {showBackButton && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onBackClick}
              className="mr-2 touch-target"
              aria-label="Go back"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
          )}
          {!showBackButton && (
            <Link to="/" className="flex items-center">
              <img 
                src="/assets/images/bd841dfe-0fc7-423d-97f2-fc2161135bfc.png" 
                alt="WorkCentral"
                className="h-4 w-auto"
              />
            </Link>
          )}
        </div>

        {/* Center Section */}
        {title && (
          <h1 className="flex-1 text-center text-lg font-semibold text-gray-900 truncate px-4">
            {title}
          </h1>
        )}

        {/* Right Section */}
        <div className="flex items-center space-x-2">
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
  );
};
