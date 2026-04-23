
import React from 'react';
import { useUnifiedRoleAccess } from '@/hooks/useUnifiedRoleAccess';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { UserCheck, Shield, Users } from 'lucide-react';

interface InvitedUserWelcomeProps {
  onComplete: () => void;
}

const InvitedUserWelcome: React.FC<InvitedUserWelcomeProps> = ({ onComplete }) => {
  const { currentUserRole, isAdminOrOwner } = useUnifiedRoleAccess();

  return (
    <Card className="max-w-md mx-auto">
      <CardHeader className="text-center">
        <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
          {isAdminOrOwner() ? (
            <Shield className="w-8 h-8 text-primary" />
          ) : (
            <UserCheck className="w-8 h-8 text-primary" />
          )}
        </div>
        <CardTitle>Welcome to the Team!</CardTitle>
        <CardDescription>
          You've been successfully added to the workspace
        </CardDescription>
      </CardHeader>
      <CardContent className="text-center space-y-4">
        <div className="flex items-center justify-center gap-2">
          <Users className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">Your role:</span>
          <Badge variant="secondary" className="capitalize">
            {currentUserRole || 'Member'}
          </Badge>
        </div>
        
        {isAdminOrOwner() && (
          <div className="p-3 bg-primary/5 rounded-lg">
            <p className="text-sm text-primary font-medium">
              🎉 You have administrative privileges in this workspace
            </p>
          </div>
        )}
        
        <p className="text-sm text-muted-foreground">
          You can now access all workspace features and collaborate with your team.
        </p>

        <Button onClick={onComplete} className="w-full">
          Get Started
        </Button>
      </CardContent>
    </Card>
  );
};

export default InvitedUserWelcome;
