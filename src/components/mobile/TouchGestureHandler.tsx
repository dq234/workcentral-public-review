
import React, { useState, useRef, useCallback } from 'react';
import { isNativeApp } from '@/utils/capacitor/platformDetector';
import { NativeFeatures } from '@/services/native/nativeFeatures';

interface TouchGestureHandlerProps {
  children: React.ReactNode;
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  onSwipeUp?: () => void;
  onSwipeDown?: () => void;
  onDoubleTap?: () => void;
  onLongPress?: () => void;
  className?: string;
  swipeThreshold?: number;
  longPressDelay?: number;
}

export const TouchGestureHandler: React.FC<TouchGestureHandlerProps> = ({
  children,
  onSwipeLeft,
  onSwipeRight,
  onSwipeUp,
  onSwipeDown,
  onDoubleTap,
  onLongPress,
  className,
  swipeThreshold = 50,
  longPressDelay = 500
}) => {
  const [touchStart, setTouchStart] = useState<{ x: number; y: number } | null>(null);
  const [lastTap, setLastTap] = useState<number>(0);
  const longPressTimer = useRef<NodeJS.Timeout | null>(null);
  const isLongPressing = useRef(false);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    const touch = e.touches[0];
    setTouchStart({ x: touch.clientX, y: touch.clientY });
    isLongPressing.current = false;

    // Start long press timer
    if (onLongPress) {
      longPressTimer.current = setTimeout(() => {
        isLongPressing.current = true;
        onLongPress();
        if (isNativeApp()) {
          NativeFeatures.hapticFeedback('heavy');
        }
      }, longPressDelay);
    }
  }, [onLongPress, longPressDelay]);

  const handleTouchMove = useCallback(() => {
    // Cancel long press if user moves finger
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  }, []);

  const handleTouchEnd = useCallback((e: React.TouchEvent) => {
    // Clear long press timer
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }

    if (isLongPressing.current) {
      return; // Don't process other gestures if it was a long press
    }

    if (!touchStart) return;

    const touch = e.changedTouches[0];
    const deltaX = touch.clientX - touchStart.x;
    const deltaY = touch.clientY - touchStart.y;
    const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

    // Check for swipe gestures
    if (distance > swipeThreshold) {
      const angle = Math.atan2(deltaY, deltaX) * 180 / Math.PI;
      
      if (Math.abs(angle) < 45) {
        // Right swipe
        onSwipeRight?.();
        if (isNativeApp()) NativeFeatures.hapticFeedback('light');
      } else if (Math.abs(angle) > 135) {
        // Left swipe
        onSwipeLeft?.();
        if (isNativeApp()) NativeFeatures.hapticFeedback('light');
      } else if (angle > 45 && angle < 135) {
        // Down swipe
        onSwipeDown?.();
        if (isNativeApp()) NativeFeatures.hapticFeedback('light');
      } else if (angle < -45 && angle > -135) {
        // Up swipe
        onSwipeUp?.();
        if (isNativeApp()) NativeFeatures.hapticFeedback('light');
      }
    } else {
      // Check for double tap
      const now = Date.now();
      if (onDoubleTap && now - lastTap < 300) {
        onDoubleTap();
        if (isNativeApp()) NativeFeatures.hapticFeedback('medium');
        setLastTap(0);
      } else {
        setLastTap(now);
      }
    }

    setTouchStart(null);
  }, [touchStart, onSwipeLeft, onSwipeRight, onSwipeUp, onSwipeDown, onDoubleTap, lastTap, swipeThreshold]);

  return (
    <div
      className={className}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      style={{ touchAction: 'manipulation' }}
    >
      {children}
    </div>
  );
};
