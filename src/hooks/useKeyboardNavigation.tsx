import { useEffect, useCallback, useRef } from 'react';

interface KeyboardNavigationOptions {
  enableArrowKeys?: boolean;
  enableTabNavigation?: boolean;
  enableEscapeKey?: boolean;
  onEscape?: () => void;
  trapFocus?: boolean;
  autoFocus?: boolean;
}

export const useKeyboardNavigation = (
  containerRef: React.RefObject<HTMLElement>,
  options: KeyboardNavigationOptions = {}
) => {
  const {
    enableArrowKeys = true,
    enableTabNavigation = true,
    enableEscapeKey = true,
    onEscape,
    trapFocus = false,
    autoFocus = false
  } = options;

  const focusableElementsSelector = 
    'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"]):not([disabled])';

  const getFocusableElements = useCallback((): HTMLElement[] => {
    if (!containerRef.current) return [];
    
    const elements = containerRef.current.querySelectorAll(focusableElementsSelector);
    return Array.from(elements) as HTMLElement[];
  }, [containerRef]);

  const getCurrentFocusIndex = useCallback((): number => {
    const focusableElements = getFocusableElements();
    const activeElement = document.activeElement as HTMLElement;
    
    return focusableElements.findIndex(element => element === activeElement);
  }, [getFocusableElements]);

  const focusElement = useCallback((index: number) => {
    const focusableElements = getFocusableElements();
    if (focusableElements[index]) {
      focusableElements[index].focus();
    }
  }, [getFocusableElements]);

  const focusFirst = useCallback(() => {
    focusElement(0);
  }, [focusElement]);

  const focusLast = useCallback(() => {
    const focusableElements = getFocusableElements();
    focusElement(focusableElements.length - 1);
  }, [focusElement, getFocusableElements]);

  const focusNext = useCallback(() => {
    const currentIndex = getCurrentFocusIndex();
    const focusableElements = getFocusableElements();
    
    if (currentIndex === -1) {
      focusFirst();
    } else {
      const nextIndex = (currentIndex + 1) % focusableElements.length;
      focusElement(nextIndex);
    }
  }, [getCurrentFocusIndex, getFocusableElements, focusFirst, focusElement]);

  const focusPrevious = useCallback(() => {
    const currentIndex = getCurrentFocusIndex();
    const focusableElements = getFocusableElements();
    
    if (currentIndex === -1) {
      focusLast();
    } else {
      const previousIndex = currentIndex === 0 ? focusableElements.length - 1 : currentIndex - 1;
      focusElement(previousIndex);
    }
  }, [getCurrentFocusIndex, getFocusableElements, focusLast, focusElement]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      // Escape key handling
      if (enableEscapeKey && event.key === 'Escape') {
        event.preventDefault();
        onEscape?.();
        return;
      }

      // Arrow key navigation
      if (enableArrowKeys && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
        event.preventDefault();
        
        if (event.key === 'ArrowDown') {
          focusNext();
        } else {
          focusPrevious();
        }
      }

      // Tab navigation with focus trapping
      if (enableTabNavigation && trapFocus && event.key === 'Tab') {
        const focusableElements = getFocusableElements();
        
        if (focusableElements.length === 0) {
          event.preventDefault();
          return;
        }

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (event.shiftKey) {
          // Shift + Tab
          if (document.activeElement === firstElement) {
            event.preventDefault();
            lastElement.focus();
          }
        } else {
          // Tab
          if (document.activeElement === lastElement) {
            event.preventDefault();
            firstElement.focus();
          }
        }
      }

      // Home/End keys
      if (event.key === 'Home') {
        event.preventDefault();
        focusFirst();
      } else if (event.key === 'End') {
        event.preventDefault();
        focusLast();
      }
    };

    container.addEventListener('keydown', handleKeyDown);

    // Auto-focus first element if requested
    if (autoFocus) {
      const timer = setTimeout(() => {
        focusFirst();
      }, 100);
      
      return () => {
        container.removeEventListener('keydown', handleKeyDown);
        clearTimeout(timer);
      };
    }

    return () => {
      container.removeEventListener('keydown', handleKeyDown);
    };
  }, [
    containerRef,
    enableArrowKeys,
    enableTabNavigation,
    enableEscapeKey,
    onEscape,
    trapFocus,
    autoFocus,
    focusNext,
    focusPrevious,
    focusFirst,
    focusLast,
    getFocusableElements
  ]);

  return {
    focusFirst,
    focusLast,
    focusNext,
    focusPrevious,
    focusElement,
    getFocusableElements,
    getCurrentFocusIndex
  };
};

// Hook for managing focus restoration
export const useFocusRestore = () => {
  const lastFocusedElement = useRef<HTMLElement | null>(null);

  const saveFocus = useCallback(() => {
    lastFocusedElement.current = document.activeElement as HTMLElement;
  }, []);

  const restoreFocus = useCallback(() => {
    if (lastFocusedElement.current && lastFocusedElement.current.focus) {
      lastFocusedElement.current.focus();
    }
  }, []);

  return { saveFocus, restoreFocus };
};

// Hook for keyboard shortcuts
export const useKeyboardShortcuts = (shortcuts: Record<string, () => void>) => {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      const modifiers = {
        ctrl: event.ctrlKey,
        alt: event.altKey,
        shift: event.shiftKey,
        meta: event.metaKey
      };

      // Build shortcut string
      const parts = [];
      if (modifiers.ctrl) parts.push('ctrl');
      if (modifiers.alt) parts.push('alt');
      if (modifiers.shift) parts.push('shift');
      if (modifiers.meta) parts.push('meta');
      parts.push(key);
      
      const shortcut = parts.join('+');

      if (shortcuts[shortcut]) {
        event.preventDefault();
        shortcuts[shortcut]();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [shortcuts]);
};