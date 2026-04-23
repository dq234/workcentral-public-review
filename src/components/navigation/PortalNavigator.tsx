import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useStaffEntitlements } from '@/hooks/useStaffEntitlements';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { ChevronDown, Shield, Building2, Users, Settings } from "lucide-react";

const portalConfig: Record<string, {
  name: string;
  description: string;
  icon: typeof Shield;
  url: string;
  color: string;
}> = {
  '/super-admin': {
    name: 'Super Admin',
    description: 'Platform administration',
    icon: Shield,
    url: '/super-admin/dashboard',
    color: 'text-red-600',
  },
  '/app/admin': {
    name: 'Admin',
    description: 'Organization management',
    icon: Building2,
    url: '/app/admin/dashboard',
    color: 'text-blue-600',
  },
  '/internal': {
    name: 'Internal',
    description: 'Team operations',
    icon: Settings,
    url: '/internal',
    color: 'text-purple-600',
  },
  '/app': {
    name: 'App',
    description: 'Customer portal',
    icon: Users,
    url: '/app/dashboard',
    color: 'text-green-600',
  },
};

const PortalNavigator: React.FC = () => {
  const { shouldShowPortalSelector, allowedPortals, loading } = useStaffEntitlements();
  const navigate = useNavigate();
  const location = useLocation();

  // SECURITY: Only show portal selector if user has explicit multi-portal entitlement from DB
  // This prevents leakage - staff without multi-portal access cannot see or switch portals
  if (loading || !shouldShowPortalSelector) {
    return null;
  }

  const currentPortal = Object.entries(portalConfig).find(([prefix]) => 
    location.pathname.startsWith(prefix)
  );

  const currentPortalData = currentPortal ? currentPortal[1] : portalConfig['/super-admin'];
  const CurrentIcon = currentPortalData.icon;

  const handlePortalSwitch = (portalUrl: string) => {
    navigate(portalUrl);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="gap-2">
          <CurrentIcon className={`h-4 w-4 ${currentPortalData.color}`} />
          <span className="hidden sm:inline">{currentPortalData.name}</span>
          <ChevronDown className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>Switch Portal</DropdownMenuLabel>
        <DropdownMenuSeparator />
        
        {/* SECURITY: Only render portals user is explicitly entitled to */}
        {Object.entries(portalConfig)
          .filter(([prefix]) => allowedPortals.some(p => prefix.startsWith(p) || p.startsWith(prefix)))
          .map(([prefix, portal]) => {
            const PortalIcon = portal.icon;
            const isActive = location.pathname.startsWith(prefix);
            
            return (
              <DropdownMenuItem
                key={prefix}
                onClick={() => handlePortalSwitch(portal.url)}
                className={`flex items-center gap-3 cursor-pointer ${
                  isActive ? 'bg-muted font-medium' : ''
                }`}
              >
                <PortalIcon className={`h-4 w-4 ${portal.color}`} />
                <div className="flex flex-col">
                  <span className="text-sm">{portal.name}</span>
                  <span className="text-xs text-muted-foreground">{portal.description}</span>
                </div>
              </DropdownMenuItem>
            );
          })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default PortalNavigator;