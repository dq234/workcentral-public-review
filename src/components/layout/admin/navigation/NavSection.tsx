
import React from 'react';
import NavItem from './NavItem';
import { NavItem as NavItemType } from './types';

type NavSectionProps = {
  title: string;
  items: NavItemType[];
  isActive: (path: string) => boolean;
  collapsed: boolean;
};

const NavSection: React.FC<NavSectionProps> = ({ 
  title, 
  items, 
  isActive, 
  collapsed 
}) => {
  return (
    <div className="space-y-1">
      {!collapsed && <p className="text-xs font-medium text-muted-foreground px-3 py-1">{title}</p>}
      {items.map((item) => (
        <NavItem
          key={item.href}
          item={item}
          active={isActive(item.href)}
          collapsed={collapsed}
        />
      ))}
    </div>
  );
};

export default NavSection;
