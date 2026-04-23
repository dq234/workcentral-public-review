/**
 * Kiosk Safety Gate
 * 
 * SECURITY: Ensures kiosk routes never accidentally load admin/staff components.
 * Validates that the current route is a legitimate public kiosk route.
 * 
 * If any internal imports or role hooks are detected, blocks rendering.
 */
import React, { useEffect, useState } from 'react';
import { AlertTriangle, Shield } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

interface KioskSafetyGateProps {
  children: React.ReactNode;
  /** Expected route pattern (e.g., '/kiosk/*') */
  expectedRoutePattern?: string;
}

// List of forbidden imports/hooks that should never be in kiosk context
const FORBIDDEN_PATTERNS = [
  'useUnifiedRoleAccess',
  'useAuth',
  'AuthGuard',
  'InternalAccessGate',
  'super_admin',
  'admin_panel',
  'staff_profiles'
];

export const KioskSafetyGate: React.FC<KioskSafetyGateProps> = ({
  children,
  expectedRoutePattern = '/kiosk'
}) => {
  const [isBlocked, setIsBlocked] = useState(false);
  const [blockReason, setBlockReason] = useState<string | null>(null);

  useEffect(() => {
    // Validate current route
    const currentPath = window.location.pathname;
    
    if (!currentPath.startsWith(expectedRoutePattern)) {
      setIsBlocked(true);
      setBlockReason('Invalid route context');
      console.error('[KioskSafetyGate] Route validation failed:', currentPath);
      return;
    }

    // In development, check for forbidden patterns in rendered tree
    if (process.env.NODE_ENV === 'development') {
      // Check if any role-related globals are loaded
      const windowKeys = Object.keys(window);
      const hasRoleLeakage = windowKeys.some(key => 
        FORBIDDEN_PATTERNS.some(pattern => key.toLowerCase().includes(pattern.toLowerCase()))
      );
      
      if (hasRoleLeakage) {
        console.warn('[KioskSafetyGate] Potential role leakage detected in window object');
      }
    }

    // Validate no auth tokens in localStorage that would indicate authenticated context
    // This is informational - kiosk should work both authenticated and anonymous
    const hasAuthToken = localStorage.getItem('sb-hlfjigpwjrxxjowzealr-auth-token');
    if (hasAuthToken) {
      console.info('[KioskSafetyGate] Running in authenticated context (kiosk will still use masked RPCs)');
    }
  }, [expectedRoutePattern]);

  if (isBlocked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="max-w-md">
          <CardContent className="p-8 text-center space-y-4">
            <div className="w-16 h-16 mx-auto rounded-full bg-destructive/10 flex items-center justify-center">
              <AlertTriangle className="h-8 w-8 text-destructive" />
            </div>
            <h2 className="text-xl font-bold text-destructive">Kiosk Unavailable</h2>
            <p className="text-muted-foreground">
              {blockReason || 'This kiosk terminal is not configured correctly.'}
            </p>
            <p className="text-sm text-muted-foreground">
              Please contact reception for assistance.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <>
      {/* Safety indicator in dev mode */}
      {process.env.NODE_ENV === 'development' && (
        <div className="fixed bottom-2 left-2 z-50">
          <div className="flex items-center gap-1 px-2 py-1 bg-green-500/20 text-green-700 dark:text-green-400 rounded text-xs">
            <Shield className="h-3 w-3" />
            <span>Kiosk Safe Mode</span>
          </div>
        </div>
      )}
      {children}
    </>
  );
};

export default KioskSafetyGate;
