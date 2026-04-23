/**
 * ZohoSalesIQProvider — single entry point for Zoho SalesIQ integration.
 * All SalesIQ script loading and configuration is centralized here.
 * No other file should inject Zoho scripts directly.
 */
import React from 'react';
import PublicEngagementLauncher from '@/components/engagement/PublicEngagementLauncher';

interface ZohoSalesIQProviderProps {
  children: React.ReactNode;
}

/**
 * Mounts the public engagement launcher (which handles SalesIQ + WhatsApp).
 * The actual SalesIQ loading is done by useSalesIQ hook inside the launcher.
 */
export const ZohoSalesIQProvider: React.FC<ZohoSalesIQProviderProps> = ({ children }) => {
  return (
    <>
      {children}
      <PublicEngagementLauncher />
    </>
  );
};

export default ZohoSalesIQProvider;
