import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
  useSidebar,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { 
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ChevronRight, Bell } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';

export interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<any>;
  roles?: string[];
  description?: string;
  badge?: number;
  children?: NavItem[];
}

export interface NavGroup {
  title: string;
  items: NavItem[];
}

export interface UnifiedSidebarProps {
  title: string;
  navigation: NavGroup[];
  userRole?: string | string[];
  unreadCount?: number;
  backLink?: {
    label: string;
    href: string;
  };
  className?: string;
}

// P0-1: Secure-by-default role filtering helpers
const normalizeRoles = (role?: string | string[]): string[] => {
  if (!role) return [];
  return Array.isArray(role) ? role.filter(Boolean) : [role].filter(Boolean);
};

const isAllowedByRole = (itemRoles: string[] | undefined, userRoles: string[]): boolean => {
  // No restriction => visible to everyone
  if (!itemRoles || itemRoles.length === 0) return true;
  
  // Secure-by-default: if user roles not loaded, hide restricted items
  if (!userRoles || userRoles.length === 0) return false;
  
  // super_admin sees everything
  if (userRoles.includes('super_admin')) return true;
  
  return itemRoles.some((r) => userRoles.includes(r));
};

const filterNavItemByRole = (item: NavItem, userRoles: string[]): NavItem | null => {
  if (!isAllowedByRole(item.roles, userRoles)) return null;

  const children = item.children?.length
    ? (item.children
        .map((c) => filterNavItemByRole(c, userRoles))
        .filter(Boolean) as NavItem[])
    : undefined;

  return { ...item, ...(children ? { children } : {}) };
};

export const UnifiedSidebar: React.FC<UnifiedSidebarProps> = ({
  title,
  navigation,
  userRole,
  unreadCount = 0,
  backLink,
  className
}) => {
  const { state } = useSidebar();
  const collapsed = state === 'collapsed';
  const location = useLocation();
  const [expandedGroups, setExpandedGroups] = React.useState<Set<string>>(new Set());

  // P0-1: Secure-by-default role filtering with multi-role support
  const userRoles = normalizeRoles(userRole);
  
  const filteredNavigation = navigation.map(group => ({
    ...group,
    items: group.items
      .map(item => filterNavItemByRole(item, userRoles))
      .filter(Boolean) as NavItem[]
  })).filter(group => group.items.length > 0);

  // Check if an item or any of its children match the current route
  const isItemActive = (item: NavItem): boolean => {
    if (location.pathname === item.href) return true;
    if (item.children) {
      return item.children.some(child => 
        location.pathname === child.href || 
        location.pathname.startsWith(child.href + '/')
      );
    }
    return location.pathname.startsWith(item.href + '/');
  };

  // Check if a collapsible is expanded (group category OR nested item)
  const isGroupExpanded = (key: string): boolean => {
    return expandedGroups.has(key);
  };

  // Toggle expansion
  const toggleGroup = (key: string) => {
    setExpandedGroups(prev => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  // Auto-expand collapsible items whose children match the active route
  React.useEffect(() => {
    const keysToExpand = new Set<string>();

    filteredNavigation.forEach(group => {
      group.items.forEach(item => {
        if (item.children && isItemActive(item)) {
          keysToExpand.add(item.name);
        }
      });
    });

    if (keysToExpand.size > 0) {
      setExpandedGroups(prev => {
        const next = new Set(prev);
        keysToExpand.forEach(k => next.add(k));
        return next;
      });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  const renderNavItem = (item: NavItem, isChild = false) => {
    const Icon = item.icon;
    const isActive = isItemActive(item);

    // If item has children, render as collapsible
    if (item.children && item.children.length > 0) {
      const isExpanded = isGroupExpanded(item.name);
      
      return (
        <Collapsible key={item.name} open={isExpanded} onOpenChange={() => toggleGroup(item.name)}>
          <CollapsibleTrigger asChild>
            <SidebarMenuButton 
              className={cn(
                "w-full justify-between",
                isActive && "bg-primary text-primary-foreground"
              )}
            >
              <div className="flex items-center">
                <Icon className="h-4 w-4 mr-2" />
                {!collapsed && <span>{item.name}</span>}
              </div>
              {!collapsed && (
                <ChevronRight 
                  className={cn(
                    "h-4 w-4 transition-transform duration-200",
                    isExpanded && "rotate-90"
                  )} 
                />
              )}
            </SidebarMenuButton>
          </CollapsibleTrigger>
          <CollapsibleContent className="ml-4 mt-1 space-y-1 bg-muted/30 rounded-md p-2 border-l-2 border-primary/20">
            <SidebarMenu>
              {item.children.map(child => (
                <SidebarMenuItem key={child.href}>
                  {renderNavItem(child, true)}
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </CollapsibleContent>
        </Collapsible>
      );
    }

    // Regular nav item
    return (
      <SidebarMenuButton asChild key={item.href}>
        <NavLink
          to={item.href}
          className={({ isActive }) => cn(
            "flex items-center justify-between w-full transition-colors hover:bg-muted/50",
            isActive && "bg-primary text-primary-foreground hover:bg-primary/90",
            isChild && "text-sm py-1.5"
          )}
        >
          <div className="flex items-center">
            <Icon className={cn("mr-2", isChild ? "h-3.5 w-3.5" : "h-4 w-4")} />
            {!collapsed && <span>{item.name}</span>}
          </div>
          {!collapsed && item.badge && item.badge > 0 && (
            <Badge variant="secondary" className="ml-auto">
              {item.badge}
            </Badge>
          )}
        </NavLink>
      </SidebarMenuButton>
    );
  };

  return (
    <Sidebar className={cn("border-r bg-card", className)} collapsible="icon">
      {/* Header */}
      <SidebarHeader className="border-b p-4">
        <div className="flex items-center justify-between">
          <h1 className={cn(
            "font-bold text-foreground transition-all duration-300",
            collapsed ? "text-sm" : "text-xl"
          )}>
            {collapsed ? title.split(' ')[0] : title}
          </h1>
          {!collapsed && unreadCount > 0 && (
            <div className="relative">
              <Bell className="h-5 w-5 text-muted-foreground" />
              <Badge 
                variant="destructive" 
                className="absolute -top-2 -right-2 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs"
              >
                {unreadCount}
              </Badge>
            </div>
          )}
        </div>
      </SidebarHeader>

      {/* Content */}
      <SidebarContent>
        <ScrollArea className="flex-1">
          {filteredNavigation.map((group) => (
            <SidebarGroup key={group.title}>
              {!collapsed && (
                <SidebarGroupLabel>{group.title}</SidebarGroupLabel>
              )}
              <SidebarGroupContent>
                <SidebarMenu>
                  {group.items.map((item) => (
                    <SidebarMenuItem key={item.href}>
                      {renderNavItem(item)}
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))}
        </ScrollArea>
      </SidebarContent>

      {/* Footer */}
      {backLink && (
        <SidebarFooter className="border-t p-4">
          <Button 
            variant="ghost" 
            asChild 
            className="w-full justify-start"
          >
            <NavLink to={backLink.href}>
              {collapsed ? '←' : `← ${backLink.label}`}
            </NavLink>
          </Button>
        </SidebarFooter>
      )}
    </Sidebar>
  );
};