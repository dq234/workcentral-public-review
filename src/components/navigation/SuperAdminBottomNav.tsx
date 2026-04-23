import React from 'react';
import { 
  LayoutDashboard, 
  Shield, 
  Users, 
  Activity, 
  Settings 
} from 'lucide-react';
import { PortalBottomNav, PortalNavItem } from './PortalBottomNav';

const superAdminNavItems: PortalNavItem[] = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/super-admin/dashboard' },
  { icon: Users, label: 'Users', path: '/super-admin/user-management' },
  { icon: Shield, label: 'Security', path: '/super-admin/security' },
  { icon: Activity, label: 'Monitor', path: '/super-admin/performance-monitoring' },
  { icon: Settings, label: 'Settings', path: '/super-admin/settings' },
];

export const SuperAdminBottomNav: React.FC = () => {
  return <PortalBottomNav items={superAdminNavItems} />;
};

export default SuperAdminBottomNav;
