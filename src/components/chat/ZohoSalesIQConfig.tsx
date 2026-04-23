
import React, { useEffect } from 'react';

interface ZohoSalesIQConfigProps {
  userEmail?: string;
  userName?: string;
  userPhone?: string;
  customData?: Record<string, any>;
}

const ZohoSalesIQConfig: React.FC<ZohoSalesIQConfigProps> = ({
  userEmail,
  userName,
  userPhone,
  customData = {}
}) => {
  useEffect(() => {
    // Configure Zoho SalesIQ when user data changes
    const configureZohoSalesIQ = () => {
      try {
        if (typeof window !== 'undefined' && (window as any).$zoho?.salesiq) {
          const salesiq = (window as any).$zoho.salesiq;
          
          // Set visitor information
          if (userEmail) {
            salesiq.visitor.email(userEmail);
          }
          
          if (userName) {
            salesiq.visitor.name(userName);
          }
          
          if (userPhone) {
            salesiq.visitor.contactnumber(userPhone);
          }
          
          // Set custom information
          const customInfo = {
            "Platform": "WorkCentral",
            "User Type": userEmail ? "Registered" : "Guest",
            "Current Page": window.location.pathname,
            ...customData
          };
          
          salesiq.visitor.info(customInfo);
          
          console.log('Zoho SalesIQ configured with user data');
        }
      } catch (error) {
        console.error('Failed to configure Zoho SalesIQ:', error);
      }
    };

    // Configure immediately if SalesIQ is already loaded
    if ((window as any).$zoho?.salesiq) {
      configureZohoSalesIQ();
    } else {
      // Wait for SalesIQ to load
      const checkInterval = setInterval(() => {
        if ((window as any).$zoho?.salesiq) {
          configureZohoSalesIQ();
          clearInterval(checkInterval);
        }
      }, 500);

      // Cleanup interval after 10 seconds
      setTimeout(() => clearInterval(checkInterval), 10000);
    }
  }, [userEmail, userName, userPhone, customData]);

  return null;
};

export default ZohoSalesIQConfig;
