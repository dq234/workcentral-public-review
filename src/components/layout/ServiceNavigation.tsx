
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Building2, 
  Briefcase, 
  FileText, 
  BarChart3, 
  Users, 
  BookOpen,
  LayoutDashboard
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface ServiceNavigationProps {
  className?: string;
}

const ServiceNavigation: React.FC<ServiceNavigationProps> = ({ className }) => {
  const location = useLocation();
  
  const services = [
    {
      name: 'Dashboard',
      path: '/services',
      icon: <LayoutDashboard className="w-5 h-5" />
    },
    {
      name: 'Virtual Office',
      path: '/virtual-office',
      icon: <Building2 className="w-5 h-5" />
    },
    {
      name: 'Business Setup',
      path: '/business-setup',
      icon: <FileText className="w-5 h-5" />
    },
    {
      name: 'Physical Office',
      path: '/office-solutions',
      icon: <Briefcase className="w-5 h-5" />
    },
    {
      name: 'Digital Tools',
      path: '/digital-tools',
      icon: <BarChart3 className="w-5 h-5" />
    },
    {
      name: 'Recruitment',
      path: '/recruitment-services',
      icon: <Users className="w-5 h-5" />
    },
    {
      name: 'Training',
      path: '/training-consulting',
      icon: <BookOpen className="w-5 h-5" />
    }
  ];

  return (
    <nav className={cn("px-2 py-4", className)}>
      <h2 className="px-4 text-lg font-semibold mb-2">Our Services</h2>
      <ul className="space-y-1">
        {services.map((service) => (
          <li key={service.path}>
            <Link
              to={service.path}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                location.pathname === service.path 
                  ? "bg-primary text-primary-foreground" 
                  : "hover:bg-muted"
              )}
            >
              {service.icon}
              {service.name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default ServiceNavigation;
