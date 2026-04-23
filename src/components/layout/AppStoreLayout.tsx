
import React from 'react';
import { useIsMobile } from '@/hooks/use-mobile';
import { AppStoreReadiness } from '@/components/mobile/AppStoreReadiness';
import { isNativeApp } from '@/utils/capacitor/platformDetector';

interface AppStoreLayoutProps {
  children: React.ReactNode;
}

export const AppStoreLayout: React.FC<AppStoreLayoutProps> = ({ children }) => {
  const isMobile = useIsMobile();

  return (
    <>
      {children}
      {(isMobile || isNativeApp()) && <AppStoreReadiness />}
    </>
  );
};
