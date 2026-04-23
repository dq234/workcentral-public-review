
// Advanced code splitting and bundle optimization utilities
export const preloadCriticalModules = () => {
  if ('requestIdleCallback' in window) {
    requestIdleCallback(() => {
      // Preload critical modules during idle time
      import('@/components/layout/AppLayout');
      import('@/components/auth/RequireAuth');
      import('@/hooks/useAuth');
    });
  }
};

export const lazyLoadNonCritical = () => {
  if ('requestIdleCallback' in window) {
    requestIdleCallback(() => {
      // Lazy load heavy non-critical modules
      import('@/components/analytics/AdvancedAnalyticsDashboard');
      import('@/pages/app/tools/CRMToolPage');
    });
  }
};

// Resource hints optimizer
export const addResourceHints = () => {
  const head = document.head;
  
  // Preconnect to external domains (Google Fonts already in HTML)
  const additionalDomains = [];
  
  additionalDomains.forEach(domain => {
    const existing = head.querySelector(`link[href="${domain}"]`);
    if (!existing) {
      const link = document.createElement('link');
      link.rel = 'preconnect';
      link.href = domain;
      link.crossOrigin = '';
      head.appendChild(link);
    }
  });
  
  // Optimize existing font links
  const fontLinks = document.querySelectorAll('link[href*="fonts.googleapis.com"]');
  fontLinks.forEach((link: HTMLLinkElement) => {
    const href = link.getAttribute('href');
    if (href && !href.includes('display=swap')) {
      const separator = href.includes('?') ? '&' : '?';
      link.setAttribute('href', `${href}${separator}display=swap`);
    }
  });
};

// Critical CSS inliner
export const inlineCriticalCSS = () => {
  const criticalCSS = `
    /* Critical above-the-fold styles */
    .header { position: fixed; top: 0; width: 100%; z-index: 50; background: white; }
    .hero-section { min-height: 100vh; display: flex; align-items: center; }
    .loading-spinner { 
      display: flex; 
      align-items: center; 
      justify-content: center; 
      height: 100vh; 
    }
    .btn-primary { 
      background: #3b82f6; 
      color: white; 
      padding: 0.75rem 1.5rem; 
      border-radius: 0.5rem; 
      transition: all 0.2s; 
    }
    .btn-primary:hover { background: #2563eb; }
    @media (max-width: 768px) {
      .hero-section { min-height: 80vh; padding: 1rem; }
      .btn-primary { padding: 0.5rem 1rem; font-size: 0.875rem; }
    }
  `;

  const style = document.createElement('style');
  style.textContent = criticalCSS;
  document.head.insertBefore(style, document.head.firstChild);
};
