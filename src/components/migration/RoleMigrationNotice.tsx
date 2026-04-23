import React from 'react';
import { useUnifiedRoleAccess } from '@/hooks/useUnifiedRoleAccess';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Info, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const RoleMigrationNotice: React.FC = () => {
  const { availablePortals, defaultPortal } = useUnifiedRoleAccess();
  const navigate = useNavigate();

  // Show notice only if user has multiple portals available
  if (availablePortals.length <= 1) return null;

  return (
    <Alert className="mb-6 border-blue-200 bg-blue-50">
      <Info className="h-4 w-4 text-blue-600" />
      <AlertDescription className="text-blue-800">
        <div className="flex items-center justify-between">
          <div>
            <strong>Enhanced Portal Access:</strong> You now have access to multiple portals based on your roles.
            Use the portal switcher in the header to navigate between them.
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(defaultPortal)}
            className="ml-4"
          >
            Go to Main Portal
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </div>
      </AlertDescription>
    </Alert>
  );
};

export default RoleMigrationNotice;