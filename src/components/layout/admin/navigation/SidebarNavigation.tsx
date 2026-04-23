
import React from 'react';
import { useLocation } from 'react-router-dom';
import NavItem from './NavItem';
import NavSection from './NavSection';
import { navigationConfig } from './navigationConfig';
import { NavItem as NavItemType } from './types';
import { LayoutDashboard } from 'lucide-react';

type SidebarNavigationProps = {
  collapsed: boolean;
};

const SidebarNavigation: React.FC<SidebarNavigationProps> = ({ collapsed }) => {
  const location = useLocation();

  // Function to determine if a nav item is active based on current path
  const isActive = (path: string) => {
    // Handle exact match for dashboard
    if (path === "/app/admin" && location.pathname === "/app/admin") {
      return true;
    }
    // Handle nested paths
    return location.pathname.startsWith(`${path}/`);
  };

  // Convert NavigationItem to NavItem format
  const convertToNavItem = (item: any): NavItemType => ({
    label: item.title,
    icon: React.createElement(item.icon),
    href: item.href
  });

  // Create dashboard link for admin
  const dashboardNavItem: NavItemType = {
    label: "Dashboard",
    icon: React.createElement(LayoutDashboard),
    href: "/app/admin"
  };

  return (
    <div className="space-y-6">
      {/* Main Dashboard link */}
      <div className="space-y-1">
        <NavItem
          key={dashboardNavItem.href}
          item={dashboardNavItem}
          active={isActive(dashboardNavItem.href)}
          collapsed={collapsed}
        />
      </div>

      {/* Nav sections from navigationConfig */}
      {navigationConfig.map((section) => (
        <NavSection
          key={section.title}
          title={section.title}
          items={section.items.map(convertToNavItem)}
          isActive={isActive}
          collapsed={collapsed}
        />
      ))}
    </div>
  );
};

export default SidebarNavigation;
