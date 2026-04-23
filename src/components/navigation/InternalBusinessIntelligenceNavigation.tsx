import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { 
  Brain, 
  Plus, 
  BarChart3, 
  TrendingUp, 
  PieChart,
  Database,
  Target,
  Zap,
  Settings,
  Eye,
  Filter,
  Download
} from 'lucide-react';

interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<any>;
  description: string;
}

const biNavItems: NavItem[] = [
  {
    name: 'BI Dashboard',
    href: '/internal/bi?tab=dashboard',
    icon: Brain,
    description: 'Executive intelligence overview'
  },
  {
    name: 'Create Report',
    href: '/internal/bi?tab=new-report',
    icon: Plus,
    description: 'Build custom analytics reports'
  },
  {
    name: 'Data Visualization',
    href: '/internal/bi?tab=visualization',
    icon: BarChart3,
    description: 'Interactive charts and graphs'
  },
  {
    name: 'Trend Analysis',
    href: '/internal/bi?tab=trends',
    icon: TrendingUp,
    description: 'Identify business trends'
  },
  {
    name: 'Performance Metrics',
    href: '/internal/bi?tab=metrics',
    icon: Target,
    description: 'KPI tracking and monitoring'
  },
  {
    name: 'Data Sources',
    href: '/internal/bi?tab=sources',
    icon: Database,
    description: 'Manage data connections'
  },
  {
    name: 'Predictive Analytics',
    href: '/internal/bi?tab=predictive',
    icon: Zap,
    description: 'AI-powered forecasting'
  },
  {
    name: 'Custom Views',
    href: '/internal/bi?tab=views',
    icon: Eye,
    description: 'Personalized data views'
  },
  {
    name: 'Data Filtering',
    href: '/internal/bi?tab=filters',
    icon: Filter,
    description: 'Advanced data filtering'
  },
  {
    name: 'Export & Reports',
    href: '/internal/bi?tab=export',
    icon: Download,
    description: 'Export data and generate reports'
  }
];

interface InternalBusinessIntelligenceNavigationProps {
  collapsed?: boolean;
}

const InternalBusinessIntelligenceNavigation: React.FC<InternalBusinessIntelligenceNavigationProps> = ({ 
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
    'Analytics & Reporting': biNavItems.slice(0, 4),
    'Data Management': biNavItems.slice(4, 7),
    'Advanced Tools': biNavItems.slice(7)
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

export default InternalBusinessIntelligenceNavigation;