
import React from 'react';
import { useIsMobile } from '@/hooks/use-mobile';
import { ResponsiveWebsiteLayout } from './ResponsiveWebsiteLayout';

interface WebsiteLayoutProps {
  children: React.ReactNode;
  title?: string;
  showBackButton?: boolean;
  onBackClick?: () => void;
  hideNavigation?: boolean;
}

const WebsiteLayout: React.FC<WebsiteLayoutProps> = (props) => {
  return <ResponsiveWebsiteLayout {...props} />;
};

export default WebsiteLayout;
