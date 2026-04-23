
export const GTM_CONFIG = {
  // Environment-specific GTM container IDs
  containers: {
    production: 'GTM-NZSJMDKH',
    staging: 'GTM-NZSJMDKH-STAGE',
    development: 'GTM-NZSJMDKH-DEV'
  },
  
  // Get current container ID based on environment
  getContainerId: () => {
    const hostname = window.location.hostname;
    
    if (hostname.includes('localhost') || hostname.includes('127.0.0.1')) {
      return GTM_CONFIG.containers.development;
    } else if (hostname.includes('staging') || hostname.includes('preview')) {
      return GTM_CONFIG.containers.staging;
    } else {
      return GTM_CONFIG.containers.production;
    }
  },

  // Enhanced ecommerce events
  events: {
    PAGE_VIEW: 'page_view',
    PURCHASE: 'purchase',
    BEGIN_CHECKOUT: 'begin_checkout',
    ADD_TO_CART: 'add_to_cart',
    VIEW_ITEM: 'view_item',
    GENERATE_LEAD: 'generate_lead',
    SIGN_UP: 'sign_up',
    LOGIN: 'login',
    SEARCH: 'search',
    SHARE: 'share',
    SCROLL: 'scroll',
    CONTACT: 'contact',
    DOWNLOAD: 'file_download',
    VIDEO_PLAY: 'video_play',
    FORM_START: 'form_start',
    FORM_SUBMIT: 'form_submit'
  },

  // Business-specific events
  businessEvents: {
    VIRTUAL_OFFICE_VIEW: 'virtual_office_view',
    MEETING_ROOM_BOOKING: 'meeting_room_booking',
    BUSINESS_REGISTRATION_START: 'business_registration_start',
    SERVICE_INQUIRY: 'service_inquiry',
    PRICE_CHECK: 'price_check',
    LOCATION_SELECT: 'location_select'
  }
};

// Initialize data layer if it doesn't exist
declare global {
  interface Window {
    dataLayer: any[];
    gtag?: (...args: any[]) => void;
  }
}

if (typeof window !== 'undefined') {
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function() {
    window.dataLayer.push(arguments);
  };
}
