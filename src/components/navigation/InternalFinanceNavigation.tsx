import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { 
  FileText, 
  Plus, 
  Users, 
  CreditCard, 
  Calculator, 
  DollarSign,
  PieChart,
  TrendingUp,
  BarChart3,
  Target,
  Receipt,
  Building2,
  Briefcase
} from 'lucide-react';

interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<any>;
  description: string;
}

const businessNavItems: NavItem[] = [
  {
    name: 'Invoice Manager',
    href: '/internal/finance?tab=invoicing',
    icon: FileText,
    description: 'Manage client invoices and billing'
  },
  {
    name: 'Create Invoice',
    href: '/internal/finance?tab=new-invoice',
    icon: Plus,
    description: 'Generate new client invoices'
  },
  {
    name: 'Clients',
    href: '/internal/finance?tab=clients',
    icon: Users,
    description: 'Manage client information'
  },
  {
    name: 'Payments',
    href: '/internal/finance?tab=payments',
    icon: CreditCard,
    description: 'Process and track payments'
  },
  {
    name: 'Payroll',
    href: '/internal/finance?tab=payroll',
    icon: DollarSign,
    description: 'Employee payroll management'
  },
  {
    name: 'Tax Compliance',
    href: '/internal/finance?tab=tax',
    icon: Calculator,
    description: 'Tax reporting and compliance'
  }
];

const internalNavItems: NavItem[] = [
  {
    name: 'Budget Management',
    href: '/internal/finance?mode=internal&tab=budgets',
    icon: Target,
    description: 'Track departmental budgets'
  },
  {
    name: 'Expense Tracking',
    href: '/internal/finance?mode=internal&tab=expenses',
    icon: Receipt,
    description: 'Monitor internal expenses'
  },
  {
    name: 'Financial Reports',
    href: '/internal/finance?mode=internal&tab=reports',
    icon: BarChart3,
    description: 'Generate financial reports'
  },
  {
    name: 'Cash Flow',
    href: '/internal/finance?mode=internal&tab=cash-flow',
    icon: TrendingUp,
    description: 'Monitor cash flow trends'
  },
  {
    name: 'Analytics',
    href: '/internal/finance?mode=internal&tab=analytics',
    icon: PieChart,
    description: 'Financial analytics dashboard'
  }
];

interface InternalFinanceNavigationProps {
  mode?: 'business' | 'internal';
  collapsed?: boolean;
}

const InternalFinanceNavigation: React.FC<InternalFinanceNavigationProps> = ({ 
  mode = 'business',
  collapsed = false 
}) => {
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const currentMode = searchParams.get('mode') || 'business';
  const currentTab = searchParams.get('tab') || '';
  
  const navItems = currentMode === 'business' ? businessNavItems : internalNavItems;

  // Check if a nav item is active based on the current tab
  const isNavItemActive = (item: NavItem) => {
    const urlParams = new URL(item.href, window.location.origin).searchParams;
    const itemTab = urlParams.get('tab');
    const itemMode = urlParams.get('mode') || 'business';
    
    return itemTab === currentTab && itemMode === currentMode;
  };

  // Group navigation items by category
  const groupedNavItems = {
    'Core Operations': navItems.slice(0, 3),
    'Management': navItems.slice(3, 5),
    'Analytics': navItems.slice(5)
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

export default InternalFinanceNavigation;