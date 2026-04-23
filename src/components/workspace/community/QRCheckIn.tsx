
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { QrCode, MapPin, Clock, CheckCircle, XCircle } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { memberService, CheckIn } from '@/services/workspace/community/memberService';
import { toast } from 'sonner';

interface QRCheckInProps {
  coworkingSpaceId?: string;
  seatId?: string;
}

const QRCheckIn: React.FC<QRCheckInProps> = ({ 
  coworkingSpaceId = 'lagos-alaka', 
  seatId 
}) => {
  const { user } = useAuth();
  const [activeCheckIn, setActiveCheckIn] = useState<CheckIn | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [sessionTime, setSessionTime] = useState<string>('');

  useEffect(() => {
    if (user) {
      loadActiveCheckIn();
    }
  }, [user]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (activeCheckIn) {
      interval = setInterval(() => {
        const duration = Math.round(
          (Date.now() - new Date(activeCheckIn.check_in_time).getTime()) / (1000 * 60)
        );
        
        const hours = Math.floor(duration / 60);
        const minutes = duration % 60;
        
        if (hours > 0) {
          setSessionTime(`${hours}h ${minutes}m`);
        } else {
          setSessionTime(`${minutes}m`);
        }
      }, 1000);
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [activeCheckIn]);

  const loadActiveCheckIn = async () => {
    try {
      const checkIn = await memberService.getActiveCheckIn(user!.id);
      setActiveCheckIn(checkIn);
    } catch (error) {
      console.error('Error loading active check-in:', error);
    }
  };

  const handleCheckIn = async () => {
    if (!user) {
      toast.error('Please sign in to check in');
      return;
    }

    try {
      setIsLoading(true);
      
      await memberService.checkIn({
        user_id: user.id,
        coworking_space_id: coworkingSpaceId,
        seat_id: seatId,
        check_in_method: 'qr_code'
      });

      toast.success('Successfully checked in!');
      loadActiveCheckIn();
    } catch (error) {
      console.error('Error checking in:', error);
      toast.error('Failed to check in');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCheckOut = async () => {
    if (!activeCheckIn) return;

    try {
      setIsLoading(true);
      
      await memberService.checkOut(activeCheckIn.id);
      
      const sessionDuration = Math.round(
        (Date.now() - new Date(activeCheckIn.check_in_time).getTime()) / (1000 * 60)
      );
      
      toast.success(`Checked out! Session duration: ${Math.floor(sessionDuration / 60)}h ${sessionDuration % 60}m`);
      setActiveCheckIn(null);
      setSessionTime('');
    } catch (error) {
      console.error('Error checking out:', error);
      toast.error('Failed to check out');
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) {
    return (
      <Card>
        <CardContent className="text-center py-8">
          <QrCode className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium mb-2">QR Check-in</h3>
          <p className="text-muted-foreground">Please sign in to use QR check-in</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <QrCode className="h-5 w-5" />
          QR Check-in
        </CardTitle>
        <CardDescription>
          {activeCheckIn ? 'You are currently checked in' : 'Check in to track your workspace usage'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {activeCheckIn ? (
          <div className="space-y-4">
            <div className="flex items-center justify-center">
              <Badge variant="default" className="flex items-center gap-2 px-3 py-2">
                <CheckCircle className="h-4 w-4" />
                Checked In
              </Badge>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Check-in time:</span>
                <span className="font-medium">
                  {new Date(activeCheckIn.check_in_time).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </span>
              </div>
              
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Session duration:</span>
                <span className="font-medium flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  {sessionTime}
                </span>
              </div>
              
              {activeCheckIn.seat_id && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Seat:</span>
                  <span className="font-medium flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    {activeCheckIn.seat_id}
                  </span>
                </div>
              )}
              
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Method:</span>
                <Badge variant="outline" className="text-xs">
                  {activeCheckIn.check_in_method.replace('_', ' ')}
                </Badge>
              </div>
            </div>
            
            <Button 
              onClick={handleCheckOut} 
              disabled={isLoading}
              className="w-full"
              variant="outline"
            >
              {isLoading ? 'Checking out...' : 'Check Out'}
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="text-center space-y-2">
              <div className="bg-muted rounded-lg p-8 flex items-center justify-center">
                <QrCode className="h-16 w-16 text-muted-foreground" />
              </div>
              <p className="text-sm text-muted-foreground">
                Scan QR code or tap check-in to start your session
              </p>
            </div>
            
            {seatId && (
              <div className="text-center">
                <Badge variant="outline" className="text-sm">
                  Seat: {seatId}
                </Badge>
              </div>
            )}
            
            <Button 
              onClick={handleCheckIn} 
              disabled={isLoading}
              className="w-full"
            >
              {isLoading ? 'Checking in...' : 'Check In'}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default QRCheckIn;
