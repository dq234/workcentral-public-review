
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MessageSquare, ArrowRight } from 'lucide-react';

export const HelpdeskList: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="container mx-auto py-8">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            Helpdesk (Legacy)
          </CardTitle>
          <CardDescription>
            This helpdesk interface has been moved to the internal support module for better integration.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="text-center py-8">
            <MessageSquare className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">Helpdesk Moved</h3>
            <p className="text-muted-foreground mb-6">
              The helpdesk functionality has been consolidated into the internal support operations for better efficiency and unified management.
            </p>
            <div className="space-y-2">
              <Button size="lg" className="w-full" onClick={() => navigate('/internal/support')}>
                <ArrowRight className="h-4 w-4 mr-2" />
                Go to Internal Support
              </Button>
              <p className="text-sm text-muted-foreground">
                You'll find all helpdesk features in the new location with enhanced capabilities.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
