import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { 
  Megaphone, 
  Plus, 
  Users, 
  Mail, 
  Target,
  BarChart3,
  Calendar,
  Globe,
  Image,
  TrendingUp,
  Share2,
  Zap
} from 'lucide-react';

interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<any>;
  description: string;
}

const marketingNavItems: NavItem[] = [
  {
    name: 'Campaign Dashboard',
    href: '/internal/marketing?tab=dashboard',
    icon: Megaphone,
    description: 'Overview of all campaigns'
  },
  {
    name: 'Create Campaign',
    href: '/internal/marketing?tab=new-campaign',
    icon: Plus,
    description: 'Launch a new marketing campaign'
  },
  {
    name: 'Audience Segments',
    href: '/internal/marketing?tab=audience',
    icon: Users,
    description: 'Manage customer segments'
  },
  {
    name: 'Email Marketing',
    href: '/internal/marketing?tab=email',
    icon: Mail,
    description: 'Email campaigns and automation'
  },
  {
    name: 'Social Media',
    href: '/internal/marketing?tab=social',
    icon: Share2,
    description: 'Social media management'
  },
  {
    name: 'Content Library',
    href: '/internal/marketing?tab=content',
    icon: Image,
    description: 'Marketing assets and content'
  },
  {
    name: 'Lead Generation',
    href: '/internal/marketing?tab=leads',
    icon: Target,
    description: 'Lead capture and nurturing'
  },
  {
    name: 'Campaign Calendar',
    href: '/internal/marketing?tab=calendar',
    icon: Calendar,
    description: 'Schedule marketing activities'
  },
  {
    name: 'Performance Analytics',
    href: '/internal/marketing?tab=analytics',
    icon: BarChart3,
    description: 'Campaign performance metrics'
  },
  {
    name: 'ROI Tracking',
    href: '/internal/marketing?tab=roi',
    icon: TrendingUp,
    description: 'Marketing return on investment'
  }
];

interface InternalMarketingNavigationProps {
  collapsed?: boolean;
}

const InternalMarketingNavigation: React.FC<InternalMarketingNavigationProps> = ({ 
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
    'Campaign Management': marketingNavItems.slice(0, 4),
    'Content & Channels': marketingNavItems.slice(4, 7),
    'Analytics & Planning': marketingNavItems.slice(7)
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

export default InternalMarketingNavigation;