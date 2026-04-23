
import React from 'react';
import { useIsMobile } from '@/hooks/use-mobile';
import { NativeMobileLayout } from '@/components/mobile/NativeMobileLayout';
import { Header } from '@/components/website/Header';
import { AppStoreLayout } from './AppStoreLayout';
import { isNativeApp } from '@/utils/capacitor/platformDetector';

interface NativeResponsiveLayoutProps {
  children: React.ReactNode;
  title?: string;
  showBackButton?: boolean;
  onBackClick?: () => void;
  hideNavigation?: boolean;
}

export const NativeResponsiveLayout: React.FC<NativeResponsiveLayoutProps> = ({
  children,
  title,
  showBackButton,
  onBackClick,
  hideNavigation
}) => {
  const isMobile = useIsMobile();

  // Use native mobile layout for mobile devices (both native and web)
  if (isMobile) {
    return (
      <AppStoreLayout>
        <NativeMobileLayout
          title={title}
          showBackButton={showBackButton}
          onBackClick={onBackClick}
          hideNavigation={hideNavigation}
        >
          {children}
        </NativeMobileLayout>
      </AppStoreLayout>
    );
  }

  return (
    <AppStoreLayout>
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-grow pt-20">
          {children}
        </main>
      </div>
    </AppStoreLayout>
  );
};
