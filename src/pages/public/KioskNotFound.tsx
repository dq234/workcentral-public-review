import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AlertTriangle, Home, HelpCircle } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useEffect } from 'react';

const KioskNotFound: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  // Log telemetry event for unknown kiosk route
  useEffect(() => {
    const logEvent = async () => {
      try {
        await supabase.from('kiosk_events').insert({
          workspace_id: 'ed99608e-56f6-4c9f-a666-b98f9d6fa775',
          event_type: 'kiosk_route_not_found',
          event_data: {
            attempted_path: location.pathname,
            search: location.search,
            timestamp: new Date().toISOString(),
          },
          session_id: crypto.randomUUID(),
        });
      } catch {
        // Non-blocking telemetry
      }
    };
    logEvent();
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-primary/3 to-accent/5 flex items-center justify-center p-4">
      <Helmet>
        <title>Page Not Found — Kiosk</title>
      </Helmet>
      
      <Card className="max-w-md w-full shadow-xl">
        <CardHeader className="text-center space-y-3">
          <div className="w-16 h-16 mx-auto rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
            <AlertTriangle className="h-8 w-8 text-amber-600" />
          </div>
          <CardTitle className="text-xl">Page Not Found</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="bg-muted/50 rounded-lg p-3 text-center">
            <p className="text-xs text-muted-foreground font-mono">{location.pathname}</p>
          </div>
          
          <p className="text-sm text-muted-foreground text-center">
            This kiosk page doesn't exist. Please return to the main check-in screen.
          </p>

          <div className="flex flex-col gap-3">
            <Button onClick={() => navigate('/kiosk')} className="w-full min-h-[48px]">
              <Home className="h-4 w-4 mr-2" /> Back to Check-in
            </Button>
            <p className="text-xs text-center text-muted-foreground flex items-center justify-center gap-1">
              <HelpCircle className="h-3 w-3" /> Need help? Please ask at reception
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default KioskNotFound;
