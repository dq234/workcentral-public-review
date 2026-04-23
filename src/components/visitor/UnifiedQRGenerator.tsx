import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Download, Copy, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

export type QRCodeType = 'feedback' | 'preregistration' | 'visitor_checkin';

interface UnifiedQRGeneratorProps {
  type: QRCodeType;
  data: {
    // For feedback QR
    visitorId?: string;
    locationId?: string;
    service?: string;
    
    // For pre-registration QR
    preregId?: string;
    email?: string;
    visitDate?: string;
    securityToken?: string;
    
    // For visitor check-in QR
    visitorProfileId?: string;
  };
  size?: number;
  showActions?: boolean;
  className?: string;
}

export const UnifiedQRGenerator: React.FC<UnifiedQRGeneratorProps> = ({ 
  type, 
  data, 
  size = 200,
  showActions = false,
  className = ''
}) => {
  const [qrCodeUrl, setQrCodeUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const generateQR = async () => {
      let qrData = '';
      
      switch (type) {
        case 'feedback':
          // URL format for feedback
          qrData = `${window.location.origin}/feedback?service=${data.service || 'workspace_booking'}&locationId=${data.locationId}&stage=post_service&visitorId=${data.visitorId}`;
          break;
          
        case 'preregistration':
          // URL format with encrypted payload
          const payload = btoa(JSON.stringify({
            preregId: data.preregId,
            email: data.email,
            visitDate: data.visitDate,
            token: data.securityToken
          }));
          qrData = `${window.location.origin}/kiosk?qr=${payload}`;
          break;
          
        case 'visitor_checkin':
          // Standardized format: VISITOR:{id}
          qrData = `VISITOR:${data.visitorProfileId}`;
          break;
      }
      
      const dataUrl = await QRCode.toDataURL(qrData, {
        width: size,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        },
        errorCorrectionLevel: 'M'
      });
      
      setQrCodeUrl(dataUrl);
    };

    if (hasRequiredData()) {
      generateQR();
    }
  }, [type, data, size]);

  const hasRequiredData = () => {
    switch (type) {
      case 'feedback':
        return !!data.visitorId && !!data.locationId;
      case 'preregistration':
        return !!data.preregId && !!data.email;
      case 'visitor_checkin':
        return !!data.visitorProfileId;
      default:
        return false;
    }
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    link.download = `qr-code-${type}-${Date.now()}.png`;
    link.href = qrCodeUrl;
    link.click();
    
    toast({
      title: "QR Code Downloaded",
      description: "The QR code has been saved to your device."
    });
  };

  const handleCopy = async () => {
    try {
      const blob = await (await fetch(qrCodeUrl)).blob();
      await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': blob })
      ]);
      
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      
      toast({
        title: "QR Code Copied",
        description: "The QR code has been copied to your clipboard."
      });
    } catch (error) {
      console.error('Failed to copy QR code:', error);
      toast({
        title: "Copy Failed",
        description: "Could not copy QR code to clipboard.",
        variant: "destructive"
      });
    }
  };

  if (!qrCodeUrl) return null;

  const getTypeLabel = () => {
    switch (type) {
      case 'feedback':
        return 'Feedback QR';
      case 'preregistration':
        return 'Pre-Registration QR';
      case 'visitor_checkin':
        return 'Check-In QR';
    }
  };

  const getTypeColor = () => {
    switch (type) {
      case 'feedback':
        return 'bg-yellow-100 text-yellow-800';
      case 'preregistration':
        return 'bg-blue-100 text-blue-800';
      case 'visitor_checkin':
        return 'bg-green-100 text-green-800';
    }
  };

  if (!showActions) {
    return <img src={qrCodeUrl} alt={`${type} QR Code`} className={className} />;
  }

  return (
    <Card className={className}>
      <CardContent className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <Badge className={getTypeColor()}>{getTypeLabel()}</Badge>
        </div>
        
        <div className="flex justify-center bg-white p-4 rounded-lg">
          <img src={qrCodeUrl} alt={`${type} QR Code`} className="max-w-full" />
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleDownload}
            className="flex-1"
          >
            <Download className="h-4 w-4 mr-2" />
            Download
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopy}
            className="flex-1"
          >
            {copied ? (
              <>
                <CheckCircle className="h-4 w-4 mr-2 text-green-600" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 mr-2" />
                Copy
              </>
            )}
          </Button>
        </div>

        <p className="text-xs text-center text-muted-foreground">
          {type === 'preregistration' && 'Scan at kiosk for instant check-in'}
          {type === 'feedback' && 'Scan after visit to share feedback'}
          {type === 'visitor_checkin' && 'Scan to check in quickly'}
        </p>
      </CardContent>
    </Card>
  );
};
