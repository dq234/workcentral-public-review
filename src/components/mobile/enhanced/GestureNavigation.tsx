
import React, { useRef, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';

interface GestureNavigationProps {
  children: React.ReactNode;
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  onSwipeUp?: () => void;
  onSwipeDown?: () => void;
  enableBackGesture?: boolean;
  className?: string;
}

export const GestureNavigation: React.FC<GestureNavigationProps> = ({
  children,
  onSwipeLeft,
  onSwipeRight,
  onSwipeUp,
  onSwipeDown,
  enableBackGesture = true,
  className
}) => {
  const navigate = useNavigate();
  const startTouchRef = useRef<{ x: number; y: number } | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    const touch = e.touches[0];
    startTouchRef.current = { x: touch.clientX, y: touch.clientY };
    setIsDragging(false);
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (!startTouchRef.current) return;
    
    const touch = e.touches[0];
    const deltaX = Math.abs(touch.clientX - startTouchRef.current.x);
    const deltaY = Math.abs(touch.clientY - startTouchRef.current.y);
    
    if (deltaX > 10 || deltaY > 10) {
      setIsDragging(true);
    }
  }, []);

  const handleTouchEnd = useCallback((e: React.TouchEvent) => {
    if (!startTouchRef.current || !isDragging) {
      startTouchRef.current = null;
      return;
    }

    const touch = e.changedTouches[0];
    const deltaX = touch.clientX - startTouchRef.current.x;
    const deltaY = touch.clientY - startTouchRef.current.y;
    
    const minSwipeDistance = 50;
    const maxVerticalDeviation = 100;

    // Horizontal swipes
    if (Math.abs(deltaX) > minSwipeDistance && Math.abs(deltaY) < maxVerticalDeviation) {
      if (deltaX > 0) {
        // Swipe right
        if (enableBackGesture && startTouchRef.current.x < 50) {
          navigate(-1); // Go back
        } else if (onSwipeRight) {
          onSwipeRight();
        }
      } else {
        // Swipe left
        onSwipeLeft?.();
      }
    }
    
    // Vertical swipes
    else if (Math.abs(deltaY) > minSwipeDistance && Math.abs(deltaX) < maxVerticalDeviation) {
      if (deltaY > 0) {
        onSwipeDown?.();
      } else {
        onSwipeUp?.();
      }
    }

    startTouchRef.current = null;
    setIsDragging(false);
  }, [navigate, onSwipeLeft, onSwipeRight, onSwipeUp, onSwipeDown, enableBackGesture, isDragging]);

  return (
    <div
      className={cn('touch-pan-y', className)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {children}
    </div>
  );
};
