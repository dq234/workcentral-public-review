
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

interface BreadcrumbItem {
  label: string;
  path: string;
  icon?: React.ReactNode;
}

const BreadcrumbNavigation: React.FC = () => {
  const location = useLocation();
  
  const getBreadcrumbs = (): BreadcrumbItem[] => {
    const pathSegments = location.pathname.split('/').filter(Boolean);
    const breadcrumbs: BreadcrumbItem[] = [
      { label: 'Home', path: '/', icon: <Home className="h-4 w-4" /> }
    ];

    let currentPath = '';
    
    pathSegments.forEach((segment, index) => {
      currentPath += `/${segment}`;
      
      // Map path segments to readable labels
      const labelMap: Record<string, string> = {
        'app': 'Application',
        'dashboard': 'Dashboard',
        'customer-dashboard': 'Customer Dashboard',
        'admin': 'Administration',
        'services': 'Services',
        'virtual-office': 'Virtual Office',
        'business-setup': 'Business Setup',
        'digital-tools': 'Digital Tools',
        'physical-office': 'Physical Office',
        'recruitment': 'Recruitment',
        'profile': 'Profile',
        'settings': 'Settings',
      };

      const label = labelMap[segment] || segment.charAt(0).toUpperCase() + segment.slice(1);
      
      breadcrumbs.push({
        label,
        path: currentPath,
      });
    });

    return breadcrumbs;
  };

  const breadcrumbs = getBreadcrumbs();

  if (breadcrumbs.length <= 1) {
    return null; // Don't show breadcrumbs for home page
  }

  return (
    <nav className="flex items-center space-x-2 text-sm text-gray-600 mb-6">
      {breadcrumbs.map((crumb, index) => (
        <React.Fragment key={crumb.path}>
          {index > 0 && <ChevronRight className="h-4 w-4 text-gray-400" />}
          {index === breadcrumbs.length - 1 ? (
            <span className="flex items-center gap-1 text-gray-900 font-medium">
              {crumb.icon}
              {crumb.label}
            </span>
          ) : (
            <Link
              to={crumb.path}
              className="flex items-center gap-1 hover:text-blue-600 transition-colors"
            >
              {crumb.icon}
              {crumb.label}
            </Link>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
};

export default BreadcrumbNavigation;
