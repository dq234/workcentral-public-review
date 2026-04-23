import React from 'react';
import { Home, Calendar, LayoutGrid, CreditCard, Settings } from 'lucide-react';
import { PortalBottomNav, PortalNavItem } from './PortalBottomNav';

const appNavItems: PortalNavItem[] = [
  { icon: Home, label: 'Home', path: '/app/dashboard' },
  { icon: Calendar, label: 'Bookings', path: '/app/bookings' },
  { icon: LayoutGrid, label: 'Services', path: '/app/my-services' },
  { icon: CreditCard, label: 'Billing', path: '/app/billing' },
  { icon: Settings, label: 'Settings', path: '/app/settings' },
];

export const AppBottomNav: React.FC = () => {
  return <PortalBottomNav items={appNavItems} />;
};

export default AppBottomNav;
