
import { useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { AlertCircle } from "lucide-react";
import { trackEvent } from "@/lib/analytics";
import { useWorkspace } from "@/hooks/useWorkspace";

const NotFound = () => {
  const location = useLocation();
  const { activeWorkspace } = useWorkspace();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
    trackEvent(
      'nav_error',
      { type: '404', path: location.pathname, referrer: typeof document !== 'undefined' ? document.referrer : undefined },
      { workspaceId: activeWorkspace?.id }
    );
  }, [location.pathname, activeWorkspace?.id]);

  // List of suggestions for common routes
  const getSuggestions = () => {
    const path = location.pathname.toLowerCase();
    
    // Office solutions related suggestions
    if (path.includes("office") || path.includes("coworking") || path.includes("room") || 
        path.includes("private") || path.includes("training") || path.includes("meeting")) {
      return (
        <div className="mt-4">
          <p className="text-sm text-gray-600 mb-2">You might be looking for:</p>
          <div className="space-y-2">
            <Button variant="link" className="p-0 h-auto" onClick={() => window.location.href = '/office-solutions'}>
              Office Solutions
            </Button>
            <Button variant="link" className="p-0 h-auto block" onClick={() => window.location.href = '/office-solutions?type=coworking'}>
              Coworking Spaces
            </Button>
            <Button variant="link" className="p-0 h-auto block" onClick={() => window.location.href = '/office-solutions?type=meeting'}>
              Meeting Rooms
            </Button>
            <Button variant="link" className="p-0 h-auto block" onClick={() => window.location.href = '/office-solutions?type=training'}>
              Training Rooms
            </Button>
          </div>
        </div>
      );
    }
    
    // Business and digital tools related suggestions
    if (path.includes("business") || path.includes("setup") || path.includes("service") || 
        path.includes("consult") || path.includes("support") || path.includes("tool") || 
        path.includes("digital")) {
      return (
        <div className="mt-4">
          <p className="text-sm text-gray-600 mb-2">You might be looking for:</p>
          <div className="space-y-2">
            <Button variant="link" className="p-0 h-auto block" onClick={() => window.location.href = '/business-setup'}>
              Business Setup
            </Button>
            <Button variant="link" className="p-0 h-auto block" onClick={() => window.location.href = '/training-consulting'}>
              Business Consulting
            </Button>
            <Button variant="link" className="p-0 h-auto block" onClick={() => window.location.href = '/digital-tools'}>
              Digital Tools
            </Button>
            <Button variant="link" className="p-0 h-auto block" onClick={() => window.location.href = '/solutions'}>
              All Business Solutions
            </Button>
          </div>
        </div>
      );
    }
    
    // Recruitment related suggestions
    if (path.includes("recruit") || path.includes("job") || path.includes("hire") || 
        path.includes("career") || path.includes("employ")) {
      return (
        <div className="mt-4">
          <p className="text-sm text-gray-600 mb-2">You might be looking for:</p>
          <div className="space-y-2">
            <Button variant="link" className="p-0 h-auto block" onClick={() => window.location.href = '/recruitment-services'}>
              Recruitment Services
            </Button>
            <Button variant="link" className="p-0 h-auto block" onClick={() => window.location.href = 'https://jobs.workcentral.ng/jobs/Careers'}>
              Job Portal
            </Button>
          </div>
        </div>
      );
    }
    
    return null;
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="max-w-md w-full text-center p-8 bg-card rounded-lg shadow-md">
        <div className="flex justify-center mb-4">
          <AlertCircle className="h-16 w-16 text-destructive" />
        </div>
        <h1 className="text-4xl font-bold mb-2 text-foreground">404</h1>
        <p className="text-xl text-muted-foreground mb-6">The page you're looking for cannot be found</p>
        <p className="text-muted-foreground mb-4">
          The page at <span className="font-medium">{location.pathname}</span> might have been moved, 
          deleted, or might never have existed.
        </p>
        
        {getSuggestions()}
        
        <div className="space-y-3 mt-6">
          <Button 
            className="w-full" 
            onClick={() => window.location.href = '/'}
          >
            Return to Home
          </Button>
          <Button 
            variant="outline" 
            className="w-full" 
            onClick={() => window.history.back()}
          >
            Go Back
          </Button>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
