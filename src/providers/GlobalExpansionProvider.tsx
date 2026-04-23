// @ts-nocheck
import React, { ReactNode } from 'react';
import { LanguageProvider } from '@/lib/i18n';
import { PricingProvider } from '@/contexts/PricingContext';

interface GlobalExpansionProviderProps {
  children: ReactNode;
  defaultLocale?: string;
  defaultCurrency?: string;
}

/**
 * Unified provider for all global expansion features
 * Combines language, currency, and compliance management
 */
export function GlobalExpansionProvider({ 
  children, 
  defaultLocale,
  defaultCurrency 
}: GlobalExpansionProviderProps) {
  return (
    <LanguageProvider defaultLocale={defaultLocale}>
      <PricingProvider defaultCurrency={defaultCurrency as any}>
        {children}
      </PricingProvider>
    </LanguageProvider>
  );
}

export default GlobalExpansionProvider;