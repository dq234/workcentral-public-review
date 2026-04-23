
import React from 'react';
import { useIsMobile } from '@/hooks/use-mobile';
import { MobileLayout } from '@/components/mobile/MobileLayout';
import { MobileNavigation } from '@/components/mobile/MobileNavigation';
import { Header } from '@/components/website/Header';
import Footer from '@/components/layout/Footer';
import StickyCtaBar from '@/components/marketing/StickyCtaBar';
import AnnouncementBar from '@/components/shared/AnnouncementBar';

interface ResponsiveWebsiteLayoutProps {
  children: React.ReactNode;
  title?: string;
  showBackButton?: boolean;
  onBackClick?: () => void;
  hideNavigation?: boolean;
}

export const ResponsiveWebsiteLayout: React.FC<ResponsiveWebsiteLayoutProps> = ({
  children,
  title,
  showBackButton,
  onBackClick,
  hideNavigation
}) => {
  const isMobile = useIsMobile();

  if (isMobile) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <AnnouncementBar />
        <Header />
        <main className="flex-grow pt-20 pb-20">
          {children}
        </main>
        {!hideNavigation && <MobileNavigation />}
        <StickyCtaBar />
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <AnnouncementBar />
      <Header />
      <main className="flex-grow pt-20 pb-20">
        {children}
      </main>
      <StickyCtaBar />
      <Footer />
    </div>
  );
};
