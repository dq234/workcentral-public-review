import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Breadcrumb, BreadcrumbItem, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/components/ui/breadcrumb';
import { ArrowLeft, Home, Building2, CreditCard } from 'lucide-react';

interface WorkspaceNavigationProps {
  showBackButton?: boolean;
  customBreadcrumbs?: { label: string; href?: string }[];
}

interface BreadcrumbItem {
  label: string;
  href?: string;
}

export const WorkspaceNavigation: React.FC<WorkspaceNavigationProps> = ({
  showBackButton = true,
  customBreadcrumbs
}) => {
  const navigate = useNavigate();
  const location = useLocation();

  const generateBreadcrumbs = (): BreadcrumbItem[] => {
    if (customBreadcrumbs) {
      return customBreadcrumbs;
    }

    const pathSegments = location.pathname.split('/').filter(Boolean);
    const breadcrumbs: BreadcrumbItem[] = [
      { label: 'Dashboard', href: '/app' }
    ];

    // Add workspace-specific breadcrumbs
    if (pathSegments.includes('workspaces')) {
      breadcrumbs.push({ label: 'Workspaces', href: '/app/workspaces' });
    }

    if (pathSegments.includes('subscription')) {
      breadcrumbs.push({ label: 'Subscription', href: '/app/subscription' });
    }

    if (pathSegments.includes('services')) {
      breadcrumbs.push({ label: 'Services', href: '/app/services' });
    }

    // Add current page
    const currentSegment = pathSegments[pathSegments.length - 1];
    if (currentSegment && currentSegment !== breadcrumbs[breadcrumbs.length - 1]?.label.toLowerCase()) {
      breadcrumbs.push({ 
        label: currentSegment.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
        href: undefined
      });
    }

    return breadcrumbs;
  };

  const breadcrumbs = generateBreadcrumbs();

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/app');
    }
  };

  return (
    <div className="flex items-center justify-between mb-6">
      <div className="flex items-center space-x-4">
        {showBackButton && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleBack}
            className="p-2 h-8 w-8"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
        )}
        
        <Breadcrumb>
          <BreadcrumbList>
            {breadcrumbs.map((crumb, index) => (
              <React.Fragment key={index}>
                {index > 0 && <BreadcrumbSeparator />}
                <BreadcrumbItem>
                  {crumb.href && index < breadcrumbs.length - 1 ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-auto p-0 text-muted-foreground hover:text-foreground"
                      onClick={() => navigate(crumb.href!)}
                    >
                      {crumb.label}
                    </Button>
                  ) : (
                    <BreadcrumbPage className="font-medium">
                      {crumb.label}
                    </BreadcrumbPage>
                  )}
                </BreadcrumbItem>
              </React.Fragment>
            ))}
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <div className="flex items-center space-x-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate('/app')}
          className="h-8"
        >
          <Home className="h-4 w-4 mr-1" />
          Dashboard
        </Button>
        
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate('/app/workspaces')}
          className="h-8"
        >
          <Building2 className="h-4 w-4 mr-1" />
          Workspaces
        </Button>

        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate('/app/subscription')}
          className="h-8"
        >
          <CreditCard className="h-4 w-4 mr-1" />
          Subscription
        </Button>
      </div>
    </div>
  );
};