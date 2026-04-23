
import React, { useEffect } from 'react';

export const AccessibilityEnhancer: React.FC = () => {
  useEffect(() => {
    const enhanceAccessibility = () => {
      // Add skip to main content link
      if (!document.querySelector('#skip-to-main')) {
        const skipLink = document.createElement('a');
        skipLink.id = 'skip-to-main';
        skipLink.href = '#main-content';
        skipLink.textContent = 'Skip to main content';
        skipLink.className = 'skip-link';
        skipLink.setAttribute('aria-label', 'Skip to main content');
        document.body.insertBefore(skipLink, document.body.firstChild);
      }

      // Enhanced keyboard navigation
      const addKeyboardShortcuts = () => {
        document.addEventListener('keydown', (e) => {
          // Alt + 1: Focus main navigation
          if (e.altKey && e.key === '1') {
            e.preventDefault();
            const nav = document.querySelector('nav [role="menubar"], nav ul');
            if (nav) (nav as HTMLElement).focus();
          }
          
          // Alt + 2: Focus search
          if (e.altKey && e.key === '2') {
            e.preventDefault();
            const search = document.querySelector('input[type="search"], [role="searchbox"]');
            if (search) (search as HTMLElement).focus();
          }
          
          // Alt + 3: Focus main content
          if (e.altKey && e.key === '3') {
            e.preventDefault();
            const main = document.querySelector('main, #main-content');
            if (main) (main as HTMLElement).focus();
          }

          // Escape key: Close modals/menus
          if (e.key === 'Escape') {
            const modal = document.querySelector('[aria-modal="true"]');
            const menu = document.querySelector('[aria-expanded="true"]');
            if (modal) {
              const closeBtn = modal.querySelector('[aria-label*="close"], [data-dismiss]');
              if (closeBtn) (closeBtn as HTMLElement).click();
            }
            if (menu) {
              (menu as HTMLElement).click();
            }
          }
        });
      };

      // Enhanced focus management
      const enhanceFocusManagement = () => {
        let lastFocusedElement: HTMLElement | null = null;
        
        // Track focus for modal restoration
        document.addEventListener('focusin', (e) => {
          const target = e.target as HTMLElement;
          if (!target.closest('[aria-modal="true"]')) {
            lastFocusedElement = target;
          }
        });

        // Restore focus when modals close
        const observer = new MutationObserver((mutations) => {
          mutations.forEach((mutation) => {
            mutation.removedNodes.forEach((node) => {
              if (node instanceof HTMLElement && node.querySelector('[aria-modal="true"]')) {
                if (lastFocusedElement) {
                  lastFocusedElement.focus();
                }
              }
            });
          });
        });
        
        observer.observe(document.body, { childList: true, subtree: true });
      };
      // Add proper heading hierarchy
      const headings = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
      headings.forEach((heading, index) => {
        if (!heading.id) {
          heading.id = `heading-${index + 1}`;
        }
      });

      // Add ARIA labels to buttons without accessible names
      const buttons = document.querySelectorAll('button:not([aria-label]):not([aria-labelledby])');
      buttons.forEach((button, index) => {
        if (!button.textContent?.trim() && !button.querySelector('svg')) {
          button.setAttribute('aria-label', `Button ${index + 1}`);
        } else if (button.querySelector('svg') && !button.textContent?.trim()) {
          const svg = button.querySelector('svg');
          const title = svg?.getAttribute('aria-label') || svg?.querySelector('title')?.textContent;
          if (title) {
            button.setAttribute('aria-label', title);
          }
        }
      });

      // Add role attributes to clickable elements
      const clickableElements = document.querySelectorAll('[onclick]:not(button):not(a):not([role])');
      clickableElements.forEach(element => {
        element.setAttribute('role', 'button');
        element.setAttribute('tabindex', '0');
        
        // Add keyboard event listeners with proper typing
        element.addEventListener('keydown', (e: Event) => {
          const keyboardEvent = e as KeyboardEvent;
          if (keyboardEvent.key === 'Enter' || keyboardEvent.key === ' ') {
            keyboardEvent.preventDefault();
            (element as HTMLElement).click();
          }
        });
      });

      // Enhance form accessibility
      const forms = document.querySelectorAll('form');
      forms.forEach((form, index) => {
        if (!form.getAttribute('aria-label') && !form.getAttribute('aria-labelledby')) {
          form.setAttribute('aria-label', `Form ${index + 1}`);
        }
      });

      // Add proper labels to inputs
      const inputs = document.querySelectorAll('input:not([aria-label]):not([aria-labelledby])');
      inputs.forEach((input, index) => {
        const label = document.querySelector(`label[for="${input.id}"]`);
        if (!label && !input.getAttribute('placeholder')) {
          input.setAttribute('aria-label', `Input field ${index + 1}`);
        }
      });

      // Add landmarks
      const nav = document.querySelector('nav:not([role])');
      if (nav) nav.setAttribute('role', 'navigation');

      const main = document.querySelector('main:not([role])');
      if (main) main.setAttribute('role', 'main');

      const footer = document.querySelector('footer:not([role])');
      if (footer) footer.setAttribute('role', 'contentinfo');

      // Enhance images with missing alt text
      const images = document.querySelectorAll('img:not([alt])');
      images.forEach(img => {
        const src = img.getAttribute('src') || '';
        if (src.includes('logo') || src.includes('brand')) {
          img.setAttribute('alt', 'WorkCentral logo');
        } else if (src.includes('office') || src.includes('workspace')) {
          img.setAttribute('alt', 'Office workspace at WorkCentral');
        } else {
          img.setAttribute('alt', 'Image');
        }
      });

      // Add live regions for dynamic content
      const liveRegion = document.createElement('div');
      liveRegion.setAttribute('aria-live', 'polite');
      liveRegion.setAttribute('aria-atomic', 'true');
      liveRegion.className = 'sr-only';
      liveRegion.id = 'live-announcements';
      document.body.appendChild(liveRegion);

      // Focus management for modals
      const modals = document.querySelectorAll('[role="dialog"], .modal');
      modals.forEach(modal => {
        if (!modal.getAttribute('aria-labelledby') && !modal.getAttribute('aria-label')) {
          modal.setAttribute('aria-label', 'Modal dialog');
        }
        modal.setAttribute('aria-modal', 'true');
      });
      // Initialize enhancements
      addKeyboardShortcuts();
      enhanceFocusManagement();
    };

    // Screen reader announcement function
    const announceToScreenReader = (message: string) => {
      const liveRegion = document.querySelector('#live-announcements');
      if (liveRegion) {
        liveRegion.textContent = message;
        setTimeout(() => {
          liveRegion.textContent = '';
        }, 1000);
      }
    };

    // Make announceToScreenReader globally available
    (window as any).announceToScreenReader = announceToScreenReader;

    // Run initial enhancement
    enhanceAccessibility();

    // Re-run when DOM changes
    const observer = new MutationObserver(() => {
      setTimeout(enhanceAccessibility, 100);
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });

    return () => {
      observer.disconnect();
      // Clean up skip link
      const existingSkipLink = document.querySelector('a[href="#main-content"]');
      if (existingSkipLink && existingSkipLink.parentNode) {
        existingSkipLink.parentNode.removeChild(existingSkipLink);
      }
    };
  }, []);

  return null;
};
