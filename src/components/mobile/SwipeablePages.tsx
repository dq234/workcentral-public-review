
import React, { useState, useRef, useCallback } from 'react';
import { TouchGestureHandler } from './TouchGestureHandler';
import { cn } from '@/lib/utils';

interface SwipeablePageProps {
  children: React.ReactNode;
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  className?: string;
}

export const SwipeablePage: React.FC<SwipeablePageProps> = ({
  children,
  onSwipeLeft,
  onSwipeRight,
  className
}) => {
  return (
    <TouchGestureHandler
      onSwipeLeft={onSwipeLeft}
      onSwipeRight={onSwipeRight}
      className={cn('h-full w-full', className)}
    >
      {children}
    </TouchGestureHandler>
  );
};

interface SwipeableTabsProps {
  tabs: Array<{
    id: string;
    label: string;
    content: React.ReactNode;
  }>;
  activeTab: string;
  onTabChange: (tabId: string) => void;
  className?: string;
}

export const SwipeableTabs: React.FC<SwipeableTabsProps> = ({
  tabs,
  activeTab,
  onTabChange,
  className
}) => {
  const activeIndex = tabs.findIndex(tab => tab.id === activeTab);

  const handleSwipeLeft = useCallback(() => {
    const nextIndex = Math.min(activeIndex + 1, tabs.length - 1);
    if (nextIndex !== activeIndex) {
      onTabChange(tabs[nextIndex].id);
    }
  }, [activeIndex, tabs, onTabChange]);

  const handleSwipeRight = useCallback(() => {
    const prevIndex = Math.max(activeIndex - 1, 0);
    if (prevIndex !== activeIndex) {
      onTabChange(tabs[prevIndex].id);
    }
  }, [activeIndex, tabs, onTabChange]);

  const activeTab_ = tabs.find(tab => tab.id === activeTab);

  return (
    <div className={cn('flex flex-col h-full', className)}>
      {/* Tab Headers */}
      <div className="flex border-b bg-background">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={cn(
              'flex-1 px-4 py-3 text-sm font-medium transition-colors',
              'focus:outline-none focus:ring-2 focus:ring-primary',
              activeTab === tab.id
                ? 'border-b-2 border-primary text-primary'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-hidden">
        <SwipeablePage
          onSwipeLeft={handleSwipeLeft}
          onSwipeRight={handleSwipeRight}
          className="h-full"
        >
          {activeTab_?.content}
        </SwipeablePage>
      </div>

      {/* Swipe Indicator */}
      <div className="flex justify-center py-2 gap-1">
        {tabs.map((_, index) => (
          <div
            key={index}
            className={cn(
              'w-2 h-2 rounded-full transition-colors',
              index === activeIndex ? 'bg-primary' : 'bg-muted'
            )}
          />
        ))}
      </div>
    </div>
  );
};
