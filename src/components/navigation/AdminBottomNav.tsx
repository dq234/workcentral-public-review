import React from 'react';
import { LayoutDashboard, Users, CreditCard, Settings, BarChart3 } from 'lucide-react';
import { PortalBottomNav, PortalNavItem } from './PortalBottomNav';

const adminNavItems: PortalNavItem[] = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/app/admin/dashboard' },
  { icon: Users, label: 'Users', path: '/app/admin/users' },
  { icon: CreditCard, label: 'Billing', path: '/app/admin/billing' },
  { icon: BarChart3, label: 'Analytics', path: '/app/admin/analytics' },
  { icon: Settings, label: 'Settings', path: '/app/admin/settings' },
];

export const AdminBottomNav: React.FC = () => {
  return <PortalBottomNav items={adminNavItems} />;
};

export default AdminBottomNav;
