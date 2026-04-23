
import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  LayoutDashboard, 
  Building2, 
  FileText, 
  Briefcase, 
  Laptop, 
  Users, 
  GraduationCap,
  ArrowRight
} from 'lucide-react';

interface NavigationItem {
  id: string;
  label: string;
  icon: any;
  path: string;
  count?: number;
  description: string;
}

const DashboardNavigation: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const navigationItems: NavigationItem[] = [
    {
      id: 'overview',
      label: 'Overview',
      icon: LayoutDashboard,
      path: '/app/dashboard',
      description: 'Your business dashboard overview'
    },
    {
      id: 'virtual-office',
      label: 'Virtual Office',
      icon: Building2,
      path: '/app/virtual-office',
      count: 2,
      description: 'Virtual office services and management'
    },
    {
      id: 'business-setup',
      label: 'Business Setup',
      icon: FileText,
      path: '/app/business-setup',
      count: 1,
      description: 'Business registration and setup services'
    },
    {
      id: 'workspace',
      label: 'Workspace',
      icon: Briefcase,
      path: '/app/workspace',
      description: 'Physical workspace bookings and management'
    },
    {
      id: 'digital-tools',
      label: 'Digital Tools',
      icon: Laptop,
      path: '/app/tools',
      count: 3,
      description: 'Business management and productivity tools'
    },
    {
      id: 'community',
      label: 'Community',
      icon: Users,
      path: '/app/community',
      description: 'Member community and networking'
    },
    {
      id: 'training',
      label: 'Training',
      icon: GraduationCap,
      path: '/app/training',
      count: 1,
      description: 'Professional development and training'
    }
  ];

  const isActive = (path: string) => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {navigationItems.map((item) => {
        const Icon = item.icon;
        const active = isActive(item.path);
        
        return (
          <div
            key={item.id}
            className={`group p-6 rounded-lg border transition-all duration-200 hover:shadow-lg cursor-pointer ${
              active 
                ? 'bg-primary/5 border-primary/20 shadow-md' 
                : 'bg-card hover:bg-muted/50'
            }`}
            onClick={() => navigate(item.path)}
          >
            <div className="flex items-start justify-between mb-4">
              <div className={`p-3 rounded-lg ${
                active ? 'bg-primary/10' : 'bg-muted'
              } group-hover:bg-primary/10 transition-colors`}>
                <Icon className={`h-6 w-6 ${
                  active ? 'text-primary' : 'text-muted-foreground'
                } group-hover:text-primary transition-colors`} />
              </div>
              {item.count && item.count > 0 && (
                <Badge variant="secondary" className="bg-primary/20">
                  {item.count}
                </Badge>
              )}
            </div>
            
            <h3 className={`text-lg font-semibold mb-2 ${
              active ? 'text-primary' : 'text-foreground'
            } group-hover:text-primary transition-colors`}>
              {item.label}
            </h3>
            
            <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
              {item.description}
            </p>
            
            <Button 
              variant={active ? "default" : "outline"} 
              size="sm" 
              className="w-full group-hover:bg-primary group-hover:text-primary-foreground transition-all"
            >
              {active ? 'View' : 'Explore'}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        );
      })}
    </div>
  );
};

export default DashboardNavigation;
