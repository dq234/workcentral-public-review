
import React, { useEffect, useState } from 'react';
import { isNativeApp } from '@/utils/capacitor/platformDetector';

interface MobileKeyboardHandlerProps {
  children: React.ReactNode;
  adjustViewport?: boolean;
}

export const MobileKeyboardHandler: React.FC<MobileKeyboardHandlerProps> = ({
  children,
  adjustViewport = true
}) => {
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleResize = () => {
      if (isNativeApp()) {
        // For native apps, use visual viewport API if available
        if (window.visualViewport) {
          const viewport = window.visualViewport;
          const keyboardHeight = window.innerHeight - viewport.height;
          setKeyboardHeight(keyboardHeight);
          setIsKeyboardVisible(keyboardHeight > 0);
        }
      } else {
        // For web, detect keyboard by viewport height change
        const currentHeight = window.visualViewport?.height || window.innerHeight;
        const standardHeight = window.screen.height;
        const keyboardHeight = Math.max(0, standardHeight - currentHeight - 100); // 100px threshold
        
        setKeyboardHeight(keyboardHeight);
        setIsKeyboardVisible(keyboardHeight > 100);
      }
    };

    const handleFocusIn = (e: FocusEvent) => {
      const target = e.target as HTMLElement;
      if (target.matches('input, textarea, select')) {
        // Delay to allow keyboard to show
        setTimeout(handleResize, 300);
        
        // Scroll element into view if needed
        if (adjustViewport) {
          setTimeout(() => {
            target.scrollIntoView({ 
              behavior: 'smooth', 
              block: 'center' 
            });
          }, 500);
        }
      }
    };

    const handleFocusOut = () => {
      setTimeout(handleResize, 300);
    };

    // Listen for viewport changes
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', handleResize);
    } else {
      window.addEventListener('resize', handleResize);
    }

    // Listen for focus events
    document.addEventListener('focusin', handleFocusIn);
    document.addEventListener('focusout', handleFocusOut);

    // Initial check
    handleResize();

    return () => {
      if (window.visualViewport) {
        window.visualViewport.removeEventListener('resize', handleResize);
      } else {
        window.removeEventListener('resize', handleResize);
      }
      document.removeEventListener('focusin', handleFocusIn);
      document.removeEventListener('focusout', handleFocusOut);
    };
  }, [adjustViewport]);

  return (
    <div 
      className="mobile-keyboard-container"
      style={{
        paddingBottom: adjustViewport && isKeyboardVisible ? `${Math.min(keyboardHeight, 350)}px` : '0',
        transition: 'padding-bottom 0.3s ease-in-out'
      }}
    >
      {children}
      
      {/* Add safe area for keyboard */}
      {isKeyboardVisible && (
        <div 
          className="fixed bottom-0 left-0 right-0 pointer-events-none z-50"
          style={{ height: `${Math.min(keyboardHeight, 350)}px` }}
        />
      )}
    </div>
  );
};
