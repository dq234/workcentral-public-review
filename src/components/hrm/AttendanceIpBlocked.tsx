import React from 'react';
import { WifiOff, MapPin, Phone, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface AttendanceIpBlockedProps {
  ipAddress?: string;
  mode: 'hub' | 'remote';
  onTryRemote?: () => void;
  onRetry?: () => void;
}

export const AttendanceIpBlocked: React.FC<AttendanceIpBlockedProps> = ({
  ipAddress,
  mode,
  onTryRemote,
  onRetry,
}) => {
  return (
    <Card className="border-destructive/50 bg-destructive/5">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <WifiOff className="h-5 w-5 text-destructive" />
          <CardTitle className="text-lg text-destructive">Clock-In Blocked</CardTitle>
        </div>
        <CardDescription>
          You are not connected to the Hub Wi-Fi network
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert variant="destructive" className="bg-destructive/10 border-destructive/30">
          <WifiOff className="h-4 w-4" />
          <AlertTitle>Network Verification Failed</AlertTitle>
          <AlertDescription>
            Hub staff must be connected to the office Wi-Fi to clock in. Your current IP address ({ipAddress || 'unknown'}) is not in the approved list.
          </AlertDescription>
        </Alert>

        <div className="space-y-3">
          <h4 className="font-medium text-sm">What you can do:</h4>
          
          <div className="space-y-2 text-sm text-muted-foreground">
            <div className="flex items-start gap-2">
              <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium text-foreground">Connect to Office Wi-Fi</p>
                <p>Make sure you're connected to the official WorkCentral office network, then try again.</p>
              </div>
            </div>
            
            {onTryRemote && (
              <div className="flex items-start gap-2">
                <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium text-foreground">Working Remotely?</p>
                  <p>If you're authorized for remote work, you can switch to remote clock-in mode.</p>
                </div>
              </div>
            )}
            
            <div className="flex items-start gap-2">
              <Phone className="h-4 w-4 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium text-foreground">Need Help?</p>
                <p>Contact IT Support or your manager if you believe this is an error.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-2 pt-2">
          {onRetry && (
            <Button variant="outline" onClick={onRetry} className="flex-1">
              <RefreshCw className="h-4 w-4 mr-2" />
              Try Again
            </Button>
          )}
          {onTryRemote && (
            <Button variant="secondary" onClick={onTryRemote} className="flex-1">
              <MapPin className="h-4 w-4 mr-2" />
              Clock In Remotely
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default AttendanceIpBlocked;
