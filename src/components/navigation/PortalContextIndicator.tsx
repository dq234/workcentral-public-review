import React from 'react';
import { useLocation } from 'react-router-dom';
import { Shield, Settings, Building2, Users } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface PortalContextIndicatorProps {
  className?: string;
}

const PORTAL_CONTEXTS = {
  '/super-admin': {
    name: 'WorkCentral Platform',
    description: 'System Administration',
    icon: Shield,
    color: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950 dark:text-red-300 dark:border-red-800',
    badge: 'Platform Admin'
  },
  '/admin': {
    name: 'Organization Admin',
    description: 'Company Management',
    icon: Settings,
    color: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-800',
    badge: 'Org Admin'
  },
  '/internal': {
    name: 'WorkCentral Team',
    description: 'Internal Operations',
    icon: Building2,
    color: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950 dark:text-purple-300 dark:border-purple-800',
    badge: 'Internal'
  },
  '/app': {
    name: 'Workspace',
    description: 'Team Collaboration',
    icon: Users,
    color: 'bg-green-50 text-green-700 border-green-200 dark:bg-green-950 dark:text-green-300 dark:border-green-800',
    badge: 'Workspace'
  }
};

const PortalContextIndicator: React.FC<PortalContextIndicatorProps> = ({ className = '' }) => {
  const location = useLocation();
  
  // Determine current portal context
  const currentContext = Object.entries(PORTAL_CONTEXTS).find(([path]) => 
    location.pathname.startsWith(path)
  );

  if (!currentContext) return null;

  const [, context] = currentContext;
  const Icon = context.icon;

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border ${context.color}`}>
        <Icon className="h-4 w-4" />
        <div className="flex flex-col">
          <span className="text-sm font-medium">{context.name}</span>
          <span className="text-xs opacity-75">{context.description}</span>
        </div>
      </div>
      <Badge variant="outline" className="text-xs">
        {context.badge}
      </Badge>
    </div>
  );
};

export default PortalContextIndicator;