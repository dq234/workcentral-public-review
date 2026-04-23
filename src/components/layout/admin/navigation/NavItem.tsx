
import React from 'react';
import { Link } from 'react-router-dom';
import { NavItem as NavItemType } from './types';

type NavItemProps = { 
  item: NavItemType; 
  active: boolean;
  collapsed: boolean;
};

const NavItem: React.FC<NavItemProps> = ({ item, active, collapsed }) => (
  <Link
    to={item.href}
    className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${
      active 
        ? "bg-primary text-primary-foreground" 
        : "hover:bg-muted text-muted-foreground hover:text-foreground"
    }`}
  >
    {item.icon}
    {!collapsed && <span>{item.label}</span>}
  </Link>
);

export default NavItem;
