import React from 'react';
import { 
  LayoutDashboard, 
  Users, 
  Briefcase, 
  Building, 
  DollarSign 
} from 'lucide-react';
import { PortalBottomNav, PortalNavItem } from './PortalBottomNav';

const internalNavItems: PortalNavItem[] = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/internal' },
  { icon: Building, label: 'Hub Ops', path: '/internal/hub-operations' },
  { icon: DollarSign, label: 'Sales', path: '/internal/sales' },
  { icon: Users, label: 'HR', path: '/internal/hr' },
  { icon: Briefcase, label: 'Projects', path: '/internal/projects' },
];

export const InternalBottomNav: React.FC = () => {
  return <PortalBottomNav items={internalNavItems} />;
};

export default InternalBottomNav;
