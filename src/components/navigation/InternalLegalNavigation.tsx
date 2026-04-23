import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { 
  FileText, 
  Plus, 
  Users, 
  Shield, 
  Scale,
  Building2,
  AlertTriangle,
  Calendar,
  BookOpen,
  CheckCircle,
  Gavel,
  FileCheck
} from 'lucide-react';

interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<any>;
  description: string;
}

const legalNavItems: NavItem[] = [
  {
    name: 'Contract Manager',
    href: '/internal/legal?tab=contracts',
    icon: FileText,
    description: 'Manage contracts and agreements'
  },
  {
    name: 'Create Contract',
    href: '/internal/legal?tab=new-contract',
    icon: Plus,
    description: 'Generate new legal documents'
  },
  {
    name: 'Legal Cases',
    href: '/internal/legal?tab=cases',
    icon: Gavel,
    description: 'Track legal cases and disputes'
  },
  {
    name: 'Compliance',
    href: '/internal/legal?tab=compliance',
    icon: Shield,
    description: 'Monitor regulatory compliance'
  },
  {
    name: 'Risk Assessment',
    href: '/internal/legal?tab=risk',
    icon: AlertTriangle,
    description: 'Legal risk evaluation'
  },
  {
    name: 'Legal Calendar',
    href: '/internal/legal?tab=calendar',
    icon: Calendar,
    description: 'Track deadlines and hearings'
  },
  {
    name: 'Document Library',
    href: '/internal/legal?tab=documents',
    icon: BookOpen,
    description: 'Legal document templates'
  },
  {
    name: 'Approvals',
    href: '/internal/legal?tab=approvals',
    icon: CheckCircle,
    description: 'Review and approve documents'
  }
];

interface InternalLegalNavigationProps {
  collapsed?: boolean;
}

const InternalLegalNavigation: React.FC<InternalLegalNavigationProps> = ({ 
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
    'Document Management': legalNavItems.slice(0, 3),
    'Compliance & Risk': legalNavItems.slice(3, 6),
    'Operations': legalNavItems.slice(6)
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

export default InternalLegalNavigation;