import React from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Building2, ChevronDown, Check, Settings } from 'lucide-react';
import { useWorkspace } from '@/hooks/useWorkspace';
import { Link } from 'react-router-dom';

interface OrganizationSwitcherProps {
  className?: string;
}

export const OrganizationSwitcher: React.FC<OrganizationSwitcherProps> = ({ className }) => {
  const { 
    workspaces, 
    activeWorkspace, 
    switchWorkspace, 
    isLoading 
  } = useWorkspace();

  // Only show if user belongs to 2+ organizations
  if (isLoading || !workspaces || workspaces.length < 2) {
    return null;
  }

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(w => w[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const handleSwitch = (workspaceId: string) => {
    if (workspaceId !== activeWorkspace?.id) {
      switchWorkspace.mutate(workspaceId);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="outline" 
          className={`gap-2 ${className}`}
          size="sm"
        >
          <Avatar className="h-5 w-5">
            <AvatarFallback className="text-xs bg-primary/10 text-primary">
              {activeWorkspace ? getInitials(activeWorkspace.name) : 'ORG'}
            </AvatarFallback>
          </Avatar>
          <span className="hidden sm:inline truncate max-w-[120px]">
            {activeWorkspace?.name || 'Select Organization'}
          </span>
          <ChevronDown className="h-4 w-4 opacity-50" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium">Switch Organization</p>
            <p className="text-xs text-muted-foreground">
              You belong to {workspaces.length} organizations
            </p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        
        {workspaces.map((workspace) => {
          const isActive = workspace.id === activeWorkspace?.id;
          return (
            <DropdownMenuItem
              key={workspace.id}
              onClick={() => handleSwitch(workspace.id)}
              className="cursor-pointer"
            >
              <div className="flex items-center gap-3 w-full">
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="bg-primary/10 text-primary text-xs">
                    {getInitials(workspace.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{workspace.name}</p>
                  <p className="text-xs text-muted-foreground capitalize">
                    {(workspace as any).role || 'Member'}
                  </p>
                </div>
                {isActive && (
                  <Check className="h-4 w-4 text-primary" />
                )}
              </div>
            </DropdownMenuItem>
          );
        })}
        
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to="/app/settings" className="cursor-pointer">
            <Settings className="h-4 w-4 mr-2" />
            Organization Settings
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default OrganizationSwitcher;
