import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { 
  Crown, 
  Plus, 
  BarChart3, 
  Target, 
  Users,
  DollarSign,
  TrendingUp,
  Calendar,
  FileText,
  AlertCircle,
  Settings,
  Globe
} from 'lucide-react';

interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<any>;
  description: string;
}

const executiveNavItems: NavItem[] = [
  {
    name: 'Executive Dashboard',
    href: '/internal/executive?tab=dashboard',
    icon: Crown,
    description: 'High-level business overview'
  },
  {
    name: 'Strategic Planning',
    href: '/internal/executive?tab=strategy',
    icon: Target,
    description: 'Long-term strategic initiatives'
  },
  {
    name: 'Financial Overview',
    href: '/internal/executive?tab=financial',
    icon: DollarSign,
    description: 'Executive financial insights'
  },
  {
    name: 'Performance Metrics',
    href: '/internal/executive?tab=performance',
    icon: BarChart3,
    description: 'Key performance indicators'
  },
  {
    name: 'Leadership Team',
    href: '/internal/executive?tab=leadership',
    icon: Users,
    description: 'Executive team management'
  },
  {
    name: 'Board Reports',
    href: '/internal/executive?tab=reports',
    icon: FileText,
    description: 'Board meeting reports'
  },
  {
    name: 'Risk Management',
    href: '/internal/executive?tab=risk',
    icon: AlertCircle,
    description: 'Enterprise risk assessment'
  },
  {
    name: 'Executive Calendar',
    href: '/internal/executive?tab=calendar',
    icon: Calendar,
    description: 'Executive scheduling'
  },
  {
    name: 'Market Intelligence',
    href: '/internal/executive?tab=market',
    icon: Globe,
    description: 'Market trends and intelligence'
  },
  {
    name: 'Growth Analytics',
    href: '/internal/executive?tab=growth',
    icon: TrendingUp,
    description: 'Business growth analysis'
  }
];

interface InternalExecutiveNavigationProps {
  collapsed?: boolean;
}

const InternalExecutiveNavigation: React.FC<InternalExecutiveNavigationProps> = ({ 
  collapsed = false 
}) => {
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const currentTab = searchParams.get('tab') || '';
  
  // Check if a nav item is active based on the current tab
  const isNavItemActive = (item: NavItem) => {
    const urlParams = new URL(item.href, window.location.origin).searchParams;
    const itemTab = urlParams.get('tab');
    return itemTab === currentTab;
  };

  // Group navigation items by category
  const groupedNavItems = {
    'Strategic Overview': executiveNavItems.slice(0, 4),
    'Leadership & Governance': executiveNavItems.slice(4, 7),
    'Intelligence & Growth': executiveNavItems.slice(7)
  };

  return (
    <div className="h-full">
      {/* Enhanced Navigation */}
      <nav className="p-4 space-y-6">
        {/* Grouped Navigation Items */}
        {Object.entries(groupedNavItems).map(([group, items]) => (
          <div key={group} className="space-y-2">
            {!collapsed && (
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-2">
                {group}
              </h4>
            )}
            <div className="space-y-1">
              {items.map((item) => {
                const Icon = item.icon;
                const isActive = isNavItemActive(item);
                
                return (
                  <NavLink
                    key={item.name}
                    to={item.href}
                    className={({ isActive: linkActive }) => 
                      `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all story-link hover-scale ${
                        isActive 
                          ? 'bg-primary text-primary-foreground shadow-md' 
                          : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                      } ${collapsed ? 'justify-center' : ''}`
                    }
                    title={collapsed ? item.name : undefined}
                  >
                    <Icon className="h-4 w-4 flex-shrink-0" />
                    {!collapsed && (
                      <div className="flex-1 min-w-0">
                        <div className="font-medium truncate">{item.name}</div>
                        <div className="text-xs opacity-75 truncate">{item.description}</div>
                      </div>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
    </div>
  );
};

export default InternalExecutiveNavigation;