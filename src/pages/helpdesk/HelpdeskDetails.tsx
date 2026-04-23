
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MessageSquare, ArrowLeft, ArrowRight } from 'lucide-react';

export const HelpdeskDetails: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="container mx-auto py-8">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <div>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                Helpdesk Details (Legacy)
              </CardTitle>
              <CardDescription>
                This helpdesk interface has been moved to the internal support module.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="text-center py-8">
            <MessageSquare className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">Feature Relocated</h3>
            <p className="text-muted-foreground mb-6">
              This helpdesk details view has been moved to the internal support module with enhanced ticket management capabilities.
            </p>
            <div className="space-y-2">
              <Button size="lg" className="w-full" onClick={() => navigate('/internal/support')}>
                <ArrowRight className="h-4 w-4 mr-2" />
                Go to Internal Support
              </Button>
              <p className="text-sm text-muted-foreground">
                Access advanced ticket details and management in the new support hub.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
