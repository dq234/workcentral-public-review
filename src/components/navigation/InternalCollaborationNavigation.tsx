import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { 
  Users, 
  Plus, 
  MessageSquare, 
  Calendar, 
  FileText,
  Share2,
  Video,
  Clock,
  Bell,
  Archive,
  Settings,
  Workflow
} from 'lucide-react';

interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<any>;
  description: string;
}

const collaborationNavItems: NavItem[] = [
  {
    name: 'Team Workspace',
    href: '/internal/collaboration?tab=workspace',
    icon: Users,
    description: 'Central team collaboration hub'
  },
  {
    name: 'Create Team Space',
    href: '/internal/collaboration?tab=new-space',
    icon: Plus,
    description: 'Set up new collaboration space'
  },
  {
    name: 'Team Chat',
    href: '/internal/collaboration?tab=chat',
    icon: MessageSquare,
    description: 'Real-time team messaging'
  },
  {
    name: 'Video Meetings',
    href: '/internal/collaboration?tab=meetings',
    icon: Video,
    description: 'Schedule and join meetings'
  },
  {
    name: 'Shared Documents',
    href: '/internal/collaboration?tab=documents',
    icon: FileText,
    description: 'Collaborative document editing'
  },
  {
    name: 'File Sharing',
    href: '/internal/collaboration?tab=files',
    icon: Share2,
    description: 'Share and manage team files'
  },
  {
    name: 'Team Calendar',
    href: '/internal/collaboration?tab=calendar',
    icon: Calendar,
    description: 'Shared team scheduling'
  },
  {
    name: 'Notifications',
    href: '/internal/collaboration?tab=notifications',
    icon: Bell,
    description: 'Team updates and alerts'
  },
  {
    name: 'Workflow Automation',
    href: '/internal/collaboration?tab=workflows',
    icon: Workflow,
    description: 'Automate team processes'
  }
];

interface InternalCollaborationNavigationProps {
  collapsed?: boolean;
}

const InternalCollaborationNavigation: React.FC<InternalCollaborationNavigationProps> = ({ 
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
    'Team Spaces': collaborationNavItems.slice(0, 3),
    'Communication': collaborationNavItems.slice(3, 6),
    'Productivity': collaborationNavItems.slice(6)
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

export default InternalCollaborationNavigation;