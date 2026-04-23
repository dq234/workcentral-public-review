import React, { useEffect, useRef, useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { QrCode, X, Camera } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Html5Qrcode } from 'html5-qrcode';

interface QRScannerProps {
  open: boolean;
  onClose: () => void;
  onScanSuccess: (decodedText: string, decodedResult: any) => void;
}

export const QRScanner: React.FC<QRScannerProps> = ({ open, onClose, onScanSuccess }) => {
  const { toast } = useToast();
  const [isScanning, setIsScanning] = useState(false);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const [cameraAvailable, setCameraAvailable] = useState(false);

  useEffect(() => {
    let mounted = true;

    const initScanner = async () => {
      if (!open) return;

      // Wait for DOM element to be ready
      await new Promise(resolve => setTimeout(resolve, 300));
      
      if (!mounted) return;

      try {
        const devices = await navigator.mediaDevices?.enumerateDevices();
        const hasCamera = devices?.some(device => device.kind === 'videoinput') ?? false;
        
        if (!mounted) return;
        setCameraAvailable(hasCamera);
        
        if (hasCamera) {
          await startScanning();
        }
      } catch {
        if (!mounted) return;
        setCameraAvailable(false);
        toast({
          title: "Camera Access",
          description: "Unable to access camera devices",
          variant: "destructive"
        });
      }
    };

    initScanner();

    return () => {
      mounted = false;
      stopScanning();
    };
  }, [open]);

  const startScanning = async () => {
    // Check if element exists in DOM
    const element = document.getElementById("qr-reader");
    if (!element) {
      console.warn('QR reader element not found, retrying...');
      await new Promise(resolve => setTimeout(resolve, 200));
      const retryElement = document.getElementById("qr-reader");
      if (!retryElement) {
        console.error('QR reader element still not found');
        return;
      }
    }

    try {
      // Stop existing scanner if any
      if (scannerRef.current) {
        try {
          await scannerRef.current.stop();
        } catch {
          // Ignore stop errors
        }
        scannerRef.current = null;
      }

      const scanner = new Html5Qrcode("qr-reader");
      scannerRef.current = scanner;

      await scanner.start(
        { facingMode: "environment" },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 }
        },
        (decodedText, decodedResult) => {
          handleScanSuccess(decodedText, decodedResult);
        },
        () => {
          // Scan error - can be ignored as it happens frequently during scanning
        }
      );

      setIsScanning(true);
    } catch (error: any) {
      console.error('QR Scanner error:', error);
      
      // Only show toast for real errors, not "camera not found" which we handle separately
      if (error?.message?.includes('NotAllowedError') || error?.name === 'NotAllowedError') {
        toast({
          title: "Camera Permission Denied",
          description: "Please allow camera access in your browser settings.",
          variant: "destructive"
        });
      } else if (!error?.message?.includes('No MultiFormat Readers')) {
        toast({
          title: "Scanner Error",
          description: "Failed to start QR code scanner. Please check camera permissions.",
          variant: "destructive"
        });
      }
    }
  };

  const stopScanning = async () => {
    if (scannerRef.current && isScanning) {
      try {
        await scannerRef.current.stop();
        scannerRef.current = null;
        setIsScanning(false);
      } catch (error) {
        console.error('Error stopping scanner:', error);
      }
    }
  };

  const handleScanSuccess = (decodedText: string, decodedResult: any) => {
    stopScanning();
    onScanSuccess(decodedText, decodedResult);
    toast({
      title: "QR Code Scanned",
      description: "Processing visitor information..."
    });
    onClose();
  };

  const handleClose = () => {
    stopScanning();
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <QrCode className="h-5 w-5" />
            Scan QR Code
          </DialogTitle>
          <DialogDescription>
            Position the QR code within the frame to scan
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {!cameraAvailable ? (
            <div className="aspect-video bg-muted rounded-lg flex flex-col items-center justify-center p-6 text-center">
              <Camera className="h-16 w-16 text-muted-foreground mb-4" />
              <p className="text-muted-foreground mb-2">No camera detected</p>
              <p className="text-sm text-muted-foreground">
                Please ensure your device has a camera and grant permission to access it
              </p>
            </div>
          ) : (
            <div className="relative aspect-video bg-black rounded-lg overflow-hidden">
              <div id="qr-reader" className="w-full h-full" />
              {isScanning && (
                <div className="absolute top-4 left-4 bg-green-500 text-white px-3 py-1 rounded-full text-sm flex items-center gap-2">
                  <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                  Scanning...
                </div>
              )}
            </div>
          )}

          <div className="text-sm text-muted-foreground bg-muted p-3 rounded-lg">
            <p className="font-medium mb-1">💡 Tips for scanning:</p>
            <ul className="list-disc list-inside space-y-1 text-xs">
              <li>Hold the QR code steady within the frame</li>
              <li>Ensure good lighting conditions</li>
              <li>Keep the camera steady and at a moderate distance</li>
            </ul>
          </div>
        </div>

        <div className="flex justify-end">
          <Button variant="outline" onClick={handleClose}>
            <X className="h-4 w-4 mr-2" />
            Cancel
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
