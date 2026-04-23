
import { gtmTracker } from './gtmTracker';

export class DataLayerEnhancer {
  private static instance: DataLayerEnhancer;
  
  static getInstance(): DataLayerEnhancer {
    if (!DataLayerEnhancer.instance) {
      DataLayerEnhancer.instance = new DataLayerEnhancer();
    }
    return DataLayerEnhancer.instance;
  }

  // Initialize enhanced tracking
  initialize() {
    this.setupClickTracking();
    this.setupFormTracking();
    this.setupErrorTracking();
    this.setupPerformanceTracking();
  }

  // Automatic click tracking for CTAs
  private setupClickTracking() {
    document.addEventListener('click', (event) => {
      const target = event.target as HTMLElement;
      const button = target.closest('button, a[href], [role="button"]');
      
      if (button) {
        const buttonText = button.textContent?.trim() || '';
        const buttonId = button.id || button.className;
        const href = (button as HTMLAnchorElement).href;
        
        // Track CTA buttons
        if (this.isCTAButton(buttonText)) {
          gtmTracker.trackCTAClick(
            buttonText,
            window.location.pathname,
            href
          );
        }

        // Track file downloads
        if (href && this.isDownloadLink(href)) {
          const fileName = this.extractFileName(href);
          const fileType = this.extractFileType(href);
          gtmTracker.trackDownload(fileName, fileType);
        }

        // Track business-specific actions
        this.trackBusinessActions(buttonText, buttonId);
      }
    });
  }

  // Enhanced form tracking
  private setupFormTracking() {
    // Track form starts
    document.addEventListener('focusin', (event) => {
      const target = event.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT') {
        const form = target.closest('form');
        if (form && !form.dataset.gtmTracked) {
          const formName = this.getFormName(form);
          const formType = this.getFormType(form);
          gtmTracker.trackFormStart(formName, formType);
          form.dataset.gtmTracked = 'true';
        }
      }
    });

    // Track form submissions
    document.addEventListener('submit', (event) => {
      const form = event.target as HTMLFormElement;
      const formName = this.getFormName(form);
      const formType = this.getFormType(form);
      gtmTracker.trackFormSubmit(formName, formType, true);
    });
  }

  // Track JavaScript errors
  private setupErrorTracking() {
    window.addEventListener('error', (event) => {
      gtmTracker.trackEvent('javascript_error', {
        category: 'errors',
        action: 'javascript_error',
        label: event.message,
        value: 1,
        error_details: {
          message: event.message,
          filename: event.filename,
          lineno: event.lineno,
          colno: event.colno,
          stack: event.error?.stack
        }
      });
    });

    // Track unhandled promise rejections
    window.addEventListener('unhandledrejection', (event) => {
      gtmTracker.trackEvent('promise_rejection', {
        category: 'errors',
        action: 'unhandled_promise_rejection',
        label: event.reason?.toString(),
        value: 1
      });
    });
  }

  // Track performance metrics
  private setupPerformanceTracking() {
    if ('PerformanceObserver' in window) {
      // Track Core Web Vitals
      const observer = new PerformanceObserver((entryList) => {
        for (const entry of entryList.getEntries()) {
          gtmTracker.trackEvent('core_web_vitals', {
            category: 'performance',
            action: entry.entryType,
            label: entry.name,
            value: Math.round(entry.startTime)
          });
        }
      });

      observer.observe({ entryTypes: ['navigation', 'resource', 'paint'] });
    }
  }

  // Helper methods
  private isCTAButton(text: string): boolean {
    const ctaKeywords = [
      'get started', 'book now', 'contact', 'learn more', 'sign up', 
      'register', 'subscribe', 'buy now', 'order now', 'request quote'
    ];
    return ctaKeywords.some(keyword => 
      text.toLowerCase().includes(keyword)
    );
  }

  private isDownloadLink(href: string): boolean {
    const downloadExtensions = ['.pdf', '.doc', '.docx', '.xls', '.xlsx', '.zip', '.rar'];
    return downloadExtensions.some(ext => href.toLowerCase().includes(ext));
  }

  private extractFileName(href: string): string {
    return href.split('/').pop() || 'unknown_file';
  }

  private extractFileType(href: string): string {
    const extension = href.split('.').pop() || 'unknown';
    return extension.toLowerCase();
  }

  private getFormName(form: HTMLFormElement): string {
    return form.name || 
           form.id || 
           form.className.split(' ')[0] || 
           'unnamed_form';
  }

  private getFormType(form: HTMLFormElement): string {
    const action = form.action || '';
    if (action.includes('contact')) return 'contact';
    if (action.includes('booking')) return 'booking';
    if (action.includes('registration')) return 'registration';
    if (action.includes('auth')) return 'authentication';
    return 'general';
  }

  private trackBusinessActions(buttonText: string, buttonId: string) {
    const text = buttonText.toLowerCase();
    
    if (text.includes('virtual office')) {
      gtmTracker.trackBusinessEvent('virtual_office_interest', {
        action: 'button_click',
        button_text: buttonText
      });
    } else if (text.includes('meeting room')) {
      gtmTracker.trackBusinessEvent('meeting_room_interest', {
        action: 'button_click',
        button_text: buttonText
      });
    } else if (text.includes('business registration')) {
      gtmTracker.trackBusinessEvent('business_registration_interest', {
        action: 'button_click',
        button_text: buttonText
      });
    }
  }
}

// Initialize enhanced data layer
export const dataLayerEnhancer = DataLayerEnhancer.getInstance();
