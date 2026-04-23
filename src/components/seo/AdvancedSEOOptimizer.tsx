
import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAnalytics } from '@/components/analytics/AnalyticsProvider';

export const AdvancedSEOOptimizer: React.FC = () => {
  const location = useLocation();
  const { trackEvent } = useAnalytics();

  useEffect(() => {
    // Advanced SEO optimizations
    const optimizeSEO = () => {
      // Add structured data for breadcrumbs automatically
      const breadcrumbSchema = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": generateBreadcrumbSchema()
      };

      // Update or create breadcrumb schema
      let breadcrumbScript = document.querySelector('script[data-schema="breadcrumb"]') as HTMLScriptElement;
      if (!breadcrumbScript) {
        breadcrumbScript = document.createElement('script');
        breadcrumbScript.type = 'application/ld+json';
        breadcrumbScript.setAttribute('data-schema', 'breadcrumb');
        document.head.appendChild(breadcrumbScript);
      }
      breadcrumbScript.textContent = JSON.stringify(breadcrumbSchema);

      // Optimize meta descriptions based on page content
      optimizeMetaDescription();

      // Canonical URLs managed by ComprehensiveSEO via react-helmet-async

      // Optimize heading structure
      optimizeHeadingStructure();

      // Add missing alt text to images
      optimizeImageAltText();
    };

    const generateBreadcrumbSchema = () => {
      const pathSegments = location.pathname.split('/').filter(Boolean);
      const breadcrumbs = [
        { name: 'Home', url: '/' },
        ...pathSegments.map((segment, index) => ({
          name: formatSegmentName(segment),
          url: '/' + pathSegments.slice(0, index + 1).join('/')
        }))
      ];

      return breadcrumbs.map((item, index) => ({
        "@type": "ListItem",
        "position": index + 1,
        "name": item.name,
        "item": `${window.location.origin}${item.url}`
      }));
    };

    const formatSegmentName = (segment: string) => {
      return segment
        .split('-')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
    };

    const optimizeMetaDescription = () => {
      let metaDescription = document.querySelector('meta[name="description"]') as HTMLMetaElement;
      if (!metaDescription) {
        metaDescription = document.createElement('meta');
        metaDescription.name = 'description';
        document.head.appendChild(metaDescription);
      }

      // If no description is set, generate one from page content
      if (!metaDescription.content) {
        const h1 = document.querySelector('h1')?.textContent;
        const firstParagraph = document.querySelector('p')?.textContent;
        
        if (h1 && firstParagraph) {
          const description = `${h1}. ${firstParagraph.substring(0, 100)}...`;
          metaDescription.content = description;
        }
      }
    };


    const optimizeHeadingStructure = () => {
      const headings = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
      let hasH1 = false;
      
      headings.forEach(heading => {
        if (heading.tagName === 'H1') {
          if (hasH1) {
            // Convert additional H1s to H2s
            const newH2 = document.createElement('h2');
            newH2.innerHTML = heading.innerHTML;
            newH2.className = heading.className;
            heading.parentNode?.replaceChild(newH2, heading);
          } else {
            hasH1 = true;
          }
        }
      });
    };

    const optimizeImageAltText = () => {
      const images = document.querySelectorAll('img:not([alt])');
      images.forEach((img, index) => {
        const imgElement = img as HTMLImageElement;
        const src = imgElement.src;
        
        // Generate alt text from src or context
        let altText = '';
        if (src.includes('logo')) {
          altText = 'WorkCentral Logo';
        } else if (src.includes('service')) {
          altText = 'WorkCentral Service Image';
        } else {
          altText = `WorkCentral Image ${index + 1}`;
        }
        
        imgElement.alt = altText;
      });
    };

    // Run optimizations after content loads
    setTimeout(optimizeSEO, 1000);

    // Track SEO metrics
    trackEvent('seo_optimization', {
      page: location.pathname,
      timestamp: new Date().toISOString(),
    });
  }, [location.pathname, trackEvent]);

  // Monitor Core Web Vitals for SEO
  useEffect(() => {
    const monitorWebVitals = () => {
      if ('PerformanceObserver' in window) {
        // Monitor LCP for SEO
        const lcpObserver = new PerformanceObserver((entryList) => {
          const entries = entryList.getEntries();
          const lastEntry = entries[entries.length - 1];
          
          if (lastEntry.startTime > 2500) {
            trackEvent('seo_performance_issue', {
              metric: 'LCP',
              value: lastEntry.startTime,
              page: location.pathname,
            });
          }
        });

        try {
          lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });
        } catch (e) {
          console.debug('LCP observation not supported');
        }

        return () => lcpObserver.disconnect();
      }
    };

    const cleanup = monitorWebVitals();
    return cleanup;
  }, [location.pathname, trackEvent]);

  return null;
};
