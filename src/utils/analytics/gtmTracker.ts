import { GTM_CONFIG } from './gtmConfig';
import { EventType } from './analyticsTracker';

export interface GTMEvent {
  event: string;
  event_category?: string;
  event_action?: string;
  event_label?: string;
  value?: number;
  currency?: string;
  user_id?: string;
  session_id?: string;
  page_title?: string;
  page_location?: string;
  page_path?: string;
  user_properties?: Record<string, any>;
  custom_parameters?: Record<string, any>;
}

export interface EcommerceItem {
  item_id: string;
  item_name: string;
  item_category: string;
  item_category2?: string;
  item_brand?: string;
  price: number;
  currency: string;
  quantity?: number;
}

export interface EcommerceEvent extends GTMEvent {
  ecommerce?: {
    currency: string;
    value: number;
    items: EcommerceItem[];
    transaction_id?: string;
    shipping?: number;
    tax?: number;
  };
}

class GTMTracker {
  private isInitialized = false;

  constructor() {
    this.initialize();
  }

  private initialize() {
    if (typeof window === 'undefined') return;
    
    // Ensure dataLayer exists
    window.dataLayer = window.dataLayer || [];
    this.isInitialized = true;

    // Set initial user properties
    this.setUserProperties({
      platform: 'web',
      site_version: '1.0.0',
      timestamp: new Date().toISOString()
    });
  }

  // Push event to dataLayer
  private pushToDataLayer(event: GTMEvent | EcommerceEvent) {
    if (!this.isInitialized || typeof window === 'undefined') {
      console.warn('GTM not initialized');
      return;
    }

    window.dataLayer.push(event);
    console.log('GTM Event:', event);
  }

  // Track page views
  trackPageView(page: string, title?: string) {
    this.pushToDataLayer({
      event: GTM_CONFIG.events.PAGE_VIEW,
      page_title: title || document.title,
      page_location: window.location.href,
      page_path: page,
      event_category: 'navigation',
      event_action: 'page_view'
    });
  }

  // Track custom events
  trackEvent(eventName: string, parameters: Record<string, any> = {}) {
    this.pushToDataLayer({
      event: eventName,
      event_category: parameters.category || 'engagement',
      event_action: parameters.action || eventName,
      event_label: parameters.label,
      value: parameters.value,
      custom_parameters: parameters
    });
  }

  // Track business-specific events
  trackBusinessEvent(eventType: string, data: Record<string, any> = {}) {
    this.pushToDataLayer({
      event: eventType,
      event_category: 'business',
      event_action: eventType,
      event_label: data.service || data.location,
      value: data.price || data.value,
      currency: data.currency || 'NGN',
      custom_parameters: {
        ...data,
        timestamp: new Date().toISOString()
      }
    });
  }

  // Track ecommerce events
  trackPurchase(transactionData: {
    transaction_id: string;
    value: number;
    currency: string;
    items: EcommerceItem[];
    shipping?: number;
    tax?: number;
  }) {
    this.pushToDataLayer({
      event: GTM_CONFIG.events.PURCHASE,
      event_category: 'ecommerce',
      event_action: 'purchase',
      ecommerce: {
        currency: transactionData.currency,
        value: transactionData.value,
        transaction_id: transactionData.transaction_id,
        shipping: transactionData.shipping || 0,
        tax: transactionData.tax || 0,
        items: transactionData.items
      }
    });
  }

  // Track service views
  trackServiceView(serviceData: {
    service_id: string;
    service_name: string;
    service_category: string;
    price?: number;
    location?: string;
  }) {
    this.pushToDataLayer({
      event: GTM_CONFIG.events.VIEW_ITEM,
      event_category: 'services',
      event_action: 'view_service',
      event_label: serviceData.service_name,
      custom_parameters: {
        service_id: serviceData.service_id,
        service_category: serviceData.service_category,
        price: serviceData.price,
        location: serviceData.location,
        currency: 'NGN'
      }
    });
  }

  // Track form interactions
  trackFormStart(formName: string, formType: string = 'contact') {
    this.pushToDataLayer({
      event: GTM_CONFIG.events.FORM_START,
      event_category: 'forms',
      event_action: 'form_start',
      event_label: formName,
      custom_parameters: {
        form_name: formName,
        form_type: formType
      }
    });
  }

  trackFormSubmit(formName: string, formType: string = 'contact', success: boolean = true) {
    this.pushToDataLayer({
      event: GTM_CONFIG.events.FORM_SUBMIT,
      event_category: 'forms',
      event_action: success ? 'form_submit_success' : 'form_submit_error',
      event_label: formName,
      custom_parameters: {
        form_name: formName,
        form_type: formType,
        success
      }
    });
  }

  // Track CTA clicks
  trackCTAClick(ctaText: string, ctaLocation: string, destination?: string) {
    this.pushToDataLayer({
      event: 'cta_click',
      event_category: 'cta',
      event_action: 'click',
      event_label: ctaText,
      custom_parameters: {
        cta_text: ctaText,
        cta_location: ctaLocation,
        destination: destination || '',
        page_path: window.location.pathname
      }
    });
  }

  // Track scroll depth
  trackScrollDepth(depth: number) {
    if (depth % 25 === 0) { // Track at 25%, 50%, 75%, 100%
      this.pushToDataLayer({
        event: GTM_CONFIG.events.SCROLL,
        event_category: 'engagement',
        event_action: 'scroll',
        event_label: `${depth}%`,
        value: depth,
        custom_parameters: {
          scroll_depth: depth,
          page_path: window.location.pathname
        }
      });
    }
  }

  // Track file downloads
  trackDownload(fileName: string, fileType: string) {
    this.pushToDataLayer({
      event: GTM_CONFIG.events.DOWNLOAD,
      event_category: 'downloads',
      event_action: 'download',
      event_label: fileName,
      custom_parameters: {
        file_name: fileName,
        file_type: fileType
      }
    });
  }

  // Set user properties
  setUserProperties(properties: Record<string, any>) {
    this.pushToDataLayer({
      event: 'user_properties',
      user_properties: properties
    });
  }

  // Track search
  trackSearch(searchTerm: string, resultsCount?: number) {
    this.pushToDataLayer({
      event: GTM_CONFIG.events.SEARCH,
      event_category: 'search',
      event_action: 'search',
      event_label: searchTerm,
      value: resultsCount,
      custom_parameters: {
        search_term: searchTerm,
        results_count: resultsCount
      }
    });
  }
}

export const gtmTracker = new GTMTracker();
