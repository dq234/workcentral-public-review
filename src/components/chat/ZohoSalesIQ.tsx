
import React, { useEffect } from 'react';

const ZohoSalesIQ: React.FC = () => {
  useEffect(() => {
    // Initialize Zoho SalesIQ with proper error handling
    const initZohoSalesIQ = () => {
      try {
        if (typeof window !== 'undefined') {
          // Create the SalesIQ initialization script
          const script = document.createElement('script');
          script.innerHTML = `
            var $zoho = $zoho || {};
            $zoho.salesiq = $zoho.salesiq || {
              widgetcode: "siqc8b5438157b80c5e280b4dfb49cf045db4b2e3f0a5a1d2",
              values: {},
              ready: function() {
                // SalesIQ is ready
                console.log('Zoho SalesIQ initialized');
                
                // Set visitor info if available
                const userEmail = localStorage.getItem('user_email');
                if (userEmail) {
                  $zoho.salesiq.visitor.email(userEmail);
                }
                
                // Set custom variables
                $zoho.salesiq.visitor.info({
                  "Platform": "WorkCentral Web App",
                  "Page": window.location.pathname
                });
              }
            };
            
            var script = document.createElement("script");
            script.type = "text/javascript";
            script.id = "zsiqscript";
            script.defer = true;
            script.src = "https://widget.salesiq.zoho.com/widget";
            document.getElementsByTagName("head")[0].appendChild(script);
          `;
          
          document.head.appendChild(script);
        }
      } catch (error) {
        console.error('Failed to initialize Zoho SalesIQ:', error);
      }
    };

    // Initialize after a short delay to ensure DOM is ready
    const timeoutId = setTimeout(initZohoSalesIQ, 1000);
    
    return () => {
      clearTimeout(timeoutId);
      // Cleanup: Remove SalesIQ script if component unmounts
      const existingScript = document.getElementById('zsiqscript');
      if (existingScript) {
        existingScript.remove();
      }
    };
  }, []);

  return null; // This component doesn't render anything
};

export default ZohoSalesIQ;
