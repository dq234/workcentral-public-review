import React, { useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Scan, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export type QRCodeFormat = 
  | { type: 'feedback'; data: { visitorId: string; locationId: string; service: string; stage: string } }
  | { type: 'preregistration'; data: { preregId: string; email: string; visitDate: string; token: string } }
  | { type: 'visitor_checkin'; data: { visitorProfileId: string } }
  | { type: 'visitor_checkout'; data: { visitorId: string; badgeId?: string; token?: string } }
  | { type: 'service_booking'; data: { bookingId: string; locationId: string } }
  | { type: 'unknown'; data: { raw: string } };

interface UniversalQRScannerProps {
  onScan: (result: QRCodeFormat) => void;
  onClose?: () => void;
}

export const UniversalQRScanner: React.FC<UniversalQRScannerProps> = ({ onScan, onClose }) => {
  const [isScanning, setIsScanning] = useState(false);
  const [scanner, setScanner] = useState<Html5Qrcode | null>(null);
  const { toast } = useToast();

  const detectQRType = (decodedText: string): QRCodeFormat => {
    // Format: CHECKOUT:{visitor_id}:{badge_id}:{token}
    if (decodedText.startsWith('CHECKOUT:')) {
      const parts = decodedText.replace('CHECKOUT:', '').split(':');
      return {
        type: 'visitor_checkout',
        data: { 
          visitorId: parts[0],
          badgeId: parts[1] || undefined,
          token: parts[2] || undefined
        }
      };
    }

    // Format: VISITOR:{id}
    if (decodedText.startsWith('VISITOR:')) {
      return {
        type: 'visitor_checkin',
        data: { visitorProfileId: decodedText.replace('VISITOR:', '') }
      };
    }

    // Format: BOOKING:{id}:{locationId}
    if (decodedText.startsWith('BOOKING:')) {
      const parts = decodedText.replace('BOOKING:', '').split(':');
      return {
        type: 'service_booking',
        data: { bookingId: parts[0], locationId: parts[1] || '' }
      };
    }

    // Check for URL-based formats
    try {
      const url = new URL(decodedText);
      const params = new URLSearchParams(url.search);

      // Feedback QR (contains service, locationId, visitorId)
      if (url.pathname.includes('/feedback') && params.has('service')) {
        return {
          type: 'feedback',
          data: {
            visitorId: params.get('visitorId') || '',
            locationId: params.get('locationId') || '',
            service: params.get('service') || '',
            stage: params.get('stage') || 'post_service'
          }
        };
      }

      // Pre-registration QR (contains qr parameter with encoded payload)
      if (url.pathname.includes('/kiosk') && params.has('qr')) {
        try {
          const payload = JSON.parse(atob(params.get('qr') || ''));
          return {
            type: 'preregistration',
            data: {
              preregId: payload.preregId || '',
              email: payload.email || '',
              visitDate: payload.visitDate || '',
              token: payload.token || ''
            }
          };
        } catch {
          // Invalid payload
        }
      }
    } catch {
      // Not a URL
    }

    return { type: 'unknown', data: { raw: decodedText } };
  };

  const startScanning = async () => {
    try {
      const html5QrCode = new Html5Qrcode('qr-reader');
      setScanner(html5QrCode);

      await html5QrCode.start(
        { facingMode: 'environment' },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 }
        },
        (decodedText) => {
          const result = detectQRType(decodedText);
          
          toast({
            title: `QR Code Detected`,
            description: `Type: ${result.type}`,
          });

          onScan(result);
          stopScanning();
        },
        () => {
          // Error callback - ignore
        }
      );

      setIsScanning(true);
    } catch (err) {
      console.error('Failed to start scanner:', err);
      toast({
        title: 'Camera Error',
        description: 'Failed to access camera. Please check permissions.',
        variant: 'destructive'
      });
    }
  };

  const stopScanning = async () => {
    if (scanner) {
      try {
        await scanner.stop();
        scanner.clear();
      } catch (err) {
        console.error('Failed to stop scanner:', err);
      }
      setScanner(null);
      setIsScanning(false);
    }
  };

  const handleClose = () => {
    stopScanning();
    onClose?.();
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Scan className="h-5 w-5" />
            Scan QR Code
          </CardTitle>
          {onClose && (
            <Button variant="ghost" size="sm" onClick={handleClose}>
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div 
          id="qr-reader" 
          className="w-full rounded-lg overflow-hidden bg-muted"
          style={{ minHeight: isScanning ? '300px' : '0px' }}
        />

        {!isScanning ? (
          <Button onClick={startScanning} className="w-full">
            <Scan className="h-4 w-4 mr-2" />
            Start Scanning
          </Button>
        ) : (
          <Button onClick={stopScanning} variant="outline" className="w-full">
            Stop Scanning
          </Button>
        )}

        <p className="text-xs text-center text-muted-foreground">
          Supports visitor check-in, service bookings, pre-registration, and feedback QR codes
        </p>
      </CardContent>
    </Card>
  );
};
