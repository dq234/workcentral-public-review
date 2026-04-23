import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { 
  FolderPlus, 
  Plus, 
  Users, 
  Calendar, 
  Target,
  BarChart3,
  Clock,
  CheckSquare,
  GitBranch,
  FileText,
  Settings,
  Kanban
} from 'lucide-react';

interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<any>;
  description: string;
}

const projectsNavItems: NavItem[] = [
  {
    name: 'Project Overview',
    href: '/internal/projects?tab=overview',
    icon: FolderPlus,
    description: 'View all active projects'
  },
  {
    name: 'Create Project',
    href: '/internal/projects?tab=new-project',
    icon: Plus,
    description: 'Start a new project'
  },
  {
    name: 'Kanban Board',
    href: '/internal/projects?tab=kanban',
    icon: Kanban,
    description: 'Visual project workflow'
  },
  {
    name: 'Task Management',
    href: '/internal/projects?tab=tasks',
    icon: CheckSquare,
    description: 'Track project tasks'
  },
  {
    name: 'Team Allocation',
    href: '/internal/projects?tab=team',
    icon: Users,
    description: 'Manage team assignments'
  },
  {
    name: 'Timeline & Milestones',
    href: '/internal/projects?tab=timeline',
    icon: Calendar,
    description: 'Project schedules and deadlines'
  },
  {
    name: 'Progress Tracking',
    href: '/internal/projects?tab=progress',
    icon: Target,
    description: 'Monitor project progress'
  },
  {
    name: 'Time Tracking',
    href: '/internal/projects?tab=time',
    icon: Clock,
    description: 'Track time spent on tasks'
  },
  {
    name: 'Project Reports',
    href: '/internal/projects?tab=reports',
    icon: BarChart3,
    description: 'Generate project analytics'
  }
];

interface InternalProjectsNavigationProps {
  collapsed?: boolean;
}

const InternalProjectsNavigation: React.FC<InternalProjectsNavigationProps> = ({ 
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
    'Project Management': projectsNavItems.slice(0, 4),
    'Team & Timeline': projectsNavItems.slice(4, 7),
    'Analytics': projectsNavItems.slice(7)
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

export default InternalProjectsNavigation;